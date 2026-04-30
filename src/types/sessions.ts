import { IReadingSegment, ISegmentResult } from "./segments";

export interface IReadingSession {
    id: string;
    wordsPerMinute: number;
    segments: IReadingSegment[];
    currentSegmentIndex: number;
    results: ISegmentResult[];
    createdAt: string;
    updatedAt: string;
}

export interface ISessionStore {
    saveSession: (session: IReadingSession) => Promise<void>;
    getSession: (sessionId: string) => Promise<IReadingSession | null>;
}
