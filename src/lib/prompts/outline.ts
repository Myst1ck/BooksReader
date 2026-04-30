export interface IOutlineSection {
    index: number;
    heading: string;
    contentStart: string;
}

export interface IOutlineValidationResponse {
    keepIndices: number[];
}

export const buildOutlineValidationPrompt = (sections: IOutlineSection[]): string => {
    return [
        "You are a document analyst. Below is the outline of a book or document.",
        "Each entry has a section index, a heading, and the beginning of its content.",
        "",
        "Your task: for each section, determine if it contains \"learning content\" that a student should read, study, and understand, OR if it is \"non-learning content\" that should be skipped.",
        "",
        "Examples of non-learning content to skip:",
        "- Table of contents / contents page",
        "- Index (alphabetical list of terms with page numbers)",
        "- Copyright page / legal notices",
        "- Blank pages / divider pages with only a chapter number",
        "- Foreword, preface, or introduction written by someone other than the author (praise for the book)",
        "- Dedication page",
        "- Acknowledgments",
        "- About the author (unless it contains substantive material)",
        "- References / bibliography (just a list of citations)",
        "- Appendices that are just reference tables or code listings",
        "- List of figures / list of tables",
        "",
        "Examples of learning content to keep:",
        "- Chapter body text that teaches concepts, explains ideas, or presents arguments",
        "- Section content that advances the reader's understanding of the subject",
        "- Exercise sections (if they contain actual problems to solve)",
        "- Summaries at the end of chapters (if they recap key learning points)",
        "",
        "Rules:",
        "- Return ONLY valid JSON — no extra text, no markdown fences.",
        "- The JSON must match this shape exactly:",
        `  { "keepIndices": [0, 2, 3, 5] }`,
        "- keepIndices must be an array of section indices that ARE learning content.",
        "- Do NOT include sections that are clearly non-learning content.",
        "- When in doubt, err on the side of keeping the section (the student can always skip it manually).",
        "",
        "Outline:",
        JSON.stringify(sections, null, 2),
    ].join("\n");
};
