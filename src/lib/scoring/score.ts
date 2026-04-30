import type { IQuizQuestion } from "@/types/questions";

/**
 * Calculate the user's quiz score as a percentage.
 *
 * @param questions - The quiz questions with correct answers.
 * @param userAnswers - The user's selected option indices.
 * @returns A score from 0 to 100.
 */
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
