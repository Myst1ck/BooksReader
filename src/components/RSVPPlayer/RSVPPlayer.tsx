"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { RSVP_MAX_WPM, RSVP_MIN_WPM } from "@/constants/rsvp";
import { useSessionState } from "@/features/session-state/SessionStateContext";
import { getRsvpIntervalMs, getTextDirection } from "@/lib/rsvp";

import styles from "./RSVPPlayer.module.scss";

const formatTime = (ms: number): string => {
    const totalSec = Math.ceil(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const min = Math.floor((totalSec % 3600) / 60);
    const sec = totalSec % 60;
    const hh = String(h).padStart(2, "0");
    const mm = String(min).padStart(2, "0");
    const ss = String(sec).padStart(2, "0");
    return h > 0 ? `${hh}:${mm}:${ss}` : `${mm}:${ss}`;
};

const LS_SPEED_KEY = "books-reader-wpm";

const persistSpeed = (wpm: number) => {
    try {
        localStorage.setItem(LS_SPEED_KEY, String(wpm));
    } catch {
        // localStorage may be unavailable
    }
};

type RSVPPlayerProps = {
    tokens: string[];
    onCompleteAction: () => void;
};

const SPEED_STEP = 10;

const getProgress = (tokensAmount: number, currentIndex: number): number =>
    tokensAmount === 0
        ? 0
        : Math.round(((currentIndex + 1) / tokensAmount) * 100);

const clampWpm = (wpm: number): number =>
    Math.min(RSVP_MAX_WPM, Math.max(RSVP_MIN_WPM, wpm));

export function RSVPPlayer({ tokens, onCompleteAction }: RSVPPlayerProps) {
    const { session, updateWordsPerMinute } = useSessionState();
    const [index, setIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const completedRef = useRef(false);

    // Detect the overall text direction from the first few tokens
    const direction = useMemo(() => {
        const sample = tokens.slice(0, 5).join(" ");
        return getTextDirection(sample || tokens[0] || "");
    }, [tokens]);

    // Sync local speed state whenever the session speed changes externally
    // (e.g. when a new segment loads and session still holds the previous value)
    const speedWpm = session?.wordsPerMinute ?? RSVP_MIN_WPM;

    const intervalMs = useMemo(() => getRsvpIntervalMs(speedWpm), [speedWpm]);

    const progress = getProgress(tokens.length, index);

    const resetProgress = () => {
        setIndex(0);
        setIsPaused(false);
        completedRef.current = false;
    };

    const slowDown = () => {
        const next = clampWpm(speedWpm - SPEED_STEP);
        updateWordsPerMinute(next);
        persistSpeed(next);
    };

    const speedUp = () => {
        const next = clampWpm(speedWpm + SPEED_STEP);
        updateWordsPerMinute(next);
        persistSpeed(next);
    };

    // Advance the index on an interval; pause once the reading is complete
    useEffect(() => {
        if (isPaused || completedRef.current || tokens.length === 0) {
            return;
        }

        const timer = window.setInterval(() => {
            setIndex((current) => {
                if (current + 1 >= tokens.length) {
                    window.clearInterval(timer);
                    return current;
                }
                return current + 1;
            });
        }, intervalMs);

        return () => window.clearInterval(timer);
    }, [intervalMs, isPaused, tokens.length]);

    // Detect completion and fire the callback once
    useEffect(() => {
        if (tokens.length === 0) {
            return;
        }

        if (index + 1 >= tokens.length && !completedRef.current) {
            completedRef.current = true;
            onCompleteAction();
        }
    }, [index, onCompleteAction, tokens.length]);

    return (
        <section className={styles["rsvp-player"]}>
            <div
                className={styles["rsvp-player__word-display"]}
                dir={direction}
            >
                <span className={styles["rsvp-player__word"]}>
                    {tokens[index] ?? "..."}
                </span>
            </div>

            <div className={styles["rsvp-player__controls"]}>
                <button
                    type="button"
                    onClick={() => setIsPaused((prev) => !prev)}
                >
                    {isPaused ? "Resume" : "Pause"}
                </button>
                <button type="button" onClick={() => resetProgress()}>
                    Restart segment
                </button>
                <span className={styles["rsvp-player__progress-label"]}>
                    {progress}% ({index + 1}/{Math.max(1, tokens.length)} words)
                </span>
            </div>

            {(() => {
                const remainingTokens = tokens.length - (index + 1);
                const segmentTimeMs = remainingTokens * intervalMs;
                const sessionTimeMs = (() => {
                    if (!session) return segmentTimeMs;
                    let total = segmentTimeMs;
                    for (
                        let i = session.currentSegmentIndex + 1;
                        i < session.segments.length;
                        i++
                    ) {
                        total += session.segments[i].tokens.length * intervalMs;
                    }
                    return total;
                })();
                const segmentStr = formatTime(segmentTimeMs);
                const sessionStr = formatTime(sessionTimeMs);

                return (
                    <div className={styles["rsvp-player__time-left"]}>
                        <span
                            className={styles["rsvp-player__time-left-segment"]}
                        >
                            Seg: {segmentStr}
                        </span>
                        <span
                            className={styles["rsvp-player__time-left-session"]}
                        >
                            Sess: {sessionStr}
                        </span>
                    </div>
                );
            })()}

            <div className={styles["rsvp-player__speed-controls"]}>
                <button
                    type="button"
                    onClick={slowDown}
                    disabled={speedWpm <= RSVP_MIN_WPM}
                    aria-label="Slow down"
                >
                    −
                </button>
                <span className={styles["rsvp-player__speed-value"]}>
                    {speedWpm} wpm
                </span>
                <button
                    type="button"
                    onClick={speedUp}
                    disabled={speedWpm >= RSVP_MAX_WPM}
                    aria-label="Speed up"
                >
                    +
                </button>
            </div>
        </section>
    );
}
