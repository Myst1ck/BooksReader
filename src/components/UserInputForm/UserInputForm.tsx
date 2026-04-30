"use client";

import { useCallback, useRef, useState } from "react";
import axios from "axios";

import type { IReadingSession } from "@/types/sessions";
import styles from "./UserInputForm.module.scss";

type UserInputFormProps = {
    onStartAction: (payload: { text: string; wordsPerMinute: number }) => void;
    onRestoreSessionAction?: (session: IReadingSession) => void;
};

const isInvalidText = (text: string): boolean => {
    return text.trim().split(/\s+/).length < 20;
};

export function UserInputForm({
    onStartAction,
    onRestoreSessionAction,
}: UserInputFormProps) {
    const [mode, setMode] = useState<"text" | "pdf" | "restore">("text");
    const [text, setText] = useState("");
    const [pdfFile, setPdfFile] = useState<File | null>(null);
    const [isExtracting, setIsExtracting] = useState(false);
    const [pdfError, setPdfError] = useState<string | null>(null);
    const [sessionFile, setSessionFile] = useState<File | null>(null);
    const [sessionError, setSessionError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const sessionFileInputRef = useRef<HTMLInputElement>(null);

    const isTextInvalid = mode === "text" && isInvalidText(text);
    const isPdfReady = mode === "pdf" && pdfFile !== null;
    const isSessionReady = mode === "restore" && sessionFile !== null;

    const handlePdfSelect = useCallback((file: File | null) => {
        setPdfFile(file);
        setPdfError(null);
    }, []);

    const handleSessionFileSelect = useCallback((file: File | null) => {
        setSessionFile(file);
        setSessionError(null);
    }, []);

    const handleSubmit = useCallback(
        async (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();

            if (mode === "text") {
                if (isInvalidText(text)) {
                    return;
                }
                onStartAction({ text: text.trim(), wordsPerMinute: 260 });
                return;
            }

            if (mode === "pdf") {
                if (!pdfFile) {
                    return;
                }

                setIsExtracting(true);
                setPdfError(null);

                try {
                    const formData = new FormData();
                    formData.append("file", pdfFile);

                    const response = await axios.post<{ text: string }>(
                        "/api/pdf-extract",
                        formData,
                        {
                            headers: {
                                "Content-Type": "multipart/form-data",
                            },
                        },
                    );

                    const extractedText = response.data.text;

                    if (isInvalidText(extractedText)) {
                        setPdfError(
                            "The PDF doesn't contain enough readable text (at least 20 words).",
                        );
                        setIsExtracting(false);
                        return;
                    }

                    onStartAction({
                        text: extractedText.trim(),
                        wordsPerMinute: 260,
                    });
                } catch (error) {
                    if (
                        axios.isAxiosError(error) &&
                        error.response?.data?.error
                    ) {
                        setPdfError(error.response.data.error);
                    } else if (error instanceof Error) {
                        setPdfError(error.message);
                    } else {
                        setPdfError("Failed to extract text from PDF.");
                    }
                } finally {
                    setIsExtracting(false);
                }
                return;
            }

            // Restore session mode
            if (!sessionFile || !onRestoreSessionAction) {
                return;
            }

            try {
                const fileContent = await sessionFile.text();
                const parsed = JSON.parse(fileContent) as IReadingSession;

                // Basic validation: check that the JSON has the expected shape
                if (
                    !parsed.id ||
                    !Array.isArray(parsed.segments) ||
                    typeof parsed.currentSegmentIndex !== "number"
                ) {
                    setSessionError(
                        "Invalid session file. The JSON structure is not a valid session.",
                    );
                    return;
                }

                onRestoreSessionAction(parsed);
            } catch (error) {
                if (error instanceof SyntaxError) {
                    setSessionError(
                        "Invalid JSON file. Please upload a valid session JSON file.",
                    );
                } else if (error instanceof Error) {
                    setSessionError(error.message);
                } else {
                    setSessionError("Failed to restore session.");
                }
            }
        },
        [
            mode,
            text,
            pdfFile,
            onStartAction,
            sessionFile,
            onRestoreSessionAction,
        ],
    );

    return (
        <form onSubmit={handleSubmit} className={styles["input-form"]}>
            <div className={styles["input-form__mode-toggle"]}>
                <button
                    type="button"
                    onClick={() => setMode("text")}
                    className={
                        mode === "text"
                            ? styles["input-form__mode-button--active"]
                            : styles["input-form__mode-button"]
                    }
                >
                    Paste text
                </button>
                <button
                    type="button"
                    onClick={() => setMode("pdf")}
                    className={
                        mode === "pdf"
                            ? styles["input-form__mode-button--active"]
                            : styles["input-form__mode-button"]
                    }
                >
                    Upload PDF
                </button>
                <button
                    type="button"
                    onClick={() => setMode("restore")}
                    className={
                        mode === "restore"
                            ? styles["input-form__mode-button--active"]
                            : styles["input-form__mode-button"]
                    }
                >
                    Restore session
                </button>
            </div>

            {mode === "text" ? (
                <label className={styles["input-form__label"]}>
                    <span>Paste book text</span>
                    <textarea
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        rows={10}
                        placeholder="Paste a chapter, article, or excerpt..."
                        className={styles["input-form__textarea"]}
                    />
                </label>
            ) : mode === "pdf" ? (
                <div className={styles["input-form__pdf-area"]}>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        onChange={(event) =>
                            handlePdfSelect(event.target.files?.[0] ?? null)
                        }
                        className={styles["input-form__file-input"]}
                        id="pdf-upload"
                    />
                    <label
                        htmlFor="pdf-upload"
                        className={styles["input-form__file-label"]}
                    >
                        {pdfFile ? (
                            <span className={styles["input-form__file-name"]}>
                                {pdfFile.name}
                            </span>
                        ) : (
                            <span
                                className={
                                    styles["input-form__file-placeholder"]
                                }
                            >
                                Click to select a PDF file...
                            </span>
                        )}
                    </label>
                    {pdfError ? (
                        <p className={styles["input-form__error-text"]}>
                            {pdfError}
                        </p>
                    ) : null}
                </div>
            ) : (
                <div className={styles["input-form__pdf-area"]}>
                    <input
                        ref={sessionFileInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={(event) =>
                            handleSessionFileSelect(
                                event.target.files?.[0] ?? null,
                            )
                        }
                        className={styles["input-form__file-input"]}
                        id="session-upload"
                    />
                    <label
                        htmlFor="session-upload"
                        className={styles["input-form__file-label"]}
                    >
                        {sessionFile ? (
                            <span className={styles["input-form__file-name"]}>
                                {sessionFile.name}
                            </span>
                        ) : (
                            <span
                                className={
                                    styles["input-form__file-placeholder"]
                                }
                            >
                                Click to select a session JSON file...
                            </span>
                        )}
                    </label>
                    {sessionError ? (
                        <p className={styles["input-form__error-text"]}>
                            {sessionError}
                        </p>
                    ) : null}
                    <p className={styles["input-form__helper-text"]}>
                        Upload a previously exported session file to resume
                        reading without re-processing the PDF.
                    </p>
                </div>
            )}

            <button
                type="submit"
                disabled={
                    (mode === "text" && isTextInvalid) ||
                    (mode === "pdf" && (!isPdfReady || isExtracting)) ||
                    (mode === "restore" && !isSessionReady)
                }
                className={styles["input-form__submit-button"]}
            >
                {isExtracting
                    ? "Extracting text..."
                    : mode === "restore"
                      ? "Restore session"
                      : "Start reading session"}
            </button>

            {mode === "text" && isTextInvalid ? (
                <p className={styles["input-form__helper-text"]}>
                    Add at least 20 words so comprehension questions are
                    meaningful.
                </p>
            ) : null}
        </form>
    );
}
