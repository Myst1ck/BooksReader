"use client";

import { useEffect, useCallback } from "react";

import { SessionSummary } from "@/components/SessionSummary/SessionSummary";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionData } from "@/hooks/useSessionData";
import { useSessionStart } from "@/hooks/useSessionStart";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionExport } from "@/hooks/useSessionExport";
import { useDownloadAllCsv } from "@/hooks/useDownloadAllCsv";
import { SessionFlowRoute } from "@/types/session-flow";
import { questionsToCsv, downloadCsv } from "@/lib/export/csv";

export default function FinishedRoutePage() {
  const { navigate, redirect } = useSessionRouter();
  const { session } = useSessionData();
  const { resetSession } = useSessionStart();
  const { exportSession } = useSessionExport();
  const { resetQuizState } = useSessionQuiz();
  const { downloadAllCsv, hasResults } = useDownloadAllCsv();

  useEffect(() => {
    if (!session) {
      redirect(SessionFlowRoute.Setup);
    }
  }, [redirect, session]);

  const handleContinue = useCallback(() => {
    navigate(SessionFlowRoute.Reading);
  }, [navigate]);

  const handleRetry = useCallback(() => {
    resetSession();
    resetQuizState();
    navigate(SessionFlowRoute.Setup);
  }, [resetSession, resetQuizState, navigate]);

  const handleDownloadCsv = useCallback(() => {
    if (!session) return;
    const allQuestions = session.results.flatMap((r) => r.questions);
    const csv = questionsToCsv(allQuestions);
    downloadCsv(csv, "session-questions.csv");
  }, [session]);

  const handleDownloadAllCsv = useCallback(() => {
    downloadAllCsv();
  }, [downloadAllCsv]);

  const handleFinish = useCallback(() => {
    resetSession();
    resetQuizState();
    navigate(SessionFlowRoute.Setup);
  }, [resetSession, resetQuizState, navigate]);

  const handleSaveSession = useCallback(() => {
    exportSession();
  }, [exportSession]);

  if (!session) {
    return null;
  }

  return (
    <SessionSummary
      session={session}
      onContinueAction={handleContinue}
      onRetryAction={handleRetry}
      onDownloadCsvAction={handleDownloadCsv}
      onDownloadAllCsvAction={handleDownloadAllCsv}
      onFinishAction={handleFinish}
      onSaveSessionAction={handleSaveSession}
    />
  );
}
