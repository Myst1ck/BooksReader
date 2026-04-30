"use client";

import { useCallback, useEffect, useMemo } from "react";

import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentNavigation } from "@/hooks/useSegmentNavigation";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionExport } from "@/hooks/useSessionExport";
import { downloadCsv, questionsToCsv } from "@/lib/export/csv";
import { SessionFlowRoute } from "@/types/session-flow";
import { useDownloadAllCsv } from "@/hooks/useDownloadAllCsv";

import styles from "./page.module.scss";

export default function SegmentResultRoutePage() {
  const { navigate, redirect } = useSessionRouter();
  const { session } = useSessionData();
  const { continueToNextSegment } = useSegmentNavigation();
  const { exportSession } = useSessionExport();
  const { lastSegmentScore, questionError, resetQuizState } = useSessionQuiz();
  const { downloadAllCsv, hasResults } = useDownloadAllCsv();

  const latestResult = useMemo(() => {
    if (!session || session.results.length === 0) {
      return null;
    }
    return session.results[session.results.length - 1];
  }, [session]);

  const handleDownloadCsv = useCallback(() => {
    if (!latestResult) {
      return;
    }

    const csvContent = questionsToCsv(latestResult.questions);

    downloadCsv(
      csvContent,
      `segment-${latestResult.segmentIndex + 1}-questions.csv`,
    );
  }, [latestResult]);

  useEffect(() => {
    if (!session) {
      redirect(SessionFlowRoute.Setup);
    }
  }, [redirect, session]);

  if (!session) {
    return null;
  }

  return (
    <section className={styles["segment-result-page"]}>
      <h2>Segment result</h2>
      {lastSegmentScore !== null ? (
        <p>Your score: {lastSegmentScore}%</p>
      ) : null}

      {questionError ? (
        <p className={styles["segment-result-page__error"]}>
          Question generation failed: {questionError}
        </p>
      ) : null}

      <div className={styles["segment-result-page__actions"]}>
        <div className={styles["segment-result-page__actions-primary"]}>
          <button
            type="button"
            onClick={() => {
              const nextView = continueToNextSegment();
              if (nextView === SessionFlowRoute.Finished) {
                resetQuizState();
                navigate(SessionFlowRoute.Finished);
                return;
              }

              if (nextView === SessionFlowRoute.Reading) {
                resetQuizState();
                navigate(SessionFlowRoute.Reading);
                return;
              }

              redirect(SessionFlowRoute.Setup);
            }}
          >
            Continue
          </button>
          <button
            type="button"
            onClick={() => {
              resetQuizState();
              navigate(SessionFlowRoute.Reading);
            }}
          >
            Retry this segment
          </button>
        </div>

        <div className={styles["segment-result-page__actions-export"]}>
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={!latestResult}
          >
            Download CSV
          </button>
          <button
            type="button"
            onClick={() =>
              downloadAllCsv("all-completed-segments-questions.csv")
            }
            disabled={!hasResults}
          >
            Download all completed (CSV)
          </button>
        </div>

        <div className={styles["segment-result-page__actions-footer"]}>
          <button
            type="button"
            onClick={() => {
              resetQuizState();
              navigate(SessionFlowRoute.Finished);
            }}
          >
            Finish
          </button>
          <button type="button" onClick={exportSession}>
            Save session
          </button>
        </div>
      </div>
    </section>
  );
}
