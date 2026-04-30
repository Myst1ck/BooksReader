import type { IQuizQuestion } from "@/types/questions";

export const scoreAnswers = (
  questions: IQuizQuestion[],
  userAnswers: number[],
): number => {
  if (questions.length === 0) {
    return 0;
  }

  const correct = questions.reduce((count, { correctOptionIndex }, index) => {
    if (correctOptionIndex === userAnswers[index]) {
      return count + 1;
    }

    return count;
  }, 0);

  return Math.round((correct / questions.length) * 100);
};
