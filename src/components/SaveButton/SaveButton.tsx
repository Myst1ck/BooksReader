"use client";

import styles from "./SaveButton.module.scss";

type SaveButtonProps = {
  onClickAction: () => void;
  variant?: "primary" | "outlined";
  className?: string;
};

export function SaveButton({
  onClickAction,
  variant = "outlined",
  className,
}: SaveButtonProps) {
  const classNames = [
    styles["save-button"],
    styles[`save-button--${variant}`],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type="button" onClick={onClickAction} className={classNames}>
      Save session
    </button>
  );
}
