"use client";

import styles from "./SegmentTextEditor.module.scss";

type SegmentTextEditorProps = {
  editText: string;
  textDirection: string;
  onEditTextChangeAction: (text: string) => void;
  onSaveAction: () => void;
  onCancelAction: () => void;
};

export function SegmentTextEditor({
  editText,
  textDirection,
  onEditTextChangeAction,
  onSaveAction,
  onCancelAction,
}: SegmentTextEditorProps) {
  return (
    <div className={styles["segment-text-editor__edit-area"]}>
      <textarea
        className={styles["segment-text-editor__textarea"]}
        value={editText}
        onChange={(e) => onEditTextChangeAction(e.target.value)}
        rows={8}
        placeholder="Enter segment text..."
        autoFocus
        dir={textDirection}
      />
      <div className={styles["segment-text-editor__edit-actions"]}>
        <button
          type="button"
          className={styles["segment-text-editor__save-button"]}
          onClick={onSaveAction}
          disabled={!editText.trim()}
        >
          Save
        </button>
        <button
          type="button"
          className={styles["segment-text-editor__cancel-button"]}
          onClick={onCancelAction}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
