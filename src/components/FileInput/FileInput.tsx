"use client";

import { useRef } from "react";

import styles from "./FileInput.module.scss";

type FileInputProps = {
  accept: string;
  id: string;
  onFileSelectAction: (file: File | null) => void;
  selectedFile: File | null;
  placeholder: string;
  error?: string | null;
  helperText?: string;
};

export function FileInput({
  accept,
  id,
  onFileSelectAction,
  selectedFile,
  placeholder,
  error,
  helperText,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles["file-input__pdf-area"]}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(event) =>
          onFileSelectAction(event.target.files?.[0] ?? null)
        }
        className={styles["file-input__file-input"]}
        id={id}
      />
      <label htmlFor={id} className={styles["file-input__file-label"]}>
        {selectedFile ? (
          <span className={styles["file-input__file-name"]}>
            {selectedFile.name}
          </span>
        ) : (
          <span className={styles["file-input__file-placeholder"]}>
            {placeholder}
          </span>
        )}
      </label>
      {error && <p className={styles["file-input__error-text"]}>{error}</p>}
      {helperText && (
        <p className={styles["file-input__helper-text"]}>{helperText}</p>
      )}
    </div>
  );
}
