"use client";

import { useRouter } from "next/navigation";

import { UserInputForm } from "@/components/UserInputForm/UserInputForm";
import { useSessionQuiz } from "@/features/session-quiz/SessionQuizContext";
import { useSessionState } from "@/features/session-state/SessionStateContext";
import type { IReadingSession } from "@/types/sessions";

import styles from "./page.module.scss";

export default function SetupRoutePage() {
    const router = useRouter();
    const { startSession, restoreSession } = useSessionState();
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
