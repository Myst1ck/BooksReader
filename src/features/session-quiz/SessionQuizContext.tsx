"use client";

import { createContext, useCallback, useMemo, type ReactNode } from "react";

import { useAnswerSubmission } from "@/hooks/useAnswerSubmission";
import { useQuestionGeneration } from "@/hooks/useQuestionGeneration";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentNavigation } from "@/hooks/useSegmentNavigation";
import { useSessionResults } from "@/hooks/useSessionResults";
import type { IQuizQuestion } from "@/types/questions";

export type SessionQuizContextValue = {
  questions: IQuizQuestion[];
  isLoadingQuestions: boolean;
  questionError: string | null;
  lastSegmentScore: number | null;
  requestQuestions: () => Promise<boolean>;
  submitAnswers: (answers: number[]) => boolean;
  resetQuizState: () => void;
};

export const SessionQuizContext = createContext<
  SessionQuizContextValue | undefined
>(undefined);

export function SessionQuizProvider({ children }: { children: ReactNode }) {
  const { session } = useSessionData();
  const { currentSegment } = useSegmentNavigation();
  const { appendSegmentResult } = useSessionResults();

  const {
    questions,
    isLoadingQuestions,
    questionError,
    requestQuestions,
    resetQuestionState,
  } = useQuestionGeneration(currentSegment);

  const { lastSegmentScore, submitAnswers, resetLastSegmentScore } =
    useAnswerSubmission({
      session,
      currentSegment,
      questions,
      appendSegmentResult,
    });

  const resetQuizState = useCallback(() => {
    resetQuestionState();
    resetLastSegmentScore();
  }, [resetLastSegmentScore, resetQuestionState]);

  const value = useMemo<SessionQuizContextValue>(
    () => ({
      questions,
      isLoadingQuestions,
      questionError,
      lastSegmentScore,
      requestQuestions,
      submitAnswers,
      resetQuizState,
    }),
    [
      isLoadingQuestions,
      lastSegmentScore,
      questionError,
      questions,
      requestQuestions,
      resetQuizState,
      submitAnswers,
    ],
  );

  return (
    <SessionQuizContext.Provider value={value}>
      {children}
    </SessionQuizContext.Provider>
  );
}
