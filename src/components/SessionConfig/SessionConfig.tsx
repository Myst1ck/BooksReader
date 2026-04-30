"use client";

import { useCallback, useEffect, useState } from "react";

import { RSVP_DEFAULT_WPM, RSVP_MAX_WPM, RSVP_MIN_WPM } from "@/constants/rsvp";
import { useSessionData } from "@/hooks/useSessionData";
import { useWordsPerMinute } from "@/hooks/useWordsPerMinute";
import { useSegmentNavigation } from "@/hooks/useSegmentNavigation";

import { AdvancedSettings } from "@/components/AdvancedSettings/AdvancedSettings";

import styles from "./SessionConfig.module.scss";

const LS_SPEED_KEY = "books-reader-wpm";
const LS_PROMPT_KEY = "books-reader-custom-prompt";
const SPEED_STEP = 10;

// --- Persist helpers -------------------------------------------------------

const speedStorage = {
  load: (): number => {
    try {
      const stored = localStorage.getItem(LS_SPEED_KEY);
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
  },
  save: (wpm: number) => {
    try {
      localStorage.setItem(LS_SPEED_KEY, String(wpm));
    } catch {
      /* localStorage may be unavailable */
    }
  },
};

const promptStorage = {
  load: (): string => {
    try {
      return localStorage.getItem(LS_PROMPT_KEY) ?? "";
    } catch {
      return "";
    }
  },
  save: (prompt: string) => {
    try {
      localStorage.setItem(LS_PROMPT_KEY, prompt);
    } catch {
      /* localStorage may be unavailable */
    }
  },
};

// --- Main component --------------------------------------------------------

export function SessionConfig() {
  const { session } = useSessionData();
  const { updateWordsPerMinute } = useWordsPerMinute();
  const { updateCurrentSegmentIndex } = useSegmentNavigation();

  // Speed — session is the source of truth, fall back to localStorage
  const speedWpm = session?.wordsPerMinute ?? speedStorage.load();
  const [customPrompt, setCustomPrompt] = useState(promptStorage.load);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  // Starting segment index (1-based in UI, 0-based internal)
  const totalSegments = session?.segments.length ?? 0;
  const [startSegment, setStartSegment] = useState(
    () => (session?.currentSegmentIndex ?? 0) + 1,
  );

  // Push the persisted speed into the session on mount
  useEffect(() => {
    const persisted = speedStorage.load();
    if (session && session.wordsPerMinute !== persisted) {
      updateWordsPerMinute(persisted);
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSpeedChange = useCallback(
    (newWpm: number) => {
      const clamped = Math.min(RSVP_MAX_WPM, Math.max(RSVP_MIN_WPM, newWpm));
      speedStorage.save(clamped);
      updateWordsPerMinute(clamped);
    },
    [updateWordsPerMinute],
  );

  const handlePromptChange = useCallback((value: string) => {
    setCustomPrompt(value);
    promptStorage.save(value);
  }, []);

  const handleStartSegmentChange = useCallback(
    (value: number) => {
      const clamped = Math.max(1, Math.min(totalSegments, value));
      setStartSegment(clamped);
      updateCurrentSegmentIndex(clamped - 1);
    },
    [totalSegments, updateCurrentSegmentIndex],
  );

  const isAtMin = speedWpm <= RSVP_MIN_WPM;
  const isAtMax = speedWpm >= RSVP_MAX_WPM;

  return (
    <div className={styles["session-config"]}>
      {/* --- Speed selector --- */}
      <div className={styles["session-config__section"]}>
        <label className={styles["session-config__label"]}>Reading speed</label>

        <div className={styles["session-config__speed-controls"]}>
          <button
            type="button"
            className={styles["session-config__speed-button"]}
            onClick={() => handleSpeedChange(speedWpm - SPEED_STEP)}
            disabled={isAtMin}
            aria-label="Slow down"
          >
            −
          </button>

          <div className={styles["session-config__speed-input-group"]}>
            <input
              type="number"
              className={styles["session-config__speed-input"]}
              min={RSVP_MIN_WPM}
              max={RSVP_MAX_WPM}
              value={speedWpm}
              onChange={(e) => handleSpeedChange(Number(e.target.value))}
            />
            <span className={styles["session-config__speed-unit"]}>wpm</span>
          </div>

          <button
            type="button"
            className={styles["session-config__speed-button"]}
            onClick={() => handleSpeedChange(speedWpm + SPEED_STEP)}
            disabled={isAtMax}
            aria-label="Speed up"
          >
            +
          </button>
        </div>

        <p className={styles["session-config__hint"]}>
          Range: {RSVP_MIN_WPM} – {RSVP_MAX_WPM} wpm
        </p>
      </div>

      {/* --- Starting segment --- */}
      <div className={styles["session-config__section"]}>
        <label className={styles["session-config__label"]}>
          Start from segment
        </label>
        <p className={styles["session-config__field-description"]}>
          Skip ahead to a specific segment. The session will begin reading from
          this segment instead of the first one.
        </p>
        <div className={styles["session-config__segment-controls"]}>
          <input
            type="number"
            className={styles["session-config__segment-input"]}
            min={1}
            max={totalSegments}
            value={startSegment}
            onChange={(e) => handleStartSegmentChange(Number(e.target.value))}
          />
          <span className={styles["session-config__segment-total"]}>
            / {totalSegments}
          </span>
        </div>
      </div>

      {/* --- Advanced settings (collapsible) --- */}
      <details
        className={styles["session-config__advanced"]}
        open={advancedOpen}
        onToggle={(e) => setAdvancedOpen(e.currentTarget.open)}
      >
        <summary className={styles["session-config__advanced-summary"]}>
          Advanced
        </summary>
        <AdvancedSettings />
      </details>

      {/* --- Question prompt customization --- */}
      <div className={styles["session-config__section"]}>
        <label
          className={styles["session-config__label"]}
          htmlFor="custom-prompt"
        >
          Question prompt customization
        </label>
        <p className={styles["session-config__field-description"]}>
          Optionally provide instructions to customize how comprehension
          questions are generated. Leave empty to use the default prompt. Saved
          automatically in your browser.
        </p>
        <textarea
          id="custom-prompt"
          className={styles["session-config__textarea"]}
          value={customPrompt}
          onChange={(e) => handlePromptChange(e.target.value)}
          rows={4}
          placeholder="e.g., Generate questions that focus on critical analysis..."
        />
      </div>
    </div>
  );
}
