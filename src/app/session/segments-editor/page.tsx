"use client";

import { useEffect } from "react";

import type { IReadingSegment } from "@/types/segments";
import { SegmentsEditor } from "@/components/SegmentsEditor/SegmentsEditor";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentEditing } from "@/hooks/useSegmentEditing";
import { useSessionRouter } from "@/hooks/useSessionRouter";
import { useSessionStart } from "@/hooks/useSessionStart";
import { SessionFlowRoute } from "@/types/session-flow";

import styles from "./page.module.scss";

export default function SegmentsEditorRoutePage() {
  const { navigate, redirect } = useSessionRouter();
  const { session } = useSessionData();
  const { updateSegments } = useSegmentEditing();
  const { resetSession } = useSessionStart();

  useEffect(() => {
    if (!session) {
      redirect(SessionFlowRoute.Setup);
    }
  }, [redirect, session]);

  const handleSave = (segments: IReadingSegment[]) => {
    updateSegments(segments);
    navigate(SessionFlowRoute.Reading);
  };

  const handleCancel = () => {
    resetSession();
    navigate(SessionFlowRoute.Setup);
  };

  if (!session) {
    return null;
  }

  return (
    <section className={styles["segments-editor-page"]}>
      <SegmentsEditor
        segments={session.segments}
        onSaveAction={handleSave}
        onCancelAction={handleCancel}
      />
    </section>
  );
}
