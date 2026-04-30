import styles from "./QuestionOption.module.scss";

type QuestionOptionProps = {
  option: string;
  questionId: string;
  isChecked: boolean;
  onSelectAction: () => void;
};

export function QuestionOption({
  option,
  questionId,
  isChecked,
  onSelectAction,
}: QuestionOptionProps) {
  return (
    <label className={styles["question-option"]}>
      <input
        type="radio"
        name={`question-${questionId}`}
        checked={isChecked}
        onChange={onSelectAction}
      />
      <span>{option}</span>
    </label>
  );
}
