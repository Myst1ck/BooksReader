import type { IReadingSession } from "@/types/sessions";

/**
 * Validates that a JSON string is a well-formed reading session.
 *
 * @returns The parsed session on success, or an error message on failure.
 */
export function validateSessionJson(
  content: string,
): { session: IReadingSession } | { error: string } {
  try {
    const parsed = JSON.parse(content) as IReadingSession;

    if (
      !parsed.id ||
      !Array.isArray(parsed.segments) ||
      typeof parsed.currentSegmentIndex !== "number"
    ) {
      return {
        error:
          "Invalid session file. The JSON structure is not a valid session.",
      };
    }

    return { session: parsed };
  } catch (error) {
    if (error instanceof SyntaxError) {
      return {
        error: "Invalid JSON file. Please upload a valid session JSON file.",
      };
    }
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "Failed to restore session." };
  }
}
