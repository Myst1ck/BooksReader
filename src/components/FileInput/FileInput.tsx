"use client";

import { useRef } from "react";

import styles from "../UserInputForm/UserInputForm.module.scss";

type FileInputProps = {
  accept: string;
  id: string;
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
  placeholder: string;
  error?: string | null;
  helperText?: string;
};

export function FileInput({
  accept,
  id,
  onFileSelect,
  selectedFile,
  placeholder,
  error,
  helperText,
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={styles["input-form__pdf-area"]}>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={(event) => onFileSelect(event.target.files?.[0] ?? null)}
        className={styles["input-form__file-input"]}
        id={id}
      />
      <label htmlFor={id} className={styles["input-form__file-label"]}>
        {selectedFile ? (
          <span className={styles["input-form__file-name"]}>
            {selectedFile.name}
          </span>
        ) : (
          <span className={styles["input-form__file-placeholder"]}>
            {placeholder}
          </span>
        )}
      </label>
      {error && <p className={styles["input-form__error-text"]}>{error}</p>}
      {helperText && (
        <p className={styles["input-form__helper-text"]}>{helperText}</p>
      )}
    </div>
  );
}
