import axios from "axios";

import { buildOutlineValidationPrompt } from "@/lib/prompts/outline";
import { isHeading } from "@/lib/segmenter-headings";
import { ensureEnv } from "@/lib/environment/utils";

const MAX_OUTLINE_SECTIONS = 150;

interface IOutlineSection {
    index: number;
    heading: string;
    contentStart: string;
}

interface IOutlineValidationResponse {
    keepIndices: number[];
}

/**
 * Extract the document outline: for each section that starts with a
 * heading, record the heading text and the first non-empty line of
 * content (truncated to 80 chars).
 *
 * Content before the first heading (preamble) is **not** included in
 * the outline — it is always kept during filtering.
 */
function extractOutline(text: string): IOutlineSection[] {
    const lines = text.split("\n");
    const sections: IOutlineSection[] = [];
    let headingBuffer: string | null = null;
    let contentStart: string | null = null;

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (isHeading(line)) {
            // Save the previous section
            if (headingBuffer !== null) {
                sections.push({
                    index: sections.length,
                    heading: headingBuffer,
                    contentStart: (contentStart ?? "").slice(0, 80),
                });
            }
            headingBuffer = trimmed;
            contentStart = null;
        } else if (headingBuffer !== null && contentStart === null) {
            contentStart = trimmed.slice(0, 80);
        }
    }

    // Save the last section
    if (headingBuffer !== null) {
        sections.push({
            index: sections.length,
            heading: headingBuffer,
            contentStart: (contentStart ?? "").slice(0, 80),
        });
    }

    return sections;
}

/**
 * Validate document sections using the LLM to determine which
 * sections contain learning content vs. non-learning content
 * (table of contents, index, copyright, references, etc.).
 *
 * Workflow:
 *  1. Extract the outline (headings + first line of each section).
 *  2. Send the outline to the LLM with a classification prompt.
 *  3. Reconstruct the full text keeping only the sections the LLM
 *     says are worth studying.
 *
 * Falls back gracefully to the full text if:
 *  - The document has no headings or only one section.
 *  - The LLM environment variables are not configured.
 *  - The LLM call fails or returns an unparseable response.
 *
 * @param text - The full document text (preferably already sanitized
 *               by `sanitizeContent`).
 * @returns The filtered text containing only sections classified as
 *          learning content.
 */
export async function validateSections(text: string): Promise<string> {
    const outline = extractOutline(text);

    // If no headings found or only one section, AI validation adds no value
    if (outline.length <= 1) {
        return text;
    }

    // Truncate the outline to prevent overflowing the LLM context window
    const truncatedOutline = outline.slice(0, MAX_OUTLINE_SECTIONS);
    const prompt = buildOutlineValidationPrompt(truncatedOutline);

    let apiKey: string, model: string, endpoint: string;

    try {
        apiKey = ensureEnv("LLM_API_KEY");
        model = ensureEnv("LLM_MODEL");
        endpoint = ensureEnv("LLM_BASE_URL");
    } catch {
        console.warn(
            "[outline-validator] Missing LLM environment variables (LLM_API_KEY, LLM_MODEL, LLM_BASE_URL). Skipping AI validation.",
        );
        return text;
    }

    if (!apiKey || !model || !endpoint) {
        console.warn(
            "[outline-validator] Missing LLM environment variables (LLM_API_KEY, LLM_MODEL, LLM_BASE_URL). Skipping AI validation.",
        );
        return text;
    }

    try {
        const response = await axios.post(
            endpoint,
            {
                model,
                temperature: 0.1,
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
            console.warn(
                `[outline-validator] LLM request failed (${response.status}). Falling back to full text.`,
            );
            return text;
        }

        const content = response.data?.choices?.[0]?.message?.content;

        if (!content) {
            console.warn(
                "[outline-validator] LLM response missing expected content. Falling back to full text.",
            );
            return text;
        }

        let parsed: IOutlineValidationResponse;

        try {
            parsed = JSON.parse(content) as IOutlineValidationResponse;
        } catch {
            console.warn(
                "[outline-validator] Failed to parse LLM response as JSON. Falling back to full text.",
            );
            return text;
        }

        if (
            !Array.isArray(parsed.keepIndices) ||
            parsed.keepIndices.length === 0
        ) {
            console.warn(
                "[outline-validator] LLM returned no valid indices. Falling back to full text.",
            );
            return text;
        }

        const keepSet = new Set(parsed.keepIndices);

        const filtered = filterTextBySections(text, keepSet);

        return filtered.length > 0 ? filtered : text;
    } catch (error) {
        console.warn(
            "[outline-validator] LLM call failed:",
            error instanceof Error ? error.message : String(error),
        );
        return text;
    }
}

/**
 * Walk through the original text line-by-line, detecting headings
 * with the same logic as `extractOutline`.
 *
 * - Content before the first heading (preamble) is **always** kept.
 * - Each heading starts a new section. A section is kept only when
 *   its index (in the order headings appear) is in `keepSet`.
 * - Content lines belonging to a section are kept iff that section is
 *   in the keep set.
 *
 * @returns The reconstructed text, trimmed.
 */
function filterTextBySections(text: string, keepSet: Set<number>): string {
    const lines = text.split("\n");
    const outputLines: string[] = [];
    let currentSectionIndex = 0;
    let insideKeptSection = true; // preamble – always kept initially
    let inPreamble = true;

    for (const line of lines) {
        if (isHeading(line)) {
            if (inPreamble) {
                // First heading encountered — preamble ends here.
                // Section indices start at 0.
                inPreamble = false;
                currentSectionIndex = 0;
                insideKeptSection = keepSet.has(currentSectionIndex);

                if (insideKeptSection) {
                    outputLines.push(line);
                }
            } else {
                // Subsequent heading — advance to the next section
                currentSectionIndex++;
                insideKeptSection = keepSet.has(currentSectionIndex);

                if (insideKeptSection) {
                    outputLines.push(line);
                }
            }
        } else if (insideKeptSection) {
            outputLines.push(line);
        }
    }

    return outputLines.join("\n").trim();
}
