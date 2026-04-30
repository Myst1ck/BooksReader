"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import type { IReadingSegment } from "@/types/segments";
import { SegmentsEditor } from "@/components/SegmentsEditor/SegmentsEditor";
import { useSessionState } from "@/features/session-state/SessionStateContext";

import styles from "./page.module.scss";

export default function SegmentsEditorRoutePage() {
    const router = useRouter();
    const { session, updateSegments, resetSession } = useSessionState();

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
