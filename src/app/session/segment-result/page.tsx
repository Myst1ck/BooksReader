"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";

import { useSessionQuiz } from "@/features/session-quiz/SessionQuizContext";
import { useSessionState } from "@/features/session-state/SessionStateContext";
import {
    allQuestionsToCsv,
    downloadCsv,
    questionsToCsv,
} from "@/lib/export/csv";
import { SessionFlowRoute } from "@/types/session-flow";

import styles from "./page.module.scss";

export default function SegmentResultRoutePage() {
    const router = useRouter();
    const { session, continueToNextSegment, exportSession } = useSessionState();
    const { lastSegmentScore, questionError, resetQuizState } =
        useSessionQuiz();

    const latestResult = useMemo(() => {
        if (!session || session.results.length === 0) {
            return null;
        }
        return session.results[session.results.length - 1];
    }, [session]);

    const handleDownloadCsv = useCallback(() => {
        if (!latestResult) {
            return;
        }

        const csvContent = questionsToCsv(latestResult.questions);

        downloadCsv(
            csvContent,
            `segment-${latestResult.segmentIndex + 1}-questions.csv`,
        );
    }, [latestResult]);

    const handleDownloadAllCsv = useCallback(() => {
        if (!session || session.results.length === 0) {
            return;
        }

        const segments = session.results.map((r) => ({
            segmentIndex: r.segmentIndex,
            questions: r.questions,
        }));

        const csvContent = allQuestionsToCsv(segments);
        downloadCsv(csvContent, "all-completed-segments-questions.csv");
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
        <section className={styles["segment-result-page"]}>
            <h2>Segment result</h2>
            {lastSegmentScore !== null ? (
                <p>Your score: {lastSegmentScore}%</p>
            ) : null}

            {questionError ? (
                <p className={styles["segment-result-page__error"]}>
                    Question generation failed: {questionError}
                </p>
            ) : null}

            <div className={styles["segment-result-page__actions"]}>
                <button
                    type="button"
                    onClick={() => {
                        const nextView = continueToNextSegment();
                        if (nextView === SessionFlowRoute.Finished) {
                            resetQuizState();
                            router.push("/session/finished");
                            return;
                        }

                        if (nextView === SessionFlowRoute.Reading) {
                            resetQuizState();
                            router.push("/session/reading");
                            return;
                        }

                        router.replace("/session/setup");
                    }}
                >
                    Continue
                </button>
                <button
                    type="button"
                    onClick={() => {
                        resetQuizState();
                        router.push("/session/reading");
                    }}
                >
                    Retry this segment
                </button>
                <button
                    type="button"
                    onClick={handleDownloadCsv}
                    disabled={!latestResult}
                >
                    Download CSV
                </button>
                <button
                    type="button"
                    onClick={handleDownloadAllCsv}
                    disabled={!session || session.results.length === 0}
                >
                    Download all completed (CSV)
                </button>
                <button
                    type="button"
                    onClick={() => {
                        resetQuizState();
                        router.push("/session/finished");
                    }}
                >
                    Finish
                </button>
                <button type="button" onClick={exportSession}>
                    Save session
                </button>
            </div>
        </section>
    );
}
