"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { RSVPPlayer } from "@/components/RSVPPlayer/RSVPPlayer";
import { useSessionQuiz } from "@/features/session-quiz/SessionQuizContext";
import { useSessionState } from "@/features/session-state/SessionStateContext";

import styles from "./page.module.scss";

export default function ReadingRoutePage() {
    const router = useRouter();
    const { session, currentSegment, exportSession } = useSessionState();
    const { questions, isLoadingQuestions, requestQuestions } =
        useSessionQuiz();
    const [readingCompleted, setReadingCompleted] = useState(false);
    const questionsRef = useRef(questions);
    const isLoadingRef = useRef(isLoadingQuestions);

    // Keep refs in sync with latest state values
    useEffect(() => {
        questionsRef.current = questions;
    }, [questions]);

    useEffect(() => {
        isLoadingRef.current = isLoadingQuestions;
    }, [isLoadingQuestions]);

    // Redirect to setup if there's no session or segment
    useEffect(() => {
        if (!session || !currentSegment) {
            router.replace("/session/setup");
        }
    }, [currentSegment, router, session]);

    // Prefetch questions as soon as the reading page mounts
    useEffect(() => {
        if (session && currentSegment) {
            void requestQuestions();
        }
    }, [currentSegment, requestQuestions, session]);

    // Navigate once reading is done AND questions are resolved
    useEffect(() => {
        if (!readingCompleted) {
            return;
        }

        if (isLoadingQuestions) {
            // Questions still loading — wait for them
            return;
        }

        if (questions.length > 0) {
            router.push("/session/quiz");
        } else {
            router.push("/session/segment-result");
        }
    }, [isLoadingQuestions, questions.length, readingCompleted, router]);

    const handleReadingComplete = () => {
        setReadingCompleted(true);

        // Read latest values from refs to avoid stale closure
        if (!isLoadingRef.current) {
            if (questionsRef.current.length > 0) {
                router.push("/session/quiz");
            } else {
                router.push("/session/segment-result");
            }
        }
    };

    if (!session || !currentSegment) {
        return null;
    }

    return (
        <section className={styles["reading-page"]}>
            <RSVPPlayer
                key={currentSegment.id}
                tokens={currentSegment.tokens}
                onCompleteAction={handleReadingComplete}
            />
            <div className={styles["reading-page__actions"]}>
                <button type="button" onClick={exportSession}>
                    Save session
                </button>
            </div>
            {isLoadingQuestions && readingCompleted ? (
                <p className={styles["reading-page__loading"]}>
                    Generating comprehension questions...
                </p>
            ) : null}
        </section>
    );
}
