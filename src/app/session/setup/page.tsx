"use client";

import { UserInputForm } from "@/components/UserInputForm/UserInputForm";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionStart } from "@/hooks/useSessionStart";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionExport } from "@/hooks/useSessionExport";
import { SessionFlowRoute } from "@/types/session-flow";
import type { IReadingSession } from "@/types/sessions";

import styles from "./page.module.scss";

export default function SetupRoutePage() {
  const { navigate } = useSessionRouter();
  const { startSession } = useSessionStart();
  const { restoreSession } = useSessionExport();
  const { resetQuizState } = useSessionQuiz();

  const handleRestoreSession = (session: IReadingSession) => {
    restoreSession(session);
    resetQuizState();
    navigate(SessionFlowRoute.SegmentsEditor);
  };

  return (
    <section className={styles["setup-page"]}>
      <UserInputForm
        onStartAction={async (payload) => {
          await startSession(payload);
          resetQuizState();
          navigate(SessionFlowRoute.SegmentsEditor);
        }}
        onRestoreSessionAction={handleRestoreSession}
      />
    </section>
  );
}
