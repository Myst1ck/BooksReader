"use client";

import { useEffect, useCallback } from "react";

import { ComprehensionQuiz } from "@/components/ComprehensionQuiz/ComprehensionQuiz";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionData } from "@/hooks/useSessionData";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionExport } from "@/hooks/useSessionExport";
import { SessionFlowRoute } from "@/types/session-flow";

import styles from "./page.module.scss";

export default function QuizRoutePage() {
  const { navigate, redirect } = useSessionRouter();
  const { session } = useSessionData();
  const { exportSession } = useSessionExport();
  const { questions, submitAnswers } = useSessionQuiz();

  const handleSubmit = useCallback(
    (answers: number[]) => {
      const didSubmit = submitAnswers(answers);

      if (!didSubmit) {
        redirect(SessionFlowRoute.Reading);
        return;
      }

      navigate(SessionFlowRoute.SegmentResult);
    },
    [submitAnswers, redirect, navigate],
  );

  useEffect(() => {
    if (!session) {
      redirect(SessionFlowRoute.Setup);
      return;
    }

    if (questions.length === 0) {
      redirect(SessionFlowRoute.Reading);
    }
  }, [questions.length, redirect, session]);

  if (!session || questions.length === 0) {
    return null;
  }

  return (
    <section className={styles["quiz-page"]}>
      <div className={styles["quiz-page__actions"]}>
        <button
          type="button"
          className={styles["quiz-page__save-button"]}
          onClick={exportSession}
        >
          Save session
        </button>
      </div>
      <ComprehensionQuiz questions={questions} onSubmitAction={handleSubmit} />
    </section>
  );
}
