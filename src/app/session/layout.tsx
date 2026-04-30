"use client";

import type { ReactNode } from "react";

import { SessionFlowProvider } from "@/features/session-flow/SessionFlowContext";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentNavigation } from "@/hooks/useSegmentNavigation";

import styles from "./SessionLayout.module.scss";

function SessionShell({ children }: { children: ReactNode }) {
  const { session } = useSessionData();
  const { currentSegment } = useSegmentNavigation();

  return (
    <main className={styles["session-layout"]}>
      <header className={styles["session-layout__header"]}>
        <h1>BooksReader</h1>
        <p>
          Read in RSVP mode, then verify understanding with AI-generated
          checkpoint questions.
        </p>
      </header>

      {session && currentSegment ? (
        <p className={styles["session-layout__progress"]}>
          Segment {session.currentSegmentIndex + 1} / {session.segments.length}
        </p>
      ) : null}

      {children}
    </main>
  );
}

export default function SessionLayout({ children }: { children: ReactNode }) {
  return (
    <SessionFlowProvider>
      <SessionShell>{children}</SessionShell>
    </SessionFlowProvider>
  );
}
