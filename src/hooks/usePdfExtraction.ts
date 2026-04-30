"use client";

import { useCallback, useState } from "react";

import { RSVP_DEFAULT_WPM } from "@/constants/rsvp";
import { extractPdfText } from "@/lib/pdf/client-extract";
import { isTextTooShort } from "@/lib/text/validate";

export function usePdfExtraction() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectFile = useCallback((file: File | null) => {
    setPdfFile(file);
    setError(null);
  }, []);

  const extract = useCallback(async (): Promise<{
    text: string;
  } | null> => {
    if (!pdfFile) return null;

    setIsExtracting(true);
    setError(null);

    const result = await extractPdfText(pdfFile);

    if ("error" in result) {
      setError(
        result.error === "Failed to extract text from PDF."
          ? "The PDF doesn't contain enough readable text (at least 20 words)."
          : result.error,
      );
      setIsExtracting(false);
      return null;
    }

    if (isTextTooShort(result.text)) {
      setError(
        "The PDF doesn't contain enough readable text (at least 20 words).",
      );
      setIsExtracting(false);
      return null;
    }

    setIsExtracting(false);
    return { text: result.text.trim() };
  }, [pdfFile]);

  const clear = useCallback(() => {
    setPdfFile(null);
    setError(null);
    setIsExtracting(false);
  }, []);

  return {
    pdfFile,
    isExtracting,
    error,
    selectFile,
    extract,
    clear,
    isReady: pdfFile !== null && !isExtracting,
  };
}
