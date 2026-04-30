"use client";

import { useCallback, useMemo } from "react";

import { SessionFlowRoute } from "@/types/session-flow";
import { clampSegmentIndex } from "@/lib/session";

import { useSessionData } from "./useSessionData";

export function useSegmentNavigation() {
  const { session, setSession } = useSessionData();

  const currentSegment = useMemo(() => {
    if (!session) {
      return null;
    }

    return session.segments[session.currentSegmentIndex] ?? null;
  }, [session]);

  const continueToNextSegment = useCallback(() => {
    if (!session) {
      return null;
    }

    const nextIndex = session.currentSegmentIndex + 1;
    if (nextIndex >= session.segments.length) {
      return SessionFlowRoute.Finished;
    }

    setSession({
      ...session,
      currentSegmentIndex: nextIndex,
      updatedAt: new Date().toISOString(),
    });

    return SessionFlowRoute.Reading;
  }, [session, setSession]);

  const updateCurrentSegmentIndex = useCallback(
    (index: number) => {
      setSession((prev) => {
        if (!prev) {
          return prev;
        }
        const clamped = clampSegmentIndex(index, prev.segments.length);
        return {
          ...prev,
          currentSegmentIndex: clamped,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [setSession],
  );

  return { currentSegment, continueToNextSegment, updateCurrentSegmentIndex };
}
