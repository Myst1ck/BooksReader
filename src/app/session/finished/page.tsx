"use client";

import { useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

import { SessionSummary } from "@/components/SessionSummary/SessionSummary";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionData } from "@/hooks/useSessionData";
import { useSessionStart } from "@/hooks/useSessionStart";
import { useSessionExport } from "@/hooks/useSessionExport";
import { useDownloadAllCsv } from "@/hooks/useDownloadAllCsv";
import { questionsToCsv, downloadCsv } from "@/lib/export/csv";

export default function FinishedRoutePage() {
  const router = useRouter();
  const { session } = useSessionData();
  const { resetSession } = useSessionStart();
  const { exportSession } = useSessionExport();
  const { resetQuizState } = useSessionQuiz();
  const { downloadAllCsv, hasResults } = useDownloadAllCsv();

  useEffect(() => {
    if (!session) {
      router.replace("/session/setup");
    }
  }, [router, session]);

  const handleContinue = useCallback(() => {
    router.push("/session/reading");
  }, [router]);

  const handleRetry = useCallback(() => {
    resetSession();
    resetQuizState();
    router.push("/session/setup");
  }, [resetSession, resetQuizState, router]);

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
    router.push("/session/setup");
  }, [resetSession, resetQuizState, router]);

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
