import { RSVP_MAX_WPM, RSVP_MIN_WPM } from "@/constants/rsvp";

/**
 * Word letters (letters and digits) for supported scripts:
 *   - Latin: A-Z, a-z
 *   - Hebrew: U+0590–U+05FF
 *   - Arabic: U+0600–U+06FF
 *   - Common digits: 0–9
 */
const WORD_LETTERS = "A-Za-z\u0590-\u05FF\u0600-\u06FF0-9";

/**
 * Characters that can appear INSIDE a word (between word letters):
 *   - hyphen-minus (U+002D)      -
 *   - en dash (U+2013)           –
 *   - em dash (U+2014)           —
 *   - apostrophe (U+0027)        '
 *   - Hebrew geresh (U+05F3)     ׳
 *   - double quote (U+0022)      "
 */
const WORD_INTERNAL_CHARS = "\u002D\u2013\u2014\u0027\u05F3\u0022";

/**
 * Characters that can appear at the END of a word (trailing punctuation):
 *   - period (U+002E)            .
 *   - comma (U+002C)             ,
 *   - exclamation mark (U+0021)  !
 *   - question mark (U+003F)     ?
 *   - colon (U+003A)             :
 *   - semicolon (U+003B)         ;
 *   - double quote (U+0022)      "
 *   - closing parenthesis )      (U+0029)
 *   - closing bracket ]          (U+005D)
 *   - closing brace }            (U+007D)
 *   - ellipsis char (U+2026)     …
 */
const WORD_TRAILING_CHARS =
    "\u002E\u002C\u0021\u003F\u003A\u003B\u0022\u0029\u005D\u007D\u2026";

/**
 * Characters that can appear at the START of a word (opening punctuation):
 *   - double quote (U+0022)      "
 *   - opening parenthesis (      (U+0028)
 *   - opening bracket [          (U+005B)
 *   - opening brace {            (U+007B)
 *   - open angle quote (U+00AB)  «
 *   - open angle quote (U+2039)  ‹
 *   - Hebrew opening (U+05F4)    ״
 */
const WORD_LEADING_CHARS = "\u0022\u0028\u005B\u007B\u00AB\u2039\u05F4";

/**
 * Build a regex-safe character class from a string of literal characters.
 * Characters that have special meaning in character classes ( \ ] ^ - )
 * are escaped so they can be safely embedded in a regex pattern.
 */
const escapeClass = (chars: string): string =>
    chars.replace(/[\\\]^-]/g, "\\$&");

/**
 * The full regex for tokenization.
 *
 * Strategy — match a "word" as:
 *   (optional leading punctuation)
 *   word-letters (with optional internal connectors + more letters)*
 *   (optional trailing punctuation)
 *
 * Fallback: any single non-whitespace character (standalone punctuation etc.)
 *
 * Examples:
 *   "Hello, world!"     → ["Hello,", "world!"]
 *   "Mr. Smith"         → ["Mr.", "Smith"]
 *   "taha"gad"          → ['taha"gad']
 *   "well-known"        → ["well-known"]
 *   '"Hello," she said' → ['"Hello,"', "she", "said"]
 *   "What? No!"         → ["What?", "No!"]
 *   "שלום-עולם"         → ["שלום-עולם"]
 *   "(Hello)"           → ["(Hello)"]
 */
const TOKEN_REGEX = new RegExp(
    `[${escapeClass(WORD_LEADING_CHARS)}]*` +
        `[${WORD_LETTERS}]+` +
        `(?:[${escapeClass(WORD_INTERNAL_CHARS)}][${WORD_LETTERS}]+)*` +
        `[${escapeClass(WORD_TRAILING_CHARS)}]*` +
        `|\\S`,
    "gu",
);

/**
 * Tokenize text for RSVP (Rapid Serial Visual Presentation) reading.
 *
 * Each token represents a full "word" as a human would read it, keeping
 * punctuation such as periods, commas, quotes, and hyphens attached to
 * the word rather than isolated.
 *
 * @param text - The input text to tokenize.
 * @returns An array of token strings.
 */
export const tokenizeForRsvp = (text: string): string[] => {
    return text.match(TOKEN_REGEX) ?? [];
};

/**
 * Detect the text direction of a string based on its first strong
 * directional character.
 *
 * @param text - The text to analyze.
 * @returns "rtl" if the first strong character is right-to-left,
 *          "ltr" otherwise.
 */
export const getTextDirection = (text: string): "ltr" | "rtl" => {
    const firstStrong = text.match(
        /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/,
    );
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

    // Matches any RTL character (Hebrew, Arabic, etc.)
    const rtlChars = text.match(
        /[\u0590-\u05FF\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/g,
    );
    // Matches any LTR letter (Latin, Cyrillic, Greek, etc.)
    const ltrChars = text.match(
        /[A-Za-z\u00C0-\u024F\u1E00-\u1EFF\u0370-\u03FF\u0400-\u04FF]/g,
    );

    const rtlCount = rtlChars ? rtlChars.length : 0;
    const ltrCount = ltrChars ? ltrChars.length : 0;

    // If there are more RTL characters than LTR, treat as RTL
    if (rtlCount > ltrCount) return "rtl";
    return "ltr";
};

export const getRsvpIntervalMs = (wordsPerMinute: number): number => {
    const boundedWpm = Math.min(
        RSVP_MAX_WPM,
        Math.max(RSVP_MIN_WPM, wordsPerMinute),
    );
    return Math.round(60000 / boundedWpm);
};
