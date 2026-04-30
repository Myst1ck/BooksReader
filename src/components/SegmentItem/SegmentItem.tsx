"use client";

import { getTextDirectionDominant } from "@/lib/rsvp/direction";
import type { IReadingSegment } from "@/types/segments";

import editorStyles from "../SegmentsEditor/SegmentsEditor.module.scss";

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
  const s = editorStyles;
  const segmentDir = getTextDirectionDominant(segment.text);

  return (
    <li key={`${segment.id}-${index}`} className={s["segments-editor__item"]}>
      <div className={s["segments-editor__item-header"]}>
        <span className={s["segments-editor__item-index"]}>
          Segment {index + 1}
        </span>

        <span className={s["segments-editor__item-word-count"]}>
          {wordCount} tokens
        </span>

        <span className={s["segments-editor__item-preview"]} dir={segmentDir}>
          {getPreview(segment.text)}
        </span>

        <div className={s["segments-editor__item-actions"]}>
          <button
            type="button"
            className={s["segments-editor__icon-button"]}
            onClick={() => onMoveUpAction(index)}
            disabled={index === 0}
            aria-label="Move segment up"
            title="Move up"
          >
            ↑
          </button>
          <button
            type="button"
            className={s["segments-editor__icon-button"]}
            onClick={() => onMoveDownAction(index)}
            disabled={index === totalSegments - 1}
            aria-label="Move segment down"
            title="Move down"
          >
            ↓
          </button>
          <button
            type="button"
            className={s["segments-editor__icon-button"]}
            onClick={() => onStartEditAction(index)}
            aria-label="Edit segment"
            title="Edit"
          >
            ✏️
          </button>
          <button
            type="button"
            className={s["segments-editor__icon-button"]}
            onClick={() => onRemoveAction(index)}
            aria-label="Remove segment"
            title="Remove"
          >
            🗑️
          </button>
        </div>
      </div>

      <div className={s["segments-editor__item-body"]}>
        {isEditing ? (
          <div className={s["segments-editor__edit-area"]}>
            <textarea
              className={s["segments-editor__edit-textarea"]}
              value={editText}
              onChange={(e) => onEditTextChangeAction(e.target.value)}
              rows={8}
              placeholder="Enter segment text..."
              autoFocus
              dir={segmentDir}
            />
            <div className={s["segments-editor__edit-actions"]}>
              <button
                type="button"
                className={s["segments-editor__save-edit-button"]}
                onClick={() => onSaveEditAction(index)}
                disabled={!editText.trim()}
              >
                Save
              </button>
              <button
                type="button"
                className={s["segments-editor__cancel-edit-button"]}
                onClick={onCancelEditAction}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <pre className={s["segments-editor__item-text"]} dir={segmentDir}>
            {segment.text || "(empty)"}
          </pre>
        )}
      </div>
    </li>
  );
}
