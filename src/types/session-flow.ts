import type { IQuizQuestion } from "./questions";

export enum SessionFlowRoute {
  Reading = "reading",
  Finished = "finished",
}

export type QuestionsApiSuccessResponse = {
  questions: IQuizQuestion[];
};

export type QuestionsApiErrorResponse = {
  error?: string;
};
