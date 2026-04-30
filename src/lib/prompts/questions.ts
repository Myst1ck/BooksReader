/**
 * Strip or replace characters that would break JSON when the LLM echoes
 * the segment text back in its response.
 *
 * - Double quotes inside the text (" → ') cause JSON.parse failures when
 *   the LLM includes them in explanation or option strings (e.g. בצה"ל).
 * - Replace with a safe, readable alternative so the LLM can produce
 *   valid JSON without needing to escape.
 */
const sanitizeForPrompt = (text: string): string =>
    text.replace(/["\u05F4]/g, "'").replace(/[\u201C\u201D]/g, "'");

type PromptParams = {
    segmentText: string;
    customPrompt?: string;
};

export const buildQuestionPrompt = ({
    segmentText,
    customPrompt,
}: PromptParams): string => {
    const instructions = [
        "You are an expert reading-comprehension tutor.",
        "Generate multiple-choice questions about the text segment below. Decide how many questions are appropriate based on the content and length of the segment.",
        "Make sure that the questions are about the text itself, making sure that the user understood the text and its content.",
        "",
        "Rules:",
        "- Questions must be answerable from this segment only.",
        "- Each question must have exactly 4 options.",
        "- Exactly one option must be correct.",
        "- Keep explanations to one short sentence.",
        "- Return ONLY valid JSON using this shape:",
        '{ "questions": [{ "prompt": "...", "options": ["...","...","...","..."], "correctOptionIndex": 0, "explanation": "..." }] }',
        '- Escape any double quotes inside string values with backslash (") to produce valid JSON.',
        "- Do NOT wrap the JSON in markdown code fences or any other formatting.",
    ];

    if (customPrompt?.trim()) {
        instructions.push(
            "",
            "Additional instructions from the user:",
            customPrompt.trim(),
        );
    }

    instructions.push("", "Segment:", sanitizeForPrompt(segmentText));

    return instructions.join("\n");
};
