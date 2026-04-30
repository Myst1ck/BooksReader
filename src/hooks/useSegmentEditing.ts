"use client";

import { useCallback } from "react";

import type { IReadingSegment } from "@/types/segments";

import { useSessionData } from "./useSessionData";

export function useSegmentEditing() {
  const { setSession } = useSessionData();

  const updateSegments = useCallback(
    (segments: IReadingSegment[]) => {
      setSession((prev) => {
        if (!prev) {
          return prev;
        }
        const clampedIndex = Math.min(
          prev.currentSegmentIndex,
          segments.length - 1,
        );
        return {
          ...prev,
          segments,
          currentSegmentIndex: clampedIndex,
          updatedAt: new Date().toISOString(),
        };
      });
    },
    [setSession],
  );

  return { updateSegments };
}
