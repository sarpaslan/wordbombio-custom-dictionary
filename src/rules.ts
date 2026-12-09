import type { LanguageDef, LetterCase } from "@wordbombio/sdk";

export type Rules = Omit<LanguageDef, "check">;

export const LETTER_CASE: LetterCase = "upper";
export const LONGEST = 30;
export const REPLACE: Readonly<Record<string, string>> = { "\u2019": "'" };

const BAR_MAX = 40;
const BAR_SHARE = 1 / 200;
const TILE = /[\p{L}\p{N}]/u;

export function languageOf(words: ReadonlySet<string>): LanguageDef {
  return { ...rulesFor(words), check: ({ word }) => words.has(word) };
}

export function rulesFor(words: ReadonlySet<string>): Rules {
  const wordsWith = new Map<string, number>();
  for (const word of words) for (const c of new Set(word)) wordsWith.set(c, (wordsWith.get(c) ?? 0) + 1);
  const letters = [...wordsWith.keys()].sort();
  const used = (c: string) => wordsWith.get(c) ?? 0;
  const common = letters
    .filter((c) => TILE.test(c) && used(c) >= words.size * BAR_SHARE)
    .sort((a, b) => used(b) - used(a))
    .slice(0, BAR_MAX);
  const map = Object.fromEntries(Object.entries(REPLACE).filter(([, to]) => [...to].every((c) => wordsWith.has(c))));
  return {
    letters: letters.join(""),
    bar: letters.filter((c) => common.includes(c)).join(""),
    case: LETTER_CASE,
    map,
    max: LONGEST,
  };
}
