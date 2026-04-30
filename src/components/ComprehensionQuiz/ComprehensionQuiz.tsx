"use client";

import { useCallback, useMemo, useState } from "react";

import type { IQuizQuestion } from "@/types/questions";
import { scoreAnswers } from "@/lib/scoring";

import styles from "./ComprehensionQuiz.module.scss";

type AnswerFeedback = {
    questionIndex: number;
    selectedIndex: number;
    correctIndex: number;
    isCorrect: boolean;
};

type ComprehensionQuizProps = {
    questions: IQuizQuestion[];
    onSubmitAction: (answers: number[]) => void;
};

export function ComprehensionQuiz({
    questions,
    onSubmitAction,
}: ComprehensionQuizProps) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<number[]>(
        Array(questions.length).fill(-1),
    );
    const [feedback, setFeedback] = useState<AnswerFeedback[]>([]);

    const currentQuestion = questions[currentIndex];
    const hasAnsweredCurrent = answers[currentIndex] >= 0;
    const feedbackForCurrent = feedback.find(
        (f) => f.questionIndex === currentIndex,
    );

    const runningPercent = useMemo(() => {
        if (feedback.length === 0) return null;
        return scoreAnswers(
            questions.slice(0, feedback.length),
            answers.slice(0, feedback.length),
        );
    }, [feedback.length, questions, answers]);

    const handleSelectOption = useCallback(
        (optionIndex: number) => {
            if (hasAnsweredCurrent) return;

            const newAnswers = [...answers];
            newAnswers[currentIndex] = optionIndex;
            setAnswers(newAnswers);

            const correctIndex = currentQuestion.correctOptionIndex;
            const isCorrect = optionIndex === correctIndex;
            const newFeedback: AnswerFeedback = {
                questionIndex: currentIndex,
                selectedIndex: optionIndex,
                correctIndex,
                isCorrect,
            };
            setFeedback((prev) => [...prev, newFeedback]);
        },
        [answers, currentIndex, currentQuestion, hasAnsweredCurrent],
    );

    const handleNext = useCallback(() => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex((prev) => prev + 1);
        } else {
            // Last question — submit all answers
            onSubmitAction(answers);
        }
    }, [answers, currentIndex, onSubmitAction, questions.length]);

    return (
        <section className={styles["comprehension-quiz"]}>
            <h2>Comprehension checkpoint</h2>

            {runningPercent !== null && (
                <p className={styles["comprehension-quiz__running-score"]}>
                    Running score: {runningPercent}%
                </p>
            )}

            <article className={styles["comprehension-quiz__question-card"]}>
                <p className={styles["comprehension-quiz__progress"]}>
                    Question {currentIndex + 1} of {questions.length}
                </p>
                <p>
                    <strong>Q{currentIndex + 1}.</strong>{" "}
                    {currentQuestion.prompt}
                </p>
                <div className={styles["comprehension-quiz__options-list"]}>
                    {currentQuestion.options.map((option, optionIndex) => {
                        const isSelected =
                            answers[currentIndex] === optionIndex;
                        let optionModifier = "";

                        if (feedbackForCurrent) {
                            if (
                                optionIndex === feedbackForCurrent.correctIndex
                            ) {
                                optionModifier = "correct";
                            } else if (
                                optionIndex ===
                                    feedbackForCurrent.selectedIndex &&
                                !feedbackForCurrent.isCorrect
                            ) {
                                optionModifier = "incorrect";
                            }
                        }

                        return (
                            <label
                                key={`${currentQuestion.id}-${optionIndex}`}
                                className={`${styles["comprehension-quiz__option"]} ${
                                    optionModifier
                                        ? styles[
                                              `comprehension-quiz__option--${optionModifier}`
                                          ]
                                        : ""
                                }`}
                            >
                                <input
                                    type="radio"
                                    name={`question-${currentQuestion.id}`}
                                    checked={isSelected}
                                    disabled={hasAnsweredCurrent}
                                    onChange={() =>
                                        handleSelectOption(optionIndex)
                                    }
                                />
                                <span>{option}</span>
                            </label>
                        );
                    })}
                </div>

                {feedbackForCurrent && (
                    <p
                        className={
                            feedbackForCurrent.isCorrect
                                ? styles[
                                      "comprehension-quiz__feedback--correct"
                                  ]
                                : styles[
                                      "comprehension-quiz__feedback--incorrect"
                                  ]
                        }
                    >
                        {feedbackForCurrent.isCorrect
                            ? "✓ Correct!"
                            : `✗ Incorrect. The correct answer is: ${currentQuestion.options[feedbackForCurrent.correctIndex]}`}
                    </p>
                )}
            </article>

            {hasAnsweredCurrent && (
                <button
                    type="button"
                    onClick={handleNext}
                    className={styles["comprehension-quiz__next-button"]}
                >
                    {currentIndex < questions.length - 1
                        ? "Next question"
                        : "Finish"}
                </button>
            )}
        </section>
    );
}
