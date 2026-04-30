"use client";

import { useCallback } from "react";

import { exportSessionAsFile } from "@/lib/export/json";
import type { IReadingSession } from "@/types/sessions";

import { useSessionData } from "./useSessionData";

export function useSessionExport() {
  const { session, setSession } = useSessionData();

  const exportSession = useCallback(() => {
    if (!session) {
      return;
    }
    exportSessionAsFile(session);
  }, [session]);

  const restoreSession = useCallback(
    (json: IReadingSession) => {
      setSession({ ...json, updatedAt: new Date().toISOString() });
    },
    [setSession],
  );

  return { exportSession, restoreSession };
}
