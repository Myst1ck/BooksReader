import {
  RSVP_DEFAULT_WPM,
  RSVP_MAX_WPM,
  RSVP_MIN_WPM,
  RSVP_SPEED_STORAGE_KEY,
} from "@/constants/rsvp";

/**
 * Calculate the display interval (in milliseconds) for a given reading speed.
 *
 * @param wordsPerMinute - Desired reading speed in words per minute.
 * @returns The interval in milliseconds between word displays.
 */
export const getRsvpIntervalMs = (wordsPerMinute: number): number => {
  const boundedWpm = Math.min(
    RSVP_MAX_WPM,
    Math.max(RSVP_MIN_WPM, wordsPerMinute),
  );
  return Math.round(60000 / boundedWpm);
};

/** Clamp a WPM value within the valid range. */
export const clampWpm = (wpm: number): number =>
  Math.min(RSVP_MAX_WPM, Math.max(RSVP_MIN_WPM, wpm));

/** Calculate reading progress as a percentage. */
export const getProgress = (
  tokensAmount: number,
  currentIndex: number,
): number =>
  tokensAmount === 0
    ? 0
    : Math.round(((currentIndex + 1) / tokensAmount) * 100);

/** Load persisted speed from localStorage, falling back to a default. */
export const loadPersistedSpeed = (): number => {
  try {
    const stored = localStorage.getItem(RSVP_SPEED_STORAGE_KEY);
    if (stored !== null) {
      const wpm = Number(stored);
      if (!Number.isNaN(wpm) && wpm >= RSVP_MIN_WPM && wpm <= RSVP_MAX_WPM) {
        return wpm;
      }
    }
  } catch {
    /* localStorage may be unavailable */
  }
  return RSVP_DEFAULT_WPM;
};

/** Persist a WPM value to localStorage. */
export const persistSpeed = (wpm: number): void => {
  try {
    localStorage.setItem(RSVP_SPEED_STORAGE_KEY, String(wpm));
  } catch {
    /* localStorage may be unavailable */
  }
};
