import { CLASSIFICATION } from "./types";

import {
  COPYRIGHT_RE,
  INDEX_ENTRY_RE,
  INDEX_LETTER_RE,
  TOC_DOT_LEADER_RE,
  TOC_DOT_ONLY_RE,
  TOC_HEADING_RE,
} from "./patterns";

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

/**
 * Mapper pairing each non-normal classification with its check function.
 * Order matters — the first match wins, so more specific checks come first.
 */
const CLASSIFIER_MAP: Array<{
  type: CLASSIFICATION;
  check: (trimmed: string) => boolean;
}> = [
  { type: CLASSIFICATION.TOC, check: isTocLine },
  { type: CLASSIFICATION.INDEX, check: isIndexLine },
  { type: CLASSIFICATION.COPYRIGHT, check: isCopyrightLine },
  { type: CLASSIFICATION.HEADER, check: isRunningHeaderLine },
];

export function classifyLine(line: string): CLASSIFICATION {
  const trimmed = line.trim();
  if (!trimmed) return CLASSIFICATION.NORMAL;

  const match = CLASSIFIER_MAP.find(({ check }) => check(trimmed));
  return match ? match.type : CLASSIFICATION.NORMAL;
}
