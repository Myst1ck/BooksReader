"use client";

import type { ReactNode } from "react";

import { SessionQuizProvider } from "@/features/session-quiz/SessionQuizContext";
import { SessionStateProvider } from "@/features/session-state/SessionStateContext";

export function SessionFlowProvider({ children }: { children: ReactNode }) {
  return (
    <SessionStateProvider>
      <SessionQuizProvider>{children}</SessionQuizProvider>
    </SessionStateProvider>
  );
}
