import type { IReadingSegment } from "@/types/segments";
import type { IQuizQuestion } from "@/types/questions";
import { SessionFlowRoute } from "@/types/session-flow";
import type { IReadingSession } from "@/types/sessions";

export type StartSessionPayload = {
  text: string;
  wordsPerMinute: number;
};

export type AppendSegmentResultPayload = {
  scorePercent: number;
  userAnswers: number[];
  questions: IQuizQuestion[];
};

export type SessionStateContextValue = {
  session: IReadingSession | null;
  currentSegment: IReadingSegment | null;
  startSession: (payload: StartSessionPayload) => Promise<void>;
  continueToNextSegment: () => SessionFlowRoute | null;
  resetSession: () => void;
  appendSegmentResult: (payload: AppendSegmentResultPayload) => boolean;
  updateWordsPerMinute: (wpm: number) => void;
  updateCurrentSegmentIndex: (index: number) => void;
  updateSegments: (segments: IReadingSegment[]) => void;
  exportSession: () => void;
  restoreSession: (json: IReadingSession) => void;
};
