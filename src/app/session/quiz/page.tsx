"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { ComprehensionQuiz } from "@/components/ComprehensionQuiz/ComprehensionQuiz";
import { useSessionQuiz } from "@/features/session-quiz/SessionQuizContext";
import { useSessionState } from "@/features/session-state/SessionStateContext";

import styles from "./page.module.scss";

export default function QuizRoutePage() {
    const router = useRouter();
    const { session, exportSession } = useSessionState();
    const { questions, submitAnswers } = useSessionQuiz();

    useEffect(() => {
        if (!session) {
            router.replace("/session/setup");
            return;
        }

        if (questions.length === 0) {
            router.replace("/session/reading");
        }
    }, [questions.length, router, session]);

    if (!session || questions.length === 0) {
        return null;
    }

    return (
        <section className={styles["quiz-page"]}>
            <div className={styles["quiz-page__actions"]}>
                <button
                    type="button"
                    className={styles["quiz-page__save-button"]}
                    onClick={exportSession}
                >
                    Save session
                </button>
            </div>
            <ComprehensionQuiz
                questions={questions}
                onSubmitAction={(answers) => {
                    const didSubmit = submitAnswers(answers);
                    if (!didSubmit) {
                        router.replace("/session/reading");
                        return;
                    }
                    router.push("/session/segment-result");
                }}
            />
        </section>
    );
}
