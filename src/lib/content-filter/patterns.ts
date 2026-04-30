/** A line with a dot-leader ending in a page number (e.g. "Chapter 1..............3") */
export const TOC_DOT_LEADER_RE = /\.{3,}\s*\d+\s*$/;

/** A line that is almost entirely dots (ToC filler / separator) */
export const TOC_DOT_ONLY_RE = /^[\s\.]{10,}$/;

/** Table-of-contents heading (English and Hebrew) */
export const TOC_HEADING_RE = /תוכן\s*עניינים|table\s+of\s+contents|contents/i;

/** Index entry with comma-separated page numbers:  "abstraction, 42, 45–47" */
export const INDEX_ENTRY_RE =
  /^[a-z\u0590-\u05FF].*,\s*\d+(-\d+)?(,\s*\d+(-\d+)?)*\s*$/i;

/** A bare alphabetical letter used as index section heading:  "A"  or  "א" */
export const INDEX_LETTER_RE = /^[A-Zא-ת]\s*$/;

/** Copyright / legal boilerplate */
export const COPYRIGHT_RE = [
  /all\s+rights\s+reserved/i,
  /all\s+copyrights\s+reserved/i,
  /no\s+part\s+of\s+this\s+(publication|book|work|volume)/i,
  /printed\s+(in|and)\s+(the\s+)?(united\s+states|u\.?s\.?a|england|china)/i,
  /(copyright|©)\s*\d{4}/i,
  /(?<![\w)])©(?:\s|$)/i,
  /isbn\s+[\d-]+/i,
  /library\s+of\s+congress\s+catalog/i,
  /this\s+(book|publication|work)\s+(may\s+not\s+be\s+reproduced|is\s+sold\s+subject)/i,
];
