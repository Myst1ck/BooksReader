"use client";

import { useCallback, useMemo, useState } from "react";

import { SessionConfig } from "@/components/SessionConfig/SessionConfig";

import { getTextDirectionDominant, tokenizeForRsvp } from "@/lib/rsvp";
import type { IReadingSegment } from "@/types/segments";

import styles from "./SegmentsEditor.module.scss";

type SegmentsEditorProps = {
    segments: IReadingSegment[];
    onSaveAction: (segments: IReadingSegment[]) => void;
    onCancelAction: () => void;
};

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

    const wordCounts = useMemo(() => {
        return editableSegments.map((s) => s.tokens.length);
    }, [editableSegments]);

    const totalTokens = useMemo(
        () => editableSegments.reduce((sum, s) => sum + s.tokens.length, 0),
        [editableSegments],
    );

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
            if (!trimmed) {
                return;
            }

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

    const handleCancelEdit = useCallback(() => {
        setEditIndex(null);
        setEditText("");
    }, []);

    const handleRemoveSegment = useCallback((index: number) => {
        setEditableSegments((prev) => {
            const updated = [...prev];
            updated.splice(index, 1);
            return updated;
        });
        setEditIndex(null);
        setEditText("");
    }, []);

    const handleAddSegment = useCallback(() => {
        const newSegment: IReadingSegment = {
            id: `segment-${editableSegments.length}`,
            text: "",
            tokens: [],
        };
        setEditableSegments((prev) => [...prev, newSegment]);
        setEditIndex(editableSegments.length);
        setEditText("");
    }, [editableSegments.length]);

    const handleMoveUp = useCallback((index: number) => {
        if (index === 0) return;
        setEditableSegments((prev) => {
            const updated = [...prev];
            [updated[index - 1], updated[index]] = [
                updated[index],
                updated[index - 1],
            ];
            return updated;
        });
    }, []);

    const handleMoveDown = useCallback((index: number) => {
        setEditableSegments((prev) => {
            if (index >= prev.length - 1) return prev;
            const updated = [...prev];
            [updated[index], updated[index + 1]] = [
                updated[index + 1],
                updated[index],
            ];
            return updated;
        });
    }, []);

    const handleSaveAll = useCallback(() => {
        const finalSegments = editableSegments.map((s, i) => ({
            ...s,
            id: `segment-${i}`,
        }));
        onSaveAction(finalSegments);
    }, [editableSegments, onSaveAction]);

    const handleDownload = useCallback(() => {
        const finalSegments = editableSegments.map((s, i) => ({
            ...s,
            id: `segment-${i}`,
        }));

        // Wrap in a session-shaped JSON so the file can be restored
        // via the "Restore session" upload on the setup page.
        const sessionPayload = {
            id: crypto.randomUUID(),
            wordsPerMinute: 260,
            segments: finalSegments,
            currentSegmentIndex: 0,
            results: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        const blob = new Blob([JSON.stringify(sessionPayload, null, 2)], {
            type: "application/json",
        });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "segments-restore-ready.json";
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
    }, [editableSegments]);

    return (
        <div className={styles["segments-editor"]}>
            <header className={styles["segments-editor__header"]}>
                <h2 className={styles["segments-editor__title"]}>
                    Segments Editor
                </h2>
                <p className={styles["segments-editor__summary"]}>
                    {editableSegments.length} segments &middot;{" "}
                    {totalTokens.toLocaleString()} total tokens
                </p>
            </header>

            {/* Session configuration — speed, advanced settings, prompt */}
            <SessionConfig />

            {/* Action bar — always visible at the top */}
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
                    {editableSegments.map((segment, index) => {
                        const segmentDir = getTextDirectionDominant(
                            segment.text,
                        );
                        return (
                            <li
                                key={`${segment.id}-${index}`}
                                className={styles["segments-editor__item"]}
                            >
                                <div
                                    className={
                                        styles["segments-editor__item-header"]
                                    }
                                >
                                    <span
                                        className={
                                            styles[
                                                "segments-editor__item-index"
                                            ]
                                        }
                                    >
                                        Segment {index + 1}
                                    </span>

                                    <span
                                        className={
                                            styles[
                                                "segments-editor__item-word-count"
                                            ]
                                        }
                                    >
                                        {wordCounts[index]} tokens
                                    </span>

                                    <span
                                        className={
                                            styles[
                                                "segments-editor__item-preview"
                                            ]
                                        }
                                        dir={segmentDir}
                                    >
                                        {segment.text
                                            ? segment.text
                                                  .split(/\s+/)
                                                  .slice(0, 10)
                                                  .join(" ") +
                                              (segment.text.split(/\s+/)
                                                  .length > 10
                                                  ? "..."
                                                  : "")
                                            : "(empty)"}
                                    </span>

                                    <div
                                        className={
                                            styles[
                                                "segments-editor__item-actions"
                                            ]
                                        }
                                    >
                                        <button
                                            type="button"
                                            className={
                                                styles[
                                                    "segments-editor__icon-button"
                                                ]
                                            }
                                            onClick={() => handleMoveUp(index)}
                                            disabled={index === 0}
                                            aria-label="Move segment up"
                                            title="Move up"
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            className={
                                                styles[
                                                    "segments-editor__icon-button"
                                                ]
                                            }
                                            onClick={() =>
                                                handleMoveDown(index)
                                            }
                                            disabled={
                                                index ===
                                                editableSegments.length - 1
                                            }
                                            aria-label="Move segment down"
                                            title="Move down"
                                        >
                                            ↓
                                        </button>
                                        <button
                                            type="button"
                                            className={
                                                styles[
                                                    "segments-editor__icon-button"
                                                ]
                                            }
                                            onClick={() =>
                                                handleStartEdit(index)
                                            }
                                            aria-label="Edit segment"
                                            title="Edit"
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            type="button"
                                            className={
                                                styles[
                                                    "segments-editor__icon-button"
                                                ]
                                            }
                                            onClick={() =>
                                                handleRemoveSegment(index)
                                            }
                                            aria-label="Remove segment"
                                            title="Remove"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>

                                <div
                                    className={
                                        styles["segments-editor__item-body"]
                                    }
                                >
                                    {editIndex === index ? (
                                        <div
                                            className={
                                                styles[
                                                    "segments-editor__edit-area"
                                                ]
                                            }
                                        >
                                            <textarea
                                                className={
                                                    styles[
                                                        "segments-editor__edit-textarea"
                                                    ]
                                                }
                                                value={editText}
                                                onChange={(e) =>
                                                    setEditText(e.target.value)
                                                }
                                                rows={8}
                                                placeholder="Enter segment text..."
                                                autoFocus
                                                dir={segmentDir}
                                            />
                                            <div
                                                className={
                                                    styles[
                                                        "segments-editor__edit-actions"
                                                    ]
                                                }
                                            >
                                                <button
                                                    type="button"
                                                    className={
                                                        styles[
                                                            "segments-editor__save-edit-button"
                                                        ]
                                                    }
                                                    onClick={() =>
                                                        handleSaveEdit(index)
                                                    }
                                                    disabled={!editText.trim()}
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    type="button"
                                                    className={
                                                        styles[
                                                            "segments-editor__cancel-edit-button"
                                                        ]
                                                    }
                                                    onClick={handleCancelEdit}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <pre
                                            className={
                                                styles[
                                                    "segments-editor__item-text"
                                                ]
                                            }
                                            dir={segmentDir}
                                        >
                                            {segment.text || "(empty)"}
                                        </pre>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
