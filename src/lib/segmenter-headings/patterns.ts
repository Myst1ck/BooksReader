/**
 * Heading patterns commonly found in books and documents.
 * - Markdown-style headings: # ## ### etc.
 * - Chapter declarations: Chapter 1, CHAPTER 1, Chapitre 1, etc.
 * - Numbered headings: 1. 1) I. Part One, etc.
 * - ALL CAPS lines (often used as headings in plain text)
 */
const HEADING_PATTERNS = [
    /^#{1,6}\s+.+/, // Markdown headings
    /^(?:chapter|section|part|unit|lesson|module|lecture)\s+\d+/i,
    /^(?:chapter|section|part|unit|lesson|module|lecture)\s+(?:one|two|three|four|five|six|seven|eight|nine|ten|[a-z])/i,
    /^(?:the\s+)?[ivxlcdm]+\.?\s+[A-Z]/i, // Roman numerals: "I. Introduction"
    /^\d+\.\s+[A-Z]/, // "1. Title"
    /^\d+\)\s+[A-Z]/, // "1) Title"
    // Hebrew / RTL headings
    /^תוכן\s*עניינים/, // "Table of Contents"
    /^שער\s+\d+/u, // "Gate / Section 1"
    /^פרק\s+\d+/u, // "Chapter 1"
    /^\d+\.\s+[\u0590-\u05FF]/, // "1. Hebrew text"
    /^\d+\s+[\u0590-\u05FF]/, // "1 Hebrew text" – numbered Hebrew line without dot
];

/**
 * Check if a line looks like a heading.
 *
 * @param line - A single line of text.
 * @returns True if the line matches known heading patterns.
 */
export function isHeading(line: string): boolean {
    const trimmed = line.trim();
    if (!trimmed) return false;

    // A short line that's likely a title
    if (trimmed.length > 120) return false;

    return HEADING_PATTERNS.some((pattern) => pattern.test(trimmed));
}
