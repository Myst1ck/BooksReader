import { DEFAULT_ENABLE_AI_OUTLINE_VALIDATION } from "@/constants/filter";
import { DEFAULT_MAX_TOKENS_PER_SEGMENT } from "@/constants/segmenter";
import { generateUUID } from "@/lib/crypto/uuid";
import { sanitizeContent } from "@/lib/content-filter/sanitizer";
import { validateSections } from "@/lib/outline-validator/validator";
import { segmentByHeadings } from "@/lib/segmenter-headings/segmenter";
import type { IReadingSession } from "@/types/sessions";

/**
 * Cleans, validates, and segments raw text into a new reading session.
 */
export async function prepareNewSession(
  text: string,
  wordsPerMinute: number,
): Promise<IReadingSession> {
  // Layer 1: Rule-based content filtering (always applied)
  const cleanedText = sanitizeContent(text);

  // Layer 2: AI-powered outline validation (opt-in, prevents
  // non-learning content like ToC / index from being studied)
  const textToSegment = DEFAULT_ENABLE_AI_OUTLINE_VALIDATION
    ? await validateSections(cleanedText)
    : cleanedText;

  const segments = segmentByHeadings(
    textToSegment,
    DEFAULT_MAX_TOKENS_PER_SEGMENT,
  );

  const now = new Date().toISOString();

  return {
    id: generateUUID(),
    wordsPerMinute,
    segments,
    currentSegmentIndex: 0,
    results: [],
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * Clamps an index within the valid range of a segments array.
 */
export function clampSegmentIndex(
  index: number,
  segmentsLength: number,
): number {
  return Math.max(0, Math.min(segmentsLength - 1, index));
}
