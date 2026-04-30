const MIN_WORD_COUNT = 20;

/**
 * Returns true when the text has fewer than the minimum number of words
 * required to generate meaningful comprehension questions.
 */
export function isTextTooShort(text: string): boolean {
  return text.trim().split(/\s+/).length < MIN_WORD_COUNT;
}
