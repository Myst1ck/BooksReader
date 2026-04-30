"use client";

import { useRef, useState } from "react";

import { RSVP_DEFAULT_WPM } from "@/constants/rsvp";
import { FileInput } from "@/components/FileInput/FileInput";
import { usePdfExtraction } from "@/hooks/usePdfExtraction";
import { validateSessionJson } from "@/lib/session/validate";
import { isTextTooShort } from "@/lib/text/validate";
import type { IReadingSession } from "@/types/sessions";

import styles from "./UserInputForm.module.scss";

// ── Types ────────────────────────────────────────────────────────────

type UserInputFormProps = {
  onStartAction: (payload: { text: string; wordsPerMinute: number }) => void;
  onRestoreSessionAction?: (session: IReadingSession) => void;
};

// ── Component ────────────────────────────────────────────────────────

export function UserInputForm({
  onStartAction,
  onRestoreSessionAction,
}: UserInputFormProps) {
  const [mode, setMode] = useState<"text" | "pdf" | "restore">("text");
  const [text, setText] = useState("");
  const [sessionFile, setSessionFile] = useState<File | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const sessionFileInputRef = useRef<HTMLInputElement>(null);

  const pdfExtraction = usePdfExtraction();

  const isTextInvalid = mode === "text" && isTextTooShort(text);
  const isPdfReady = mode === "pdf" && pdfExtraction.isReady;
  const isSessionReady = mode === "restore" && sessionFile !== null;

  // ── Plain helpers ─────────────────────────────────────────────────

  const handleSessionFileSelect = (file: File | null) => {
    setSessionFile(file);
    setSessionError(null);
  };

  // ── Per-mode submit handlers ──────────────────────────────────────

  const handleTextSubmit = () => {
    if (isTextTooShort(text)) return;
    onStartAction({ text: text.trim(), wordsPerMinute: RSVP_DEFAULT_WPM });
  };

  const handlePdfSubmit = async () => {
    const result = await pdfExtraction.extract();
    if (result) {
      onStartAction({ text: result.text, wordsPerMinute: RSVP_DEFAULT_WPM });
    }
  };

  const handleRestoreSubmit = async () => {
    if (!sessionFile || !onRestoreSessionAction) return;

    const fileContent = await sessionFile.text();
    const result = validateSessionJson(fileContent);

    if ("error" in result) {
      setSessionError(result.error);
      return;
    }

    onRestoreSessionAction(result.session);
  };

  // ── Single entry point ────────────────────────────────────────────

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    switch (mode) {
      case "text":
        void handleTextSubmit();
        break;
      case "pdf":
        void handlePdfSubmit();
        break;
      case "restore":
        void handleRestoreSubmit();
        break;
    }
  };

  // ── Render ─────────────────────────────────────────────────────────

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
        <FileInput
          inputRef={pdfExtraction.fileInputRef}
          accept=".pdf,application/pdf"
          id="pdf-upload"
          onFileSelectAction={pdfExtraction.selectFile}
          selectedFile={pdfExtraction.pdfFile}
          placeholder="Click to select a PDF file..."
          error={pdfExtraction.error}
        />
      ) : (
        <FileInput
          inputRef={sessionFileInputRef}
          accept=".json,application/json"
          id="session-upload"
          onFileSelectAction={handleSessionFileSelect}
          selectedFile={sessionFile}
          placeholder="Click to select a session JSON file..."
          error={sessionError}
          helperText="Upload a previously exported session file to resume reading without re-processing the PDF."
        />
      )}

      <button
        type="submit"
        disabled={
          (mode === "text" && isTextInvalid) ||
          (mode === "pdf" && (!isPdfReady || pdfExtraction.isExtracting)) ||
          (mode === "restore" && !isSessionReady)
        }
        className={styles["input-form__submit-button"]}
      >
        {pdfExtraction.isExtracting
          ? "Extracting text..."
          : mode === "restore"
            ? "Restore session"
            : "Start reading session"}
      </button>

      {mode === "text" && isTextInvalid && (
        <p className={styles["input-form__helper-text"]}>
          Add at least 20 words so comprehension questions are meaningful.
        </p>
      )}
    </form>
  );
}
