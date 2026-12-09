import assert from "node:assert/strict";
import { test } from "node:test";
import type { FeedMatch } from "@wordbombio/sdk";
import { createTestFeed } from "@wordbombio/sdk/testing";
import { normalize } from "../src/dictionary.js";
import { PromptIndex } from "../src/prompts.js";
import { languageOf } from "../src/rules.js";
import { sampleWords } from "../src/sample.js";

const words = new Set(sampleWords().map(normalize));
const prompts = new PromptIndex(words);
const room = createTestFeed((ask) => prompts.next(ask.count), { language: languageOf(words) });

function solving(syllable: string, match?: FeedMatch): number {
  return [...words].filter((word) => (match === "starts" ? word.startsWith(syllable) : match === "ends" ? word.endsWith(syllable) : word.includes(syllable))).length;
}

test("feeds pieces of the list with their real counts, three contains to one starts and one ends", async () => {
  const fed = await room.ask(25);
  assert.equal(fed.length, 25);
  const kinds = fed.map((prompt) => ("syllable" in prompt ? (prompt.match ?? "contains") : "question"));
  assert.deepEqual(["contains", "starts", "ends"].map((kind) => kinds.filter((k) => k === kind).length), [15, 5, 5]);
  for (const prompt of fed) {
    assert.ok("syllable" in prompt);
    assert.equal(prompt.count, solving(prompt.syllable, prompt.match));
  }
});

test("a word counts only when it's in the list, typed in lowercase or with a curly apostrophe too", async () => {
  assert.ok(words.has("LE'AMNAUX"));
  assert.equal(await room.check("LE'AMNAUX", "AMN"), true);
  assert.equal(await room.check("le’amnaux", "AMN"), true);
  assert.ok(!words.has("ZAMNAZ"));
  assert.equal(await room.check("ZAMNAZ", "AMN"), false);
  assert.equal(await room.check("BAMNAB", "AMN"), false);
});
