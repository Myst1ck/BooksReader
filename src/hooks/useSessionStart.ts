"use client";

import { useCallback } from "react";

import { prepareNewSession } from "@/lib/session";
import type { StartSessionPayload } from "@/types/session-state";

import { useSessionData } from "./useSessionData";

export function useSessionStart() {
  const { setSession } = useSessionData();

  const startSession = useCallback(
    async (payload: StartSessionPayload) => {
      const newSession = await prepareNewSession(
        payload.text,
        payload.wordsPerMinute,
      );
      setSession(newSession);
    },
    [setSession],
  );

  const resetSession = useCallback(() => {
    setSession(null);
  }, [setSession]);

  return { startSession, resetSession };
}
