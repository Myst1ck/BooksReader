import { buildQuestionPrompt } from "@/lib/prompts/questions";
import type { IQuizQuestion } from "@/types/questions";
import axios from "axios";
import { IGenerateQuestionsParams, ILlmResponseShape } from "./types";
import { formatQuestion, validateQuestion } from "./utils";
import { ensureEnv } from "../environment/utils";

const coerceQuestions = (payload: ILlmResponseShape): IQuizQuestion[] => {
    return payload.questions
        .filter((question) => validateQuestion(question))
        .map((question, index) => formatQuestion(question, `q-${index}`));
};

/**
 * Attempt to parse a raw string as an ILlmResponseShape.
 * Returns null on failure instead of throwing.
 */
const tryParse = (raw: string): ILlmResponseShape | null => {
    try {
        return JSON.parse(raw) as ILlmResponseShape;
    } catch {
        return null;
    }
};

/**
 * Try to recover a parseable JSON string from common LLM output quirks.
 *
 * Pipeline (each step tries to parse; if it fails, the next step refines):
 *   0. Direct parse of the raw content
 *   1. Strip markdown code fences (```json ... ``` or ``` ... ```)
 *   2. Replace any `"` surrounded by word characters on both sides — these
 *      are unescaped quotes that the LLM echoed from source text (e.g.
 *      Hebrew בצה"ל becomes בצה'ל). A quote between two word characters
 *      can never be a JSON structural delimiter.
 *   3. Aggressive catch-all: replace any `"` that sits between
 *      non-JSON-structural characters (not `,` `:` `{` `[` `]` `}` or
 *      whitespace).
 */
const recoverJson = (raw: string): ILlmResponseShape | null => {
    // Step 0 — direct parse
    let result = tryParse(raw);
    if (result) return result;

    // Step 1 — strip markdown fences
    const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
    const unFenced = fenceMatch?.[1]?.trim() ?? raw;
    result = tryParse(unFenced);
    if (result) return result;

    // Step 2 — fix word-surrounded quotes
    const fixedWords = unFenced.replace(/(\w)"(\w)/g, "$1'$2");
    result = tryParse(fixedWords);
    if (result) return result;

    // Step 3 — aggressive catch-all for remaining unescaped quotes
    const aggressive = fixedWords.replace(
        /(?<=[^,:{\[\]\s])"(?=[^,:{\[\]\s])/g,
        "'",
    );
    result = tryParse(aggressive);
    if (result) return result;

    return null;
};

export const generateQuestionsForSegment = async ({
    segmentText,
    customPrompt,
}: IGenerateQuestionsParams): Promise<IQuizQuestion[]> => {
    const apiKey = ensureEnv("LLM_API_KEY");
    const model = ensureEnv("LLM_MODEL");
    const endpoint = ensureEnv("LLM_BASE_URL");
    const prompt = buildQuestionPrompt({ segmentText, customPrompt });

    const response = await axios.post(
        endpoint,
        {
            model,
            temperature: 0.3,
            messages: [{ role: "user", content: prompt }],
        },
        {
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${apiKey}`,
            },
        },
    );

    if (response.status !== 200) {
        throw new Error(
            `LLM request failed (${response.status}): ${JSON.stringify(response.data)}`,
        );
    }

    // DeepSeek uses an OpenAI-compatible chat completions response format.
    // The generated JSON is returned as a string inside choices[0].message.content.
    const content = response.data?.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error(
            `LLM response missing expected content. Response: ${JSON.stringify(response.data)}`,
        );
    }

    const parsed = recoverJson(content);

    if (!parsed) {
        throw new Error(
            `Failed to parse LLM response as JSON after recovery attempts. Raw content: ${content}`,
        );
    }

    return coerceQuestions(parsed);
};
