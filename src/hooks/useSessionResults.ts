"use client";

import { useCallback } from "react";

import type { AppendSegmentResultPayload } from "@/types/session-state";

import { useSessionData } from "./useSessionData";

export function useSessionResults() {
  const { session, setSession } = useSessionData();

  const currentSegment = session
    ? (session.segments[session.currentSegmentIndex] ?? null)
    : null;

  const appendSegmentResult = useCallback(
    ({ scorePercent, userAnswers, questions }: AppendSegmentResultPayload) => {
      if (!session || !currentSegment) {
        return false;
      }

      setSession((prev) => {
        if (!prev) {
          return prev;
        }

        return {
          ...prev,
          results: [
            ...prev.results,
            {
              segmentIndex: prev.currentSegmentIndex,
              scorePercent,
              userAnswers,
              questions,
              submittedAt: new Date().toISOString(),
            },
          ],
          updatedAt: new Date().toISOString(),
        };
      });

      return true;
    },
    [currentSegment, session, setSession],
  );

  return { appendSegmentResult };
}
