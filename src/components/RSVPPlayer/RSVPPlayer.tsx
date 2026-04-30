"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { RSVP_MIN_WPM } from "@/constants/rsvp";
import { useSessionData } from "@/hooks/useSessionData";
import { useWordsPerMinute } from "@/hooks/useWordsPerMinute";
import { formatTime, getRemainingTime } from "@/lib/rsvp/time";
import {
  clampWpm,
  getProgress,
  getRsvpIntervalMs,
  persistSpeed,
} from "@/lib/rsvp/speed";
import { getTextDirection } from "@/lib/rsvp/direction";
import { SpeedControl } from "@/components/SpeedControl/SpeedControl";
import { SaveButton } from "@/components/SaveButton/SaveButton";

import styles from "./RSVPPlayer.module.scss";

type RSVPPlayerProps = {
  tokens: string[];
  onCompleteAction: () => void;
  onSaveSessionAction?: () => void;
};

export function RSVPPlayer({
  tokens,
  onCompleteAction,
  onSaveSessionAction,
}: RSVPPlayerProps) {
  const { session } = useSessionData();
  const { updateWordsPerMinute } = useWordsPerMinute();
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

  // Compute remaining time estimates for the segment and the whole session
  const { segmentTimeMs, sessionTimeMs } = useMemo(
    () =>
      getRemainingTime(
        tokens,
        index,
        intervalMs,
        session?.segments,
        session?.currentSegmentIndex,
      ),
    [
      tokens,
      index,
      intervalMs,
      session?.segments,
      session?.currentSegmentIndex,
    ],
  );

  const resetProgress = () => {
    setIndex(0);
    setIsPaused(false);
    completedRef.current = false;
  };

  const handleSpeedChange = useCallback(
    (delta: number) => {
      const next = clampWpm(speedWpm + delta);
      updateWordsPerMinute(next);
      persistSpeed(next);
    },
    [speedWpm, updateWordsPerMinute],
  );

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
      <div className={styles["rsvp-player__word-display"]} dir={direction}>
        <span className={styles["rsvp-player__word"]}>
          {tokens[index] ?? "..."}
        </span>
      </div>

      <div className={styles["rsvp-player__controls"]}>
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className={styles["rsvp-player__pause-button"]}
        >
          {isPaused ? "Resume" : "Pause"}
        </button>
        <button type="button" onClick={() => resetProgress()}>
          Restart
        </button>
      </div>

      <div className={styles["rsvp-player__info"]}>
        <span className={styles["rsvp-player__time"]}>
          {formatTime(segmentTimeMs)} / {formatTime(sessionTimeMs)}
        </span>

        <span className={styles["rsvp-player__progress-label"]}>
          {progress}% ({index + 1}/{Math.max(1, tokens.length)})
        </span>

        {onSaveSessionAction && (
          <SaveButton variant="outlined" onClickAction={onSaveSessionAction} />
        )}
      </div>

      <SpeedControl speedWpm={speedWpm} onSpeedChange={handleSpeedChange} />
    </section>
  );
}
