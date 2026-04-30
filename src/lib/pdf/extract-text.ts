"use server";

import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { TextItem } from "pdfjs-dist/types/src/display/api";

// This line fixes the "Cannot find module" error by linking the worker internally
import "pdfjs-dist/legacy/build/pdf.worker.mjs";

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
    const data = new Uint8Array(buffer);
    const loadingTask = pdfjs.getDocument({
        data,
        useSystemFonts: true,
        disableFontFace: true,
    });

    const pdf = await loadingTask.promise;

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();

        const pageText = (textContent.items as TextItem[])
            .map((item) => item.str)
            .join(" ");

        fullText += pageText + "\n";
    }

    return fullText;
}
