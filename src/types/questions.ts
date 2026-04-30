export interface IQuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctOptionIndex: number;
  explanation?: string;
}

export type ExportFormat = "json" | "csv";
