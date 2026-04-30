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
