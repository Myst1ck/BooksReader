"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";

import { useAnswerSubmission } from "@/features/session-quiz/useAnswerSubmission";
import { useQuestionGeneration } from "@/features/session-quiz/useQuestionGeneration";
import { useSessionState } from "@/features/session-state/SessionStateContext";
import type { IQuizQuestion } from "@/types/questions";

type SessionQuizContextValue = {
  questions: IQuizQuestion[];
  isLoadingQuestions: boolean;
  questionError: string | null;
  lastSegmentScore: number | null;
  requestQuestions: () => Promise<boolean>;
  submitAnswers: (answers: number[]) => boolean;
  resetQuizState: () => void;
};

const SessionQuizContext = createContext<SessionQuizContextValue | undefined>(
  undefined,
);

export function SessionQuizProvider({ children }: { children: ReactNode }) {
  const { session, currentSegment, appendSegmentResult } = useSessionState();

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

export function useSessionQuiz() {
  const context = useContext(SessionQuizContext);

  if (!context) {
    throw new Error("useSessionQuiz must be used within SessionQuizProvider.");
  }

  return context;
}
