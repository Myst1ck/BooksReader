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

// ─── Regex patterns ───────────────────────────────────────────────────

/** A line with a dot-leader ending in a page number (e.g. "Chapter 1..............3") */
const TOC_DOT_LEADER_RE = /\.{3,}\s*\d+\s*$/;

/** A line that is almost entirely dots (ToC filler / separator) */
const TOC_DOT_ONLY_RE = /^[\s\.]{10,}$/;

/** Table-of-contents heading (English and Hebrew) */
const TOC_HEADING_RE = /תוכן\s*עניינים|table\s+of\s+contents|contents/i;

/** Index entry with comma-separated page numbers:  "abstraction, 42, 45–47" */
const INDEX_ENTRY_RE =
    /^[a-z\u0590-\u05FF].*,\s*\d+(-\d+)?(,\s*\d+(-\d+)?)*\s*$/i;

/** A bare alphabetical letter used as index section heading:  "A"  or  "א" */
const INDEX_LETTER_RE = /^[A-Zא-ת]\s*$/;

/** Copyright / legal boilerplate */
const COPYRIGHT_RE = [
    /all\s+rights\s+reserved/i,
    /all\s+copyrights\s+reserved/i,
    /no\s+part\s+of\s+this\s+(publication|book|work|volume)/i,
    /printed\s+(in|and)\s+(the\s+)?(united\s+states|u\.?s\.?a|england|china)/i,
    /(copyright|©)\s*\d{4}/i,
    /isbn\s+[\d-]+/i,
    /library\s+of\s+congress\s+catalog/i,
    /this\s+(book|publication|work)\s+(may\s+not\s+be\s+reproduced|is\s+sold\s+subject)/i,
];

// ─── Line-level classifiers ───────────────────────────────────────────

function isTocLine(trimmed: string): boolean {
    if (!trimmed) return false;
    return (
        TOC_DOT_LEADER_RE.test(trimmed) ||
        TOC_DOT_ONLY_RE.test(trimmed) ||
        TOC_HEADING_RE.test(trimmed)
    );
}

function isIndexLine(trimmed: string): boolean {
    if (!trimmed) return false;
    return INDEX_ENTRY_RE.test(trimmed) || INDEX_LETTER_RE.test(trimmed);
}

function isCopyrightLine(trimmed: string): boolean {
    return COPYRIGHT_RE.some((re) => re.test(trimmed));
}

function isRunningHeaderLine(trimmed: string): boolean {
    // A running header is short, has no sentence-ending punctuation,
    // and isn't a markdown heading.
    if (trimmed.length < 3 || trimmed.length > 80) return false;
    if (/^#{1,6}\s/.test(trimmed)) return false;
    // If it has sentence-ending punctuation it's probably real prose
    if (/[.!?]$/.test(trimmed)) return false;
    // Standalone page number
    if (/^\d+$/.test(trimmed)) return true;

    return false;
}

// ─── Line-level classification type ───────────────────────────────────

const CLASSIFICATION = {
    NORMAL: 0,
    TOC: 1,
    INDEX: 2,
    COPYRIGHT: 3,
    HEADER: 4,
} as const;

type Classification = (typeof CLASSIFICATION)[keyof typeof CLASSIFICATION];

function classifyLine(line: string): Classification {
    const trimmed = line.trim();
    if (!trimmed) return CLASSIFICATION.NORMAL;

    if (isTocLine(trimmed)) return CLASSIFICATION.TOC;
    if (isIndexLine(trimmed)) return CLASSIFICATION.INDEX;
    if (isCopyrightLine(trimmed)) return CLASSIFICATION.COPYRIGHT;
    if (isRunningHeaderLine(trimmed)) return CLASSIFICATION.HEADER;

    return CLASSIFICATION.NORMAL;
}

// ─── Region detection ─────────────────────────────────────────────────

/**
 * Minimum number of consecutive non-learning lines required to treat
 * a region as non-learning content.  This prevents flagging isolated
 * stray lines that happen to match a pattern.
 */
const MIN_REGION_LINES = 3;

/**
 * Scan the line classifications and return a set of line indices
 * that belong to a "non-learning region" (3+ consecutive lines of
 * the same non-learning type).
 */
function findNonLearningRegions(
    classifications: Classification[],
): Set<number> {
    const skipLines = new Set<number>();

    let runStart: number | null = null;
    let runType: Classification = CLASSIFICATION.NORMAL;

    for (let i = 0; i < classifications.length; i++) {
        const cls = classifications[i];

        if (cls !== CLASSIFICATION.NORMAL) {
            if (runStart === null) {
                // Start a new run
                runStart = i;
                runType = cls;
            } else if (cls !== runType) {
                // Type changed – flush previous run
                if (i - runStart >= MIN_REGION_LINES) {
                    for (let j = runStart; j < i; j++) {
                        skipLines.add(j);
                    }
                }
                runStart = i;
                runType = cls;
            }
            // else: same type, run continues
        } else {
            // Normal line – flush any active run
            if (runStart !== null) {
                if (i - runStart >= MIN_REGION_LINES) {
                    for (let j = runStart; j < i; j++) {
                        skipLines.add(j);
                    }
                }
                runStart = null;
                runType = CLASSIFICATION.NORMAL;
            }
        }
    }

    // Flush trailing run
    if (runStart !== null) {
        if (classifications.length - runStart >= MIN_REGION_LINES) {
            for (let j = runStart; j < classifications.length; j++) {
                skipLines.add(j);
            }
        }
    }

    return skipLines;
}

// ─── Main public API ──────────────────────────────────────────────────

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
