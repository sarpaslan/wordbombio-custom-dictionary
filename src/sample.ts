const SEED = 20261207;
const SIZE = 50_000;
const ONSETS = ["", "", "K", "T", "P", "M", "N", "L", "R", "S", "V", "Z", "Q", "KH", "TH", "SH", "TS"];
const VOWELS = ["A", "A", "E", "I", "I", "O", "U", "AI", "AU", "EI"];
const CODAS = ["", "", "", "N", "N", "R", "L", "S", "K", "X", "M"];
const SYLLABLES = [1, 2, 2, 2, 3, 3, 3, 4, 4];
const INNER_CODA = 0.35;
const GLOTTAL = 0.3;
const SHORTEST = 3;

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sampleWords(seed = SEED, size = SIZE): string[] {
  const roll = seeded(seed);
  const pick = <T>(items: readonly T[]): T => items[Math.floor(roll() * items.length)] as T;
  const words = new Set<string>();
  for (let tries = 0; words.size < size && tries < size * 20; tries++) {
    const syllables = pick(SYLLABLES);
    let word = "";
    for (let i = 0; i < syllables; i++) {
      const onset = pick(ONSETS);
      if (i > 0 && onset === "" && roll() < GLOTTAL) word += "'";
      const last = i === syllables - 1;
      word += onset + pick(VOWELS) + (last || roll() < INNER_CODA ? pick(CODAS) : "");
    }
    if (word.length >= SHORTEST) words.add(word);
  }
  return [...words];
}
