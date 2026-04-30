"use client";

import type { ReactNode } from "react";

import { SessionQuizProvider } from "@/features/session-quiz/SessionQuizContext";
import { SessionDataProvider } from "@/features/session-state/SessionDataProvider";

export function SessionFlowProvider({ children }: { children: ReactNode }) {
  return (
    <SessionDataProvider>
      <SessionQuizProvider>{children}</SessionQuizProvider>
    </SessionDataProvider>
  );
}
