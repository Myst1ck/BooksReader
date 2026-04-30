import type { IQuizQuestion } from "./questions";

export enum SessionFlowRoute {
  Setup = "/session/setup",
  SegmentsEditor = "/session/segments-editor",
  Reading = "/session/reading",
  Quiz = "/session/quiz",
  SegmentResult = "/session/segment-result",
  Finished = "/session/finished",
}

export type QuestionsApiSuccessResponse = {
  questions: IQuizQuestion[];
};

export type QuestionsApiErrorResponse = {
  error?: string;
};
