"use client";

import type { IReadingSession } from "@/types/sessions";
import type { ISegmentResult } from "@/types/segments";
import styles from "./SessionSummary.module.scss";

type SessionSummaryProps = {
  session: IReadingSession;
  onContinueAction: () => void;
  onRetryAction?: () => void;
  onDownloadCsvAction?: () => void;
  onDownloadAllCsvAction?: () => void;
  onFinishAction?: () => void;
  onSaveSessionAction?: () => void;
};

export function SessionSummary({
  session,
  onContinueAction,
  onRetryAction,
  onDownloadCsvAction,
  onDownloadAllCsvAction,
  onFinishAction,
  onSaveSessionAction,
}: SessionSummaryProps) {
  const results = session.results;

  const wrongAnswers = results.flatMap((result: ISegmentResult) => {
    const wrong = result.questions
      .filter(
        (_, i) =>
          result.userAnswers[i] !== result.questions[i].correctOptionIndex,
      )
      .map((question, i) => {
        // Need to find the original index since filter changes indices
        const originalIndex = result.questions.indexOf(question);
        const userChoiceIndex = result.userAnswers[originalIndex];
        const correctChoiceIndex = question.correctOptionIndex;

        return {
          questionPrompt: question.prompt,
          userAnswer: question.options[userChoiceIndex] ?? "No answer",
          correctAnswer: question.options[correctChoiceIndex],
          explanation: question.explanation,
        };
      });

    return wrong;
  });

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
            You answered <strong>{wrongAnswers.length}</strong> question
            {wrongAnswers.length !== 1 ? "s" : ""} incorrectly.
          </p>

          <div className={styles["session-summary__results-list"]}>
            {wrongAnswers.map((wrong, index) => (
              <article
                key={`wrong-${index}`}
                className={styles["session-summary__result-card"]}
              >
                <p className={styles["session-summary__question-prompt"]}>
                  {wrong.questionPrompt}
                </p>

                <p className={styles["session-summary__wrong-answer"]}>
                  Your answer: <strong>{wrong.userAnswer}</strong>
                </p>

                <p className={styles["session-summary__correct-answer"]}>
                  Correct answer: <strong>{wrong.correctAnswer}</strong>
                </p>

                {wrong.explanation && (
                  <p className={styles["session-summary__explanation"]}>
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

      <div className={styles["session-summary__actions-primary"]}>
        <button
          type="button"
          onClick={onContinueAction}
          className={styles["session-summary__continue-button"]}
        >
          Continue
        </button>

        {onRetryAction && (
          <button
            type="button"
            onClick={onRetryAction}
            className={styles["session-summary__retry-button"]}
          >
            Retry
          </button>
        )}
      </div>

      {(onDownloadCsvAction || onDownloadAllCsvAction) && (
        <div className={styles["session-summary__actions-export"]}>
          {onDownloadCsvAction && (
            <button
              type="button"
              onClick={onDownloadCsvAction}
              className={styles["session-summary__export-button"]}
            >
              Download CSV
            </button>
          )}

          {onDownloadAllCsvAction && (
            <button
              type="button"
              onClick={onDownloadAllCsvAction}
              className={styles["session-summary__export-button"]}
            >
              Download all CSV
            </button>
          )}
        </div>
      )}

      <div className={styles["session-summary__actions-footer"]}>
        {onFinishAction && (
          <button
            type="button"
            onClick={onFinishAction}
            className={styles["session-summary__finish-button"]}
          >
            Finish
          </button>
        )}

        {onSaveSessionAction && (
          <button
            type="button"
            onClick={onSaveSessionAction}
            className={styles["session-summary__save-button"]}
          >
            Save session
          </button>
        )}
      </div>
    </section>
  );
}
