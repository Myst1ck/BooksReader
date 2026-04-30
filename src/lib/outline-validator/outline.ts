import { isHeading } from "@/lib/segmenter-headings/patterns";
import type { IOutlineSection } from "./types";

/**
 * Extract the document outline: for each section that starts with a
 * heading, record the heading text and the first non-empty line of
 * content (truncated to 80 chars).
 *
 * Content before the first heading (preamble) is **not** included in
 * the outline — it is always kept during filtering.
 */
export function extractOutline(text: string): IOutlineSection[] {
    const lines = text.split("\n");
    const sections: IOutlineSection[] = [];
    let headingBuffer: string | null = null;
    let contentStart: string | null = null;

    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;

        if (isHeading(line)) {
            // Save the previous section
            if (headingBuffer !== null) {
                sections.push({
                    index: sections.length,
                    heading: headingBuffer,
                    contentStart: (contentStart ?? "").slice(0, 80),
                });
            }
            headingBuffer = trimmed;
            contentStart = null;
        } else if (headingBuffer !== null && contentStart === null) {
            contentStart = trimmed.slice(0, 80);
        }
    }

    // Save the last section
    if (headingBuffer !== null) {
        sections.push({
            index: sections.length,
            heading: headingBuffer,
            contentStart: (contentStart ?? "").slice(0, 80),
        });
    }

    return sections;
}
