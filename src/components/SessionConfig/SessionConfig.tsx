"use client";

import { useCallback, useEffect, useState } from "react";

import {
    DEFAULT_ENABLE_AI_OUTLINE_VALIDATION,
    MAX_OUTLINE_SECTIONS,
} from "@/constants/filter";
import { RSVP_MAX_WPM, RSVP_MIN_WPM } from "@/constants/rsvp";
import { DEFAULT_MAX_TOKENS_PER_SEGMENT } from "@/constants/segmenter";
import { useSessionState } from "@/features/session-state/SessionStateContext";

import styles from "./SessionConfig.module.scss";

const LS_SPEED_KEY = "books-reader-wpm";
const LS_PROMPT_KEY = "books-reader-custom-prompt";
const SPEED_STEP = 10;

const loadPersistedSpeed = (): number => {
    try {
        const stored = localStorage.getItem(LS_SPEED_KEY);
        if (stored !== null) {
            const wpm = Number(stored);
            if (
                !Number.isNaN(wpm) &&
                wpm >= RSVP_MIN_WPM &&
                wpm <= RSVP_MAX_WPM
            ) {
                return wpm;
            }
        }
    } catch {
        // localStorage may be unavailable
    }
    return 260;
};

const persistSpeed = (wpm: number) => {
    try {
        localStorage.setItem(LS_SPEED_KEY, String(wpm));
    } catch {
        // localStorage may be unavailable
    }
};

const loadPersistedPrompt = (): string => {
    try {
        return localStorage.getItem(LS_PROMPT_KEY) ?? "";
    } catch {
        return "";
    }
};

const persistPrompt = (prompt: string) => {
    try {
        localStorage.setItem(LS_PROMPT_KEY, prompt);
    } catch {
        // localStorage may be unavailable
    }
};

type SessionConfigProps = {
    /**
     * Whether the AI outline validation layer should be enabled.
     * If this component controls it at all, it would be via a parent callback.
     * For now we surface the default value as a read-only display (or a controlled toggle).
     */
};

