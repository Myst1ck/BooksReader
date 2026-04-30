import type { IOutlineValidationResponse } from "./types";

/**
 * Attempt to parse and validate the LLM response content.
 *
 * Handles the full pipeline:
 *  1. Check that content is present.
 *  2. Parse it as JSON.
 *  3. Validate the shape (must contain a non-empty `keepIndices` array).
 *
 * @returns The parsed response on success, or `null` if any validation fails.
 */
export function parseValidationResponse(
    content: string | undefined | null,
): IOutlineValidationResponse | null {
    if (!content) {
        console.warn(
            "[outline-validator] LLM response missing expected content. Falling back to full text.",
        );
        return null;
    }

    let parsed: IOutlineValidationResponse;

    try {
        parsed = JSON.parse(content) as IOutlineValidationResponse;
    } catch {
        console.warn(
            "[outline-validator] Failed to parse LLM response as JSON. Falling back to full text.",
        );
        return null;
    }

    if (
        !Array.isArray(parsed.keepIndices) ||
        parsed.keepIndices.length === 0
    ) {
        console.warn(
            "[outline-validator] LLM returned no valid indices. Falling back to full text.",
        );
        return null;
    }

    return parsed;
}
