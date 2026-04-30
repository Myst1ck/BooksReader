"use client";

import { getTextDirectionDominant } from "@/lib/rsvp/direction";
import type { IReadingSegment } from "@/types/segments";

import { SegmentTextEditor } from "../SegmentTextEditor/SegmentTextEditor";
import styles from "./SegmentItem.module.scss";

// ── Helpers ──────────────────────────────────────────────────────────

function getPreview(text: string, maxWords = 10): string {
  if (!text) return "(empty)";
  const words = text.split(/\s+/);
  const preview = words.slice(0, maxWords).join(" ");
  return words.length > maxWords ? `${preview}...` : preview;
}

// ── Types ────────────────────────────────────────────────────────────

type SegmentItemProps = {
  segment: IReadingSegment;
  index: number;
  wordCount: number;
  isEditing: boolean;
  editText: string;
  totalSegments: number;
  onStartEditAction: (index: number) => void;
  onSaveEditAction: (index: number) => void;
  onCancelEditAction: () => void;
  onEditTextChangeAction: (text: string) => void;
  onMoveUpAction: (index: number) => void;
  onMoveDownAction: (index: number) => void;
  onRemoveAction: (index: number) => void;
};

// ── Component ────────────────────────────────────────────────────────

export function SegmentItem({
  segment,
  index,
  wordCount,
  isEditing,
  editText,
  totalSegments,
  onStartEditAction,
  onSaveEditAction,
  onCancelEditAction,
  onEditTextChangeAction,
  onMoveUpAction,
  onMoveDownAction,
  onRemoveAction,
}: SegmentItemProps) {
  const segmentDir = getTextDirectionDominant(segment.text);

  return (
    <li
      key={`${segment.id}-${index}`}
      className={styles["segments-editor__item"]}
    >
      <div className={styles["segments-editor__item-header"]}>
        <span className={styles["segments-editor__item-index"]}>
          Segment {index + 1}
        </span>

        <span className={styles["segments-editor__item-word-count"]}>
          {wordCount} tokens
        </span>

        <span
          className={styles["segments-editor__item-preview"]}
          dir={segmentDir}
        >
          {getPreview(segment.text)}
        </span>

        <div className={styles["segments-editor__item-actions"]}>
          <button
            type="button"
            className={styles["segments-editor__icon-button"]}
            onClick={() => onMoveUpAction(index)}
            disabled={index === 0}
            aria-label="Move segment up"
            title="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            className={styles["segments-editor__icon-button"]}
            onClick={() => onMoveDownAction(index)}
            disabled={index === totalSegments - 1}
            aria-label="Move segment down"
            title="Move down"
          >
            ↓
          </button>
          <button
            type="button"
            className={styles["segments-editor__icon-button"]}
            onClick={() => onStartEditAction(index)}
            aria-label="Edit segment"
            title="Edit"
          >
            ✏️
          </button>
          <button
            type="button"
            className={styles["segments-editor__icon-button"]}
            onClick={() => onRemoveAction(index)}
            aria-label="Remove segment"
            title="Remove"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className={styles["segments-editor__item-body"]}>
        {isEditing ? (
          <SegmentTextEditor
            editText={editText}
            textDirection={segmentDir}
            onEditTextChangeAction={onEditTextChangeAction}
            onSaveAction={() => onSaveEditAction(index)}
            onCancelAction={onCancelEditAction}
          />
        ) : (
          <pre
            className={styles["segments-editor__item-text"]}
            dir={segmentDir}
          >
            {segment.text || "(empty)"}
          </pre>
        )}
      </div>
    </li>
  );
}
