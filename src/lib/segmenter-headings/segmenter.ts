import { splitIntoSentences } from "@/lib/segmenter/sentences";
import { tokenizeForRsvp } from "@/lib/rsvp/tokens";
import type { IReadingSegment } from "@/types/segments";
import { isHeading } from "./patterns";

/**
 * Split text into segments based on headings.
 * Each heading starts a new segment. Content before the first heading
 * becomes its own segment (e.g. a preamble).
 * Falls back to sentence-based segmentation if no headings are found.
 *
 * @param text - The full text to segment.
 * @param maxTokensPerSegment - Fallback max tokens per segment if no headings found.
 */
export function segmentByHeadings(
  text: string,
  maxTokensPerSegment: number = 200,
): IReadingSegment[] {
  const lines = text.split("\n");
  const sections: string[] = [];
  let currentBuffer: string[] = [];
  let headingFound = false;

  for (const line of lines) {
    if (isHeading(line)) {
      headingFound = true;
      // Flush the previous section
      const previous = currentBuffer.join("\n").trim();
      if (previous) {
        sections.push(previous);
      }
      currentBuffer = [line];
    } else {
      currentBuffer.push(line);
    }
  }

  // Flush the last section
  const last = currentBuffer.join("\n").trim();
  if (last) {
    sections.push(last);
  }

  // If no headings were found, fall back to sentence-based segmentation
  if (!headingFound) {
    return segmentByTokens(text, maxTokensPerSegment);
  }

  // Convert sections into reading segments
  const segments: IReadingSegment[] = [];

  for (const sectionText of sections) {
    // If a section is too long, sub-segment it by sentences
    const tokens = tokenizeForRsvp(sectionText);
    if (tokens.length <= maxTokensPerSegment) {
      segments.push({
        id: `segment-${segments.length}`,
        text: sectionText,
        tokens,
      });
    } else {
      // Split by sentences within this section
      const subSegments = splitSectionByTokens(
        sectionText,
        maxTokensPerSegment,
      );
      for (const sub of subSegments) {
        segments.push({
          id: `segment-${segments.length}`,
          text: sub,
          tokens: tokenizeForRsvp(sub),
        });
      }
    }
  }

  return segments;
}

/**
 * Split text into sentences, then group them into token-bounded segments.
 */
function segmentByTokens(
  text: string,
  maxTokensPerSegment: number,
): IReadingSegment[] {
  const sentences = splitIntoSentences(text);
  const segments: IReadingSegment[] = [];
  let buffer: string | null = null;

  for (const sentence of sentences) {
    const candidate: string = buffer ? `${buffer} ${sentence}` : sentence;
    const tokens = tokenizeForRsvp(candidate).length;

    if (tokens > maxTokensPerSegment && buffer) {
      segments.push({
        id: `segment-${segments.length}`,
        text: buffer,
        tokens: tokenizeForRsvp(buffer),
      });
      buffer = sentence;
    } else {
      buffer = candidate;
    }
  }

  if (buffer?.trim()) {
    segments.push({
      id: `segment-${segments.length}`,
      text: buffer,
      tokens: tokenizeForRsvp(buffer),
    });
  }

  if (segments.length === 0) {
    const fallbackTokens = tokenizeForRsvp(text);
    segments.push({
      id: "segment-0",
      text: text.trim(),
      tokens: fallbackTokens,
    });
  }

  return segments;
}

/**
 * Split a section's text into sub-segments that each fit within the token limit.
 */
function splitSectionByTokens(
  text: string,
  maxTokensPerSegment: number,
): string[] {
  const sentences = splitIntoSentences(text);
  const segments: string[] = [];
  let buffer: string | null = null;

  for (const sentence of sentences) {
    const candidate: string = buffer ? `${buffer} ${sentence}` : sentence;
    const tokens = tokenizeForRsvp(candidate).length;

    if (tokens > maxTokensPerSegment && buffer) {
      segments.push(buffer);
      buffer = sentence;
    } else {
      buffer = candidate;
    }
  }

  if (buffer?.trim()) {
    segments.push(buffer);
  }

  return segments;
}
