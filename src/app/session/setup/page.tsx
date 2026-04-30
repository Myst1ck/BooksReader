"use client";

import { useRouter } from "next/navigation";

import { UserInputForm } from "@/components/UserInputForm/UserInputForm";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionStart } from "@/hooks/useSessionStart";
import { useSessionExport } from "@/hooks/useSessionExport";
import type { IReadingSession } from "@/types/sessions";

import styles from "./page.module.scss";

export default function SetupRoutePage() {
  const router = useRouter();
  const { startSession } = useSessionStart();
  const { restoreSession } = useSessionExport();
  const { resetQuizState } = useSessionQuiz();

  const handleRestoreSession = (session: IReadingSession) => {
    restoreSession(session);
    resetQuizState();
    router.push("/session/segments-editor");
  };

  return (
    <section className={styles["setup-page"]}>
      <UserInputForm
        onStartAction={async (payload) => {
          await startSession(payload);
          resetQuizState();
          router.push("/session/segments-editor");
        }}
        onRestoreSessionAction={handleRestoreSession}
      />
    </section>
  );
}
