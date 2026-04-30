"use client";

import { useCallback } from "react";

import { useSessionData } from "./useSessionData";

export function useWordsPerMinute() {
  const { setSession } = useSessionData();

  const updateWordsPerMinute = useCallback(
    (wpm: number) => {
      setSession((prev) => {
        if (!prev) {
          return prev;
        }
        return {
          ...prev,
          wordsPerMinute: wpm,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [setSession],
  );

  return { updateWordsPerMinute };
}
