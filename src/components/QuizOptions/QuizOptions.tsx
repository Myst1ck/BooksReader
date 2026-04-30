"use client";

import styles from "./QuizOptions.module.scss";

type QuizOptionsProps = {
  questionId: string;
  options: string[];
  selectedIndex: number;
  disabled: boolean;
  feedback?: {
    isCorrect: boolean;
    correctIndex: number;
    selectedIndex: number;
  };
  onSelectAction: (optionIndex: number) => void;
};

export function QuizOptions({
  questionId,
  options,
  selectedIndex,
  disabled,
  feedback,
  onSelectAction,
}: QuizOptionsProps) {
  return (
    <div className={styles["quiz-options__list"]}>
      {options.map((option, optionIndex) => {
        const isSelected = selectedIndex === optionIndex;

        const modifier = feedback
          ? optionIndex === feedback.correctIndex
            ? "correct"
            : optionIndex === feedback.selectedIndex && !feedback.isCorrect
              ? "incorrect"
              : ""
          : "";

        const className = modifier
          ? `${styles["quiz-options__option"]} ${styles[`quiz-options__option--${modifier}`]}`
          : styles["quiz-options__option"];

        return (
          <label key={`${questionId}-${optionIndex}`} className={className}>
            <input
              type="radio"
              name={`question-${questionId}`}
              checked={isSelected}
              disabled={disabled}
              onChange={() => onSelectAction(optionIndex)}
            />
            <span>{option}</span>
          </label>
        );
      })}
    </div>
  );
}
