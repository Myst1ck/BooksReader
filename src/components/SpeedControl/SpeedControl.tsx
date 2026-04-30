"use client";

import {
  RSVP_MAX_WPM,
  RSVP_MIN_WPM,
  RSVP_SPEED_STEP,
} from "@/constants/rsvp";

import styles from "./SpeedControl.module.scss";

type SpeedControlProps = {
  speedWpm: number;
  onSpeedChange: (delta: number) => void;
};

export function SpeedControl({
  speedWpm,
  onSpeedChange,
}: SpeedControlProps) {
  return (
    <div className={styles["speed-control"]}>
      <button
        type="button"
        onClick={() => onSpeedChange(-RSVP_SPEED_STEP)}
        disabled={speedWpm <= RSVP_MIN_WPM}
        aria-label="Slow down"
        className={styles["speed-control__button"]}
      >
        −
      </button>
      <span className={styles["speed-control__value"]}>{speedWpm} wpm</span>
      <button
        type="button"
        onClick={() => onSpeedChange(RSVP_SPEED_STEP)}
        disabled={speedWpm >= RSVP_MAX_WPM}
        aria-label="Speed up"
        className={styles["speed-control__button"]}
      >
        +
      </button>
    </div>
  );
}