export function SessionConfig({}: SessionConfigProps) {
    const { session, updateWordsPerMinute, updateCurrentSegmentIndex } =
        useSessionState();

    // Speed state – initialised from localStorage, synced to session
    const [speedWpm, setSpeedWpm] = useState(loadPersistedSpeed);
    const [customPrompt, setCustomPrompt] = useState(loadPersistedPrompt);

    // Advanced section collapse
    const [advancedOpen, setAdvancedOpen] = useState(false);

    // Starting segment index (1-based in UI, 0-based internal)
    const totalSegments = session?.segments.length ?? 0;
    const [startSegment, setStartSegment] = useState(
        () => (session?.currentSegmentIndex ?? 0) + 1,
    );

    // Keep local start segment in sync with session index changes
    useEffect(() => {
        if (session && session.currentSegmentIndex + 1 !== startSegment) {
            setStartSegment(session.currentSegmentIndex + 1);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session?.currentSegmentIndex]);

    // On mount, if we have a persisted speed but the session doesn't match,
    // push the persisted value into the session state.
    useEffect(() => {
        const persisted = loadPersistedSpeed();
        if (session?.wordsPerMinute !== persisted) {
            updateWordsPerMinute(persisted);
        }
        // Only run once on mount
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Keep local speed in sync with session (when player changes it)
    useEffect(() => {
        if (session?.wordsPerMinute && session.wordsPerMinute !== speedWpm) {
            setSpeedWpm(session.wordsPerMinute);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session?.wordsPerMinute]);

    const handleSpeedChange = useCallback(
        (newWpm: number) => {
            const clamped = Math.min(
                RSVP_MAX_WPM,
                Math.max(RSVP_MIN_WPM, newWpm),
            );
            setSpeedWpm(clamped);
            persistSpeed(clamped);
            updateWordsPerMinute(clamped);
        },
        [updateWordsPerMinute],
    );

    const handleSpeedDown = useCallback(() => {
        handleSpeedChange(speedWpm - SPEED_STEP);
    }, [handleSpeedChange, speedWpm]);

    const handleSpeedUp = useCallback(() => {
        handleSpeedChange(speedWpm + SPEED_STEP);
    }, [handleSpeedChange, speedWpm]);

    const handlePromptChange = useCallback((value: string) => {
        setCustomPrompt(value);
        persistPrompt(value);
    }, []);

    const isAtMin = speedWpm <= RSVP_MIN_WPM;
    const isAtMax = speedWpm >= RSVP_MAX_WPM;

    const handleStartSegmentChange = useCallback(
        (value: number) => {
            const clamped = Math.max(1, Math.min(totalSegments, value));
            setStartSegment(clamped);
            updateCurrentSegmentIndex(clamped - 1);
        },
        [totalSegments, updateCurrentSegmentIndex],
    );

    return (
        <div className={styles["session-config"]}>
            {/* --- Speed selector --- */}
            <div className={styles["session-config__section"]}>
                <label className={styles["session-config__label"]}>
                    Reading speed
                </label>

                <div className={styles["session-config__speed-controls"]}>
                    <button
                        type="button"
                        className={styles["session-config__speed-button"]}
                        onClick={handleSpeedDown}
                        disabled={isAtMin}
                        aria-label="Slow down"
                    >
                        −
                    </button>

                    <div
                        className={styles["session-config__speed-input-group"]}
                    >
                        <input
                            type="number"
                            className={styles["session-config__speed-input"]}
                            min={RSVP_MIN_WPM}
                            max={RSVP_MAX_WPM}
                            value={speedWpm}
                            onChange={(e) =>
                                handleSpeedChange(Number(e.target.value))
                            }
                        />
                        <span className={styles["session-config__speed-unit"]}>
                            wpm
                        </span>
                    </div>

                    <button
                        type="button"
                        className={styles["session-config__speed-button"]}
                        onClick={handleSpeedUp}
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
                    Skip ahead to a specific segment. The session will begin
                    reading from this segment instead of the first one.
                </p>
                <div className={styles["session-config__segment-controls"]}>
                    <input
                        type="number"
                        className={styles["session-config__segment-input"]}
                        min={1}
                        max={totalSegments}
                        value={startSegment}
                        onChange={(e) =>
                            handleStartSegmentChange(Number(e.target.value))
                        }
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

                <div className={styles["session-config__advanced-body"]}>
                    {/* AI Outline Validation */}
                    <div className={styles["session-config__field"]}>
                        <label className={styles["session-config__label"]}>
                            AI outline validation
                        </label>
                        <p
                            className={
                                styles["session-config__field-description"]
                            }
                        >
                            Uses an LLM to validate and filter out non-learning
                            sections (table of contents, index, etc.) from the
                            document outline.
                        </p>
                        <p className={styles["session-config__field-value"]}>
                            Default:{" "}
                            {DEFAULT_ENABLE_AI_OUTLINE_VALIDATION
                                ? "Enabled"
                                : "Disabled"}
                        </p>
                    </div>

                    {/* Max outline sections */}
                    <div className={styles["session-config__field"]}>
                        <label className={styles["session-config__label"]}>
                            Max outline sections
                        </label>
                        <p
                            className={
                                styles["session-config__field-description"]
                            }
                        >
                            Maximum number of outline sections sent to the LLM
                            for validation. Prevents context overflow on large
                            documents.
                        </p>
                        <p className={styles["session-config__field-value"]}>
                            Default: {MAX_OUTLINE_SECTIONS}
                        </p>
                    </div>

                    {/* Max tokens per segment */}
                    <div className={styles["session-config__field"]}>
                        <label className={styles["session-config__label"]}>
                            Max tokens per segment
                        </label>
                        <p
                            className={
                                styles["session-config__field-description"]
                            }
                        >
                            Maximum number of tokens before a segment is split
                            during automatic segmentation.
                        </p>
                        <p className={styles["session-config__field-value"]}>
                            Default: {DEFAULT_MAX_TOKENS_PER_SEGMENT}
                        </p>
                    </div>
                </div>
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
                    Optionally provide instructions to customize how
                    comprehension questions are generated. Leave empty to use
                    the default prompt. Saved automatically in your browser.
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
