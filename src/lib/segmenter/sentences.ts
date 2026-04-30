/**
 * Split text into sentences using common sentence-ending punctuation.
 *
 * @param text - The input text to split.
 * @returns An array of sentence strings.
 */
export const splitIntoSentences = (text: string): string[] => {
    return text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter(Boolean);
};
