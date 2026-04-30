"use client";

import type { IReadingSession } from "@/types/sessions";
import type { ISegmentResult } from "@/types/segments";
import styles from "./SessionSummary.module.scss";

type SessionSummaryProps = {
    session: IReadingSession;
    onRestartAction: () => void;
};

function getWrongAnswers(result: ISegmentResult) {
    const wrong: Array<{
        questionPrompt: string;
        userAnswer: string;
        correctAnswer: string;
        explanation?: string;
    }> = [];

    for (let i = 0; i < result.questions.length; i++) {
        const question = result.questions[i];
        const userChoice = result.userAnswers[i];
        const correctChoice = question.correctOptionIndex;

        if (userChoice !== correctChoice) {
            wrong.push({
                questionPrompt: question.prompt,
                userAnswer: question.options[userChoice] ?? "No answer",
                correctAnswer: question.options[correctChoice],
                explanation: question.explanation,
            });
        }
    }

    return wrong;
}

export function SessionSummary({
    session,
    onRestartAction,
}: SessionSummaryProps) {
    const results = session.results;

    // Collect all wrong answers across all segments
    const wrongAnswers = results.flatMap(getWrongAnswers);

    return (
        <section className={styles["session-summary"]}>
            <h2>Session complete</h2>
            <p>
                Segments completed: <strong>{results.length}</strong> /{" "}
                {session.segments.length}
            </p>

            {wrongAnswers.length > 0 ? (
                <>
                    <p>
                        You answered <strong>{wrongAnswers.length}</strong>{" "}
                        question{wrongAnswers.length !== 1 ? "s" : ""}{" "}
                        incorrectly.
                    </p>

                    <div className={styles["session-summary__results-list"]}>
                        {wrongAnswers.map((wrong, index) => (
                            <article
                                key={`wrong-${index}`}
                                className={
                                    styles["session-summary__result-card"]
                                }
                            >
                                <p
                                    className={
                                        styles[
                                            "session-summary__question-prompt"
                                        ]
                                    }
                                >
                                    {wrong.questionPrompt}
                                </p>

                                <p
                                    className={
                                        styles["session-summary__wrong-answer"]
                                    }
                                >
                                    Your answer:{" "}
                                    <strong>{wrong.userAnswer}</strong>
                                </p>

                                <p
                                    className={
                                        styles[
                                            "session-summary__correct-answer"
                                        ]
                                    }
                                >
                                    Correct answer:{" "}
                                    <strong>{wrong.correctAnswer}</strong>
                                </p>

                                {wrong.explanation && (
                                    <p
                                        className={
                                            styles[
                                                "session-summary__explanation"
                                            ]
                                        }
                                    >
                                        {wrong.explanation}
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                </>
            ) : (
                <p>
                    <strong>All questions answered correctly!</strong>
                </p>
            )}

            <button
                type="button"
                onClick={onRestartAction}
                className={styles["session-summary__restart-button"]}
            >
                Start a new session
            </button>
        </section>
    );
}
