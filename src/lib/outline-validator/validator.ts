import axios from "axios";

import { buildOutlineValidationPrompt } from "@/lib/prompts/outline";
import { isHeading } from "@/lib/segmenter-headings/patterns";
import { ensureEnv } from "@/lib/environment/utils";
import { extractOutline } from "./outline";
import { parseValidationResponse } from "./response";

const MAX_OUTLINE_SECTIONS = 150;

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

/**
 * Ensure required LLM environment variables are set.
 *
 * @returns The API key, model name, and endpoint URL.
 */
function getLlmConfig(): {
  apiKey: string;
  model: string;
  endpoint: string;
} {
  const apiKey = ensureEnv("LLM_API_KEY");
  const model = ensureEnv("LLM_MODEL");
  const endpoint = ensureEnv("LLM_BASE_URL");
  return { apiKey, model, endpoint };
}

/**
 * Send the outline validation prompt to the LLM and return the raw response body.
 */
async function sendValidationRequest(
  prompt: string,
  config: { apiKey: string; model: string; endpoint: string },
) {
  return axios.post(
    config.endpoint,
    {
      model: config.model,
      temperature: 0.1,
      messages: [{ role: "user", content: prompt }],
    },
    {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
    },
  );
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

  let config: { apiKey: string; model: string; endpoint: string };

  try {
    config = getLlmConfig();
  } catch {
    console.warn(
      "[outline-validator] Missing LLM environment variables (LLM_API_KEY, LLM_MODEL, LLM_BASE_URL). Skipping AI validation.",
    );
    return text;
  }

  try {
    const response = await sendValidationRequest(prompt, config);

    if (response.status !== 200) {
      console.warn(
        `[outline-validator] LLM request failed (${response.status}). Falling back to full text.`,
      );
      return text;
    }

    const content = response.data?.choices?.[0]?.message?.content;
    const parsed = parseValidationResponse(content);

    if (!parsed) {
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
