import assert from "node:assert/strict";
import test from "node:test";

import {
    getRsvpIntervalMs,
    getTextDirection,
    tokenizeForRsvp,
} from "@/lib/rsvp";

// ── tokenizeForRsvp ────────────────────────────────────────────────────

test("tokenizeForRsvp keeps comma attached to word", () => {
    const tokens = tokenizeForRsvp("Hello, world!");
    assert.deepEqual(tokens, ["Hello,", "world!"]);
});

test("tokenizeForRsvp keeps exclamation attached to word", () => {
    const tokens = tokenizeForRsvp("Wow!");
    assert.deepEqual(tokens, ["Wow!"]);
});

test("tokenizeForRsvp keeps question mark attached to word", () => {
    const tokens = tokenizeForRsvp("What? No!");
    assert.deepEqual(tokens, ["What?", "No!"]);
});

test("tokenizeForRsvp keeps period attached to word (abbreviations)", () => {
    const tokens = tokenizeForRsvp("Mr. Smith");
    assert.deepEqual(tokens, ["Mr.", "Smith"]);
});

test("tokenizeForRsvp preserves quotes inside words", () => {
    const tokens = tokenizeForRsvp('taha"gad');
    assert.deepEqual(tokens, ['taha"gad']);
});

test("tokenizeForRsvp preserves hyphen inside words", () => {
    const tokens = tokenizeForRsvp("well-known part-time");
    assert.deepEqual(tokens, ["well-known", "part-time"]);
});

test("tokenizeForRsvp preserves Hebrew with hyphen", () => {
    const tokens = tokenizeForRsvp("שלום-עולם");
    assert.deepEqual(tokens, ["שלום-עולם"]);
});

test("tokenizeForRsvp preserves Arabic with hyphen", () => {
    const tokens = tokenizeForRsvp("مرحبا-العالم");
    assert.deepEqual(tokens, ["مرحبا-العالم"]);
});

test("tokenizeForRsvp handles opening quotes attached to word", () => {
    const tokens = tokenizeForRsvp('"Hello," she said.');
    assert.deepEqual(tokens, ['"Hello,"', "she", "said."]);
});

test("tokenizeForRsvp handles parentheses around a word", () => {
    const tokens = tokenizeForRsvp("(Hello)");
    assert.deepEqual(tokens, ["(Hello)"]);
});

test("tokenizeForRsvp handles mixed punctuation comprehensively", () => {
    const tokens = tokenizeForRsvp('He said, "Hello." Then left!');
    assert.deepEqual(tokens, ["He", "said,", '"Hello."', "Then", "left!"]);
});

test("tokenizeForRsvp returns empty array for empty string", () => {
    const tokens = tokenizeForRsvp("");
    assert.deepEqual(tokens, []);
});

test("tokenizeForRsvp handles multiple spaces gracefully", () => {
    const tokens = tokenizeForRsvp("word1   word2");
    assert.deepEqual(tokens, ["word1", "word2"]);
});

test("tokenizeForRsvp standalone dash between spaces stays as its own token", () => {
    const tokens = tokenizeForRsvp("word - word");
    assert.deepEqual(tokens, ["word", "-", "word"]);
});

test("tokenizeForRsvp handles em-dash inside word", () => {
    const tokens = tokenizeForRsvp("end—of—sentence");
    assert.deepEqual(tokens, ["end—of—sentence"]);
});

test("tokenizeForRsvp handles en-dash inside word", () => {
    const tokens = tokenizeForRsvp("1970–2000");
    assert.deepEqual(tokens, ["1970–2000"]);
});

test("tokenizeForRsvp handles colon and semicolon attached", () => {
    const tokens = tokenizeForRsvp("note: important; read.");
    assert.deepEqual(tokens, ["note:", "important;", "read."]);
});

test("tokenizeForRsvp handles ellipsis attached", () => {
    const tokens = tokenizeForRsvp("wait… what?");
    assert.deepEqual(tokens, ["wait…", "what?"]);
});

// ── getTextDirection ───────────────────────────────────────────────────

test("getTextDirection returns ltr for English text", () => {
    assert.equal(getTextDirection("Hello, world!"), "ltr");
});

test("getTextDirection returns rtl for Hebrew text", () => {
    assert.equal(getTextDirection("שלום עולם"), "rtl");
});

test("getTextDirection returns rtl for Arabic text", () => {
    assert.equal(getTextDirection("مرحبا العالم"), "rtl");
});

test("getTextDirection returns rtl for mixed text containing Hebrew", () => {
    assert.equal(getTextDirection("Hello שלום"), "rtl");
});

test("getTextDirection returns rtl for mixed text starting with Hebrew", () => {
    assert.equal(getTextDirection("שלום Hello"), "rtl");
});

test("getTextDirection returns ltr for empty string", () => {
    assert.equal(getTextDirection(""), "ltr");
});

test("getTextDirection returns ltr for strings with only numbers", () => {
    assert.equal(getTextDirection("12345"), "ltr");
});

test("getTextDirection returns ltr for strings with only punctuation", () => {
    assert.equal(getTextDirection("!?.,"), "ltr");
});

// ── getRsvpIntervalMs ──────────────────────────────────────────────────

test("getRsvpIntervalMs clamps low values", () => {
    assert.equal(getRsvpIntervalMs(10), Math.round(60000 / 80));
});

test("getRsvpIntervalMs clamps high values", () => {
    assert.equal(getRsvpIntervalMs(2000), Math.round(60000 / 1000));
});

test("getRsvpIntervalMs returns correct interval for normal value", () => {
    assert.equal(getRsvpIntervalMs(300), 200);
});
