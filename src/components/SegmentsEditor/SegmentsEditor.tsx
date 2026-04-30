"use client";

import { useCallback, useMemo, useState } from "react";

import { generateUUID } from "@/lib/crypto/uuid";
import { downloadJson } from "@/lib/export/json";
import { RSVP_DEFAULT_WPM } from "@/constants/rsvp";
import { SessionConfig } from "@/components/SessionConfig/SessionConfig";
import { SegmentItem } from "@/components/SegmentItem/SegmentItem";

import { tokenizeForRsvp } from "@/lib/rsvp/tokens";
import type { IReadingSegment } from "@/types/segments";

import styles from "./SegmentsEditor.module.scss";

// ── Types ────────────────────────────────────────────────────────────

type SegmentsEditorProps = {
  segments: IReadingSegment[];
  onSaveAction: (segments: IReadingSegment[]) => void;
  onCancelAction: () => void;
};

// ── Component ────────────────────────────────────────────────────────

export function SegmentsEditor({
  segments,
  onSaveAction,
  onCancelAction,
}: SegmentsEditorProps) {
  const [editableSegments, setEditableSegments] = useState<IReadingSegment[]>(
    () => segments.map((s) => ({ ...s })),
  );
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editText, setEditText] = useState("");

  const wordCounts = useMemo(
    () => editableSegments.map((s) => s.tokens.length),
    [editableSegments],
  );

  const totalTokens = useMemo(
    () => editableSegments.reduce((sum, s) => sum + s.tokens.length, 0),
    [editableSegments],
  );

  const reindexedSegments = useMemo(
    () => editableSegments.map((s, i) => ({ ...s, id: `segment-${i}` })),
    [editableSegments],
  );

  // ── Edit handlers ──────────────────────────────────────────────────

  const handleStartEdit = useCallback(
    (index: number) => {
      setEditIndex(index);
      setEditText(editableSegments[index].text);
    },
    [editableSegments],
  );

  const handleSaveEdit = useCallback(
    (index: number) => {
      const trimmed = editText.trim();
      if (!trimmed) return;

      setEditableSegments((prev) => {
        const updated = [...prev];
        updated[index] = {
          ...updated[index],
          text: trimmed,
          tokens: tokenizeForRsvp(trimmed),
        };
        return updated;
      });

      setEditIndex(null);
      setEditText("");
    },
    [editText],
  );

  // ── Plain handlers (no useCallback needed) ─────────────────────────

  function handleCancelEdit() {
    setEditIndex(null);
    setEditText("");
  }

  function handleRemoveSegment(index: number) {
    setEditableSegments((prev) => {
      const updated = [...prev];
      updated.splice(index, 1);
      return updated;
    });
    setEditIndex(null);
    setEditText("");
  }

  function handleMoveUp(index: number) {
    if (index === 0) return;
    setEditableSegments((prev) => {
      const updated = [...prev];
      [updated[index - 1], updated[index]] = [
        updated[index],
        updated[index - 1],
      ];
      return updated;
    });
  }

  function handleMoveDown(index: number) {
    setEditableSegments((prev) => {
      if (index >= prev.length - 1) return prev;
      const updated = [...prev];
      [updated[index], updated[index + 1]] = [
        updated[index + 1],
        updated[index],
      ];
      return updated;
    });
  }

  // ── Handlers that still benefit from useCallback ───────────────────

  const handleAddSegment = useCallback(() => {
    setEditableSegments((prev) => [
      ...prev,
      { id: `segment-${prev.length}`, text: "", tokens: [] },
    ]);
    setEditIndex(editableSegments.length);
    setEditText("");
  }, [editableSegments.length]);

  const handleSaveAll = useCallback(() => {
    onSaveAction(reindexedSegments);
  }, [onSaveAction, reindexedSegments]);

  const handleDownload = useCallback(() => {
    const sessionPayload = {
      id: generateUUID(),
      wordsPerMinute: RSVP_DEFAULT_WPM,
      segments: reindexedSegments,
      currentSegmentIndex: 0,
      results: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    downloadJson(sessionPayload, "segments-restore-ready.json");
  }, [reindexedSegments]);

  // ── Render ─────────────────────────────────────────────────────────

  return (
    <div className={styles["segments-editor"]}>
      <header className={styles["segments-editor__header"]}>
        <h2 className={styles["segments-editor__title"]}>Segments Editor</h2>
        <p className={styles["segments-editor__summary"]}>
          {editableSegments.length} segments &middot;{" "}
          {totalTokens.toLocaleString()} total tokens
        </p>
      </header>

      <SessionConfig />

      <div className={styles["segments-editor__action-bar"]}>
        <button
          type="button"
          className={styles["segments-editor__save-button"]}
          onClick={handleSaveAll}
        >
          Save &amp; start reading
        </button>
        <button
          type="button"
          className={styles["segments-editor__download-button"]}
          onClick={handleDownload}
        >
          Download segments
        </button>
        <button
          type="button"
          className={styles["segments-editor__cancel-button"]}
          onClick={onCancelAction}
        >
          Cancel
        </button>
        <button
          type="button"
          className={styles["segments-editor__add-button"]}
          onClick={handleAddSegment}
        >
          + Add segment
        </button>
      </div>

      {editableSegments.length === 0 ? (
        <div className={styles["segments-editor__empty"]}>
          <p>No segments yet. Add your first segment above.</p>
        </div>
      ) : (
        <ul className={styles["segments-editor__list"]}>
          {editableSegments.map((segment, index) => (
            <SegmentItem
              key={`${segment.id}-${index}`}
              segment={segment}
              index={index}
              wordCount={wordCounts[index]}
              isEditing={editIndex === index}
              editText={editText}
              totalSegments={editableSegments.length}
              onStartEditAction={handleStartEdit}
              onSaveEditAction={handleSaveEdit}
              onCancelEditAction={handleCancelEdit}
              onEditTextChangeAction={setEditText}
              onMoveUpAction={handleMoveUp}
              onMoveDownAction={handleMoveDown}
              onRemoveAction={handleRemoveSegment}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
