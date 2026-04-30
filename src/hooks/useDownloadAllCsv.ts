"use client";

import { useCallback } from "react";

import { allQuestionsToCsv, downloadCsv } from "@/lib/export/csv";

import { useSessionData } from "@/hooks/useSessionData";

/**
 * Hook that provides a function to download all completed segments' questions as CSV.
 */
export function useDownloadAllCsv() {
  const { session } = useSessionData();

  const downloadAllCsv = useCallback(
    (filename = "all-segments-questions.csv") => {
      if (!session || session.results.length === 0) {
        return;
      }

      const segments = session.results.map((r) => ({
        segmentIndex: r.segmentIndex,
        questions: r.questions,
      }));

      const csvContent = allQuestionsToCsv(segments);
      downloadCsv(csvContent, filename);
    },
    [session],
  );

  return {
    downloadAllCsv,
    hasResults: session ? session.results.length > 0 : false,
  };
}
