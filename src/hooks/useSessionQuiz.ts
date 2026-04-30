import { useContext } from "react";

import { SessionQuizContext } from "@/features/session-quiz/SessionQuizContext";

export function useSessionQuiz() {
  const context = useContext(SessionQuizContext);

  if (!context) {
    throw new Error("useSessionQuiz must be used within SessionQuizProvider.");
  }

  return context;
}
