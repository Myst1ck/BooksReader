import { DEFAULT_MAX_TOKENS_PER_SEGMENT } from "@/constants/segmenter";
import { tokenizeForRsvp } from "@/lib/rsvp";
import type { IReadingSegment } from "@/types/segments";

type SegmentOptions = {
    maxTokensPerSegment?: number;
};

const splitIntoSentences = (text: string): string[] => {
    return text
        .split(/(?<=[.!?])\s+/)
        .map((sentence) => sentence.trim())
        .filter(Boolean);
};

const splitIntoSegments = (
    sentences: string[],
    maxTokensPerSegment: number,
): IReadingSegment[] => {
    const segments: IReadingSegment[] = [];

    let buffer: string | null = null;

    sentences.forEach((sentence) => {
        const candidate = buffer ? `${buffer} ${sentence}` : sentence;
        const tokens = tokenizeForRsvp(candidate).length;

        if (tokens > maxTokensPerSegment && buffer) {
            const commitedTokens = tokenizeForRsvp(buffer);
            segments.push({
                id: `segment-${segments.length}`,
                text: buffer,
                tokens: commitedTokens,
            });

            buffer = sentence;
        } else {
            buffer = candidate;
        }
    });

    if (buffer && (buffer as string).trim()) {
        const finalTokens = tokenizeForRsvp(buffer);

        segments.push({
            id: `segment-${segments.length}`,
            text: buffer,
            tokens: finalTokens,
        });
    }

    return segments;
};

export const segmentText = (
    text: string,
    options: SegmentOptions = {},
): IReadingSegment[] => {
    const maxTokensPerSegment =
        options.maxTokensPerSegment ?? DEFAULT_MAX_TOKENS_PER_SEGMENT;
    const sentences = splitIntoSentences(text);

    const segments = splitIntoSegments(sentences, maxTokensPerSegment);

    if (segments.length > 0) {
        return segments;
    }

    const fallbackTokens = tokenizeForRsvp(text);
    return [
        {
            id: "segment-0",
            text: text.trim(),
            tokens: fallbackTokens,
        },
    ];
};
