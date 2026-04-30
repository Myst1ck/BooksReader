import type { IReadingSegment } from "@/types/segments";

/**
 * Calculate the remaining time for the current segment and the entire session.
 *
 * @param tokens       - Tokens of the current segment.
 * @param currentIndex - Current token index within the segment.
 * @param intervalMs   - Milliseconds per token.
 * @param segments     - All segments of the session (required for session time).
 * @param segmentIndex - Index of the current segment within the session.
 * @returns Object with `segmentTimeMs` and `sessionTimeMs`.
 */
export function getRemainingTime(
  tokens: string[],
  currentIndex: number,
  intervalMs: number,
  segments?: IReadingSegment[],
  segmentIndex?: number,
): { segmentTimeMs: number; sessionTimeMs: number } {
  const remainingTokens = tokens.length - (currentIndex + 1);
  const segmentTimeMs = remainingTokens * intervalMs;

  let sessionTimeMs = segmentTimeMs;
  if (segments && segmentIndex !== undefined) {
    for (let i = segmentIndex + 1; i < segments.length; i++) {
      sessionTimeMs += segments[i].tokens.length * intervalMs;
    }
  }

  return { segmentTimeMs, sessionTimeMs };
}

/**
 * Format a duration in milliseconds to a human-readable time string.
 *
 * - Durations under 1 hour → `"mm:ss"`
 * - Durations 1 hour or more → `"hh:mm:ss"`
 *
 * @param ms - Duration in milliseconds.
 * @returns Formatted time string.
 */
export function formatTime(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const min = Math.floor((totalSec % 3600) / 60);
  const sec = totalSec % 60;
  const hh = String(h).padStart(2, "0");
  const mm = String(min).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
}
