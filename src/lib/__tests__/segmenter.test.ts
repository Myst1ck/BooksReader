import assert from "node:assert/strict";
import test from "node:test";

import { segmentText } from "@/lib/segmenter/segmenter";

test("segmentText splits long content into multiple segments", () => {
  const text = Array.from(
    { length: 40 },
    (_, idx) => `Sentence ${idx + 1}.`,
  ).join(" ");
  const segments = segmentText(text, { maxTokensPerSegment: 20 });

  assert.ok(segments.length > 1);
  assert.ok(segments.every((segment) => segment.tokens.length <= 20));
});

test("segmentText returns fallback segment for plain text", () => {
  const segments = segmentText("No punctuation but still valid", {
    maxTokensPerSegment: 100,
  });
  assert.equal(segments.length, 1);
  assert.equal(segments[0].text, "No punctuation but still valid");
});
