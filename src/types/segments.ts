import type { IQuizQuestion } from "./questions";

export interface ISegmentResult {
    segmentIndex: number;
    scorePercent: number;
    userAnswers: number[];
    questions: IQuizQuestion[];
    submittedAt: string;
}

export interface IReadingSegment {
    id: string;
    text: string;
    tokens: string[];
}
