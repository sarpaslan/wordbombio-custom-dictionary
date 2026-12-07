import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { LETTER_CASE, LONGEST, REPLACE } from "./rules.js";
import { sampleWords } from "./sample.js";

const WORDS_FILE = fileURLToPath(new URL("../words.txt", import.meta.url));
const SHORTEST = 2;

export interface Dictionary {
  words: ReadonlySet<string>;
  source: string;
  skipped: number;
}

export function normalize(text: string): string {
  const nfc = text.trim().normalize("NFC");
  const cased = LETTER_CASE === "upper" ? nfc.toUpperCase() : nfc;
  return [...cased].map((c) => REPLACE[c] ?? c).join("");
}

export async function loadDictionary(): Promise<Dictionary> {
  const text = await readFile(WORDS_FILE, "utf8").catch((e: unknown) => {
    if (e instanceof Error && "code" in e && e.code === "ENOENT") return null;
    throw e;
  });
  const lines = text === null ? sampleWords() : text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const words = new Set<string>();
  let skipped = 0;
  for (const line of lines) {
    const word = normalize(line);
    if (!word) continue;
    const length = [...word].length;
    if (length < SHORTEST || length > LONGEST) skipped++;
    else words.add(word);
  }
  return { words, source: text === null ? "the sample language" : WORDS_FILE, skipped };
}
