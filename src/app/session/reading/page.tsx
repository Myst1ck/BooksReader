"use client";

import { useEffect, useRef, useState } from "react";

import { RSVPPlayer } from "@/components/RSVPPlayer/RSVPPlayer";
import { useSessionQuiz } from "@/hooks/useSessionQuiz";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentNavigation } from "@/hooks/useSegmentNavigation";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionExport } from "@/hooks/useSessionExport";
import { SessionFlowRoute } from "@/types/session-flow";

import styles from "./page.module.scss";

export default function ReadingRoutePage() {
  const { navigate, redirect } = useSessionRouter();
  const { session } = useSessionData();
  const { currentSegment } = useSegmentNavigation();
  const { exportSession } = useSessionExport();
  const { questions, isLoadingQuestions, requestQuestions } = useSessionQuiz();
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
      redirect(SessionFlowRoute.Setup);
    }
  }, [currentSegment, redirect, session]);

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
      navigate(SessionFlowRoute.Quiz);
    } else {
      navigate(SessionFlowRoute.SegmentResult);
    }
  }, [isLoadingQuestions, questions.length, readingCompleted, navigate]);

  const handleReadingComplete = () => {
    setReadingCompleted(true);

    // Read latest values from refs to avoid stale closure
    if (!isLoadingRef.current) {
      if (questionsRef.current.length > 0) {
        navigate(SessionFlowRoute.Quiz);
      } else {
        navigate(SessionFlowRoute.SegmentResult);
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
        onSaveSessionAction={exportSession}
      />
      {isLoadingQuestions && readingCompleted ? (
        <p className={styles["reading-page__loading"]}>
          Generating comprehension questions...
        </p>
      ) : null}
    </section>
  );
}
