"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { IReadingSegment } from "@/types/segments";
import { SegmentsEditor } from "@/components/SegmentsEditor/SegmentsEditor";
import { useSessionData } from "@/hooks/useSessionData";
import { useSegmentEditing } from "@/hooks/useSegmentEditing";
import { useSessionStart } from "@/hooks/useSessionStart";

import styles from "./page.module.scss";

export default function SegmentsEditorRoutePage() {
  const router = useRouter();
  const { session } = useSessionData();
  const { updateSegments } = useSegmentEditing();
  const { resetSession } = useSessionStart();

  useEffect(() => {
    if (!session) {
      router.replace("/session/setup");
    }
  }, [router, session]);

  const handleSave = (segments: IReadingSegment[]) => {
    updateSegments(segments);
    router.push("/session/reading");
  };

  const handleCancel = () => {
    resetSession();
    router.push("/session/setup");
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
