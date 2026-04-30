"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";

import { SessionSummary } from "@/components/SessionSummary/SessionSummary";
import { useSessionQuiz } from "@/features/session-quiz/SessionQuizContext";
import { useSessionState } from "@/features/session-state/SessionStateContext";
import { allQuestionsToCsv, downloadCsv } from "@/lib/export/csv";

import styles from "./page.module.scss";

export default function FinishedRoutePage() {
    const router = useRouter();
    const { session, resetSession, exportSession } = useSessionState();
    const { resetQuizState } = useSessionQuiz();

    const handleDownloadAllCsv = useCallback(() => {
        if (!session || session.results.length === 0) {
            return;
        }

        const segments = session.results.map((r) => ({
            segmentIndex: r.segmentIndex,
            questions: r.questions,
        }));

        const csvContent = allQuestionsToCsv(segments);
        downloadCsv(csvContent, "all-segments-questions.csv");
    }, [session]);

    useEffect(() => {
        if (!session) {
            router.replace("/session/setup");
        }
    }, [router, session]);

    if (!session) {
        return null;
    }

    return (
        <section className={styles["finished-page"]}>
            <button
                type="button"
                onClick={handleDownloadAllCsv}
                disabled={!session || session.results.length === 0}
                className={styles["finished-page__download-button"]}
            >
                Download all questions (CSV)
            </button>
            <button
                type="button"
                onClick={exportSession}
                disabled={!session}
                className={styles["finished-page__download-button"]}
            >
                Save session
            </button>

            <SessionSummary
                session={session}
                onRestartAction={() => {
                    resetSession();
                    resetQuizState();
                    router.push("/session/setup");
                }}
            />
        </section>
    );
}
