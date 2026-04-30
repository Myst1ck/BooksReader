/** RTL Unicode ranges: Hebrew, Arabic, Syriac, and related scripts */
const RTL_CHARS_RE =
  /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/g;

/** LTR Unicode ranges: Latin, Cyrillic, Greek, and related scripts */
const LTR_CHARS_RE =
  /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0370-\u03FF\u0400-\u04FF]/g;

/**
 * Detect the text direction of a string based on its first strong
 * directional character.
 *
 * @param text - The text to analyze.
 * @returns "rtl" if the first strong character is right-to-left,
 *          "ltr" otherwise.
 */
export const getTextDirection = (text: string): "ltr" | "rtl" => {
  const firstStrong = text.match(RTL_CHARS_RE);
  return firstStrong ? "rtl" : "ltr";
};

/**
 * Determine the predominant text direction of a string by counting
 * RTL characters vs. total directional characters.
 *
 * This is better than checking only the first strong character because
 * it handles mixed-script text correctly — if the majority of letter-like
 * characters are RTL, the entire text is treated as RTL.
 *
 * @param text - The text to analyze.
 * @returns "rtl" if more than half of the directional characters are RTL,
 *          "ltr" otherwise.
 */
export const getTextDirectionDominant = (text: string): "ltr" | "rtl" => {
  if (!text) return "ltr";

  // Short-circuit: if the first strong character is not RTL, there are
  // no RTL characters at all → the text is definitely LTR-dominant.
  if (getTextDirection(text) === "ltr") return "ltr";

  // Count RTL characters (Hebrew, Arabic, etc.)
  const rtlChars = text.match(RTL_CHARS_RE);
  // Count LTR letters (Latin, Cyrillic, Greek, etc.)
  const ltrChars = text.match(LTR_CHARS_RE);

  const rtlCount = rtlChars ? rtlChars.length : 0;
  const ltrCount = ltrChars ? ltrChars.length : 0;

  // If there are more RTL characters than LTR, treat as RTL
  return rtlCount > ltrCount ? "rtl" : "ltr";
};
