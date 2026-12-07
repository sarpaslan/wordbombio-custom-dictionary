import type { FedSyllable, FeedMatch } from "@wordbombio/sdk";

const LENGTHS = [2, 3, 4];
const WINDOWS: Record<FeedMatch, [number, number]> = { contains: [25, 2500], starts: [15, 1200], ends: [15, 1200] };
const MIX: readonly FeedMatch[] = ["contains", "starts", "contains", "ends", "contains"];
const COUNT_MAX = 1_000_000;
const SPACE = /\s/;

type Counts = Map<string, number>;

function add(counts: Counts, part: string): void {
  if (!SPACE.test(part)) counts.set(part, (counts.get(part) ?? 0) + 1);
}

function poolOf(counts: Counts, match: FeedMatch): FedSyllable[] {
  const [min, max] = WINDOWS[match];
  const all = [...counts].map(([syllable, count]) => ({ syllable, match, count: Math.min(count, COUNT_MAX) }));
  const fits = all.filter((prompt) => prompt.count >= min && prompt.count <= max);
  return fits.length ? fits : all;
}

function shuffle<T>(items: T[]): T[] {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = items[i] as T;
    items[i] = items[j] as T;
    items[j] = a;
  }
  return items;
}

export class PromptIndex {
  private readonly pools = new Map<FeedMatch, FedSyllable[]>();
  private readonly bags = new Map<FeedMatch, FedSyllable[]>();
  private turn = 0;

  constructor(words: Iterable<string>) {
    const counts: Record<FeedMatch, Counts> = { contains: new Map(), starts: new Map(), ends: new Map() };
    for (const word of words) {
      const chars = [...word];
      const parts = new Set<string>();
      for (const n of LENGTHS) {
        if (chars.length < n) break;
        add(counts.starts, chars.slice(0, n).join(""));
        add(counts.ends, chars.slice(-n).join(""));
        for (let i = 0; i + n <= chars.length; i++) parts.add(chars.slice(i, i + n).join(""));
      }
      for (const part of parts) add(counts.contains, part);
    }
    for (const match of Object.keys(counts) as FeedMatch[]) this.pools.set(match, poolOf(counts[match], match));
  }

  size(match: FeedMatch): number {
    return this.pools.get(match)?.length ?? 0;
  }

  next(n: number): FedSyllable[] {
    const out: FedSyllable[] = [];
    for (let tries = 0; out.length < n && tries < n * MIX.length; tries++) {
      const prompt = this.draw(MIX[this.turn++ % MIX.length] ?? "contains");
      if (prompt) out.push(prompt);
    }
    return out;
  }

  private draw(match: FeedMatch): FedSyllable | undefined {
    let bag = this.bags.get(match);
    if (!bag?.length) {
      bag = shuffle([...(this.pools.get(match) ?? [])]);
      this.bags.set(match, bag);
    }
    return bag.pop();
  }
}
