import { classifyLine } from "./classifiers";
import { findNonLearningRegions } from "./regions";

/**
 * Layer 1: Rule-based content sanitization.
 *
 * Detects and removes "non-learning" content blocks such as
 * table of contents, index pages, copyright notices, and
 * running headers/footers.
 *
 * Uses a two-pass strategy:
 *  1. Try paragraph-level detection (blank-line separated blocks).
 *  2. If that leaves the text mostly intact (paragraphs are too
 *     large → no blank lines in the PDF extraction), fall back to
 *     **line-level** classification with region grouping so that
 *     even a continuous wall of text can be cleaned.
 *
 * All detection is heuristic (zero AI cost).
 */

/**
 * Remove non-learning content from the raw document text.
 *
 * Strategy:
 *  1. **Paragraph-level split** – works well when the PDF extraction
 *     preserves blank lines between paragraphs.
 *  2. **If ≤5 paragraphs exist** (text is a single continuous block),
 *     fall back to **line-level** classification with region detection.
 *
 * @param text - Raw document text (e.g. from a PDF).
 * @returns Cleaned text with non-learning blocks removed.
 */
export function sanitizeContent(text: string): string {
    // ── Attempt 1: paragraph-level ──────────────────────────────────
    const paragraphs = text.split(/\n\s*\n/);

    if (paragraphs.length > 5) {
        // Enough paragraph breaks → use paragraph-level filtering
        const kept: string[] = [];

        for (const para of paragraphs) {
            const trimmed = para.trim();
            if (!trimmed) continue;

            const lines = trimmed.split("\n");
            const classifications = lines.map(classifyLine);
            const skipLines = findNonLearningRegions(classifications);

            // If most lines in this paragraph are marked as non-learning,
            // skip the whole paragraph.  Otherwise keep it (individual
            // line removal would break the flow).
            const skipCount = skipLines.size;
            if (skipCount > 0 && skipCount / lines.length > 0.5) {
                continue;
            }

            kept.push(trimmed);
        }

        return kept.join("\n\n");
    }

    // ── Attempt 2: line-level fallback ──────────────────────────────
    // The text has few or no blank-line paragraph separators.
    // Classify every line and remove non-learning regions.
    const allLines = text.split("\n");
    const classifications = allLines.map(classifyLine);
    const skipLines = findNonLearningRegions(classifications);

    const keptLines: string[] = [];
    for (let i = 0; i < allLines.length; i++) {
        if (!skipLines.has(i)) {
            keptLines.push(allLines[i]);
        }
    }

    return keptLines.join("\n").trim();
}
