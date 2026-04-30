export type TextSource = { kind: "raw_text"; text: string; } |
{ kind: "file"; fileType: "pdf" | "docx" | "txt"; fileName: string; blob: Blob; };
