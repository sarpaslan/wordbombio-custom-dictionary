import { WordBomb } from "@wordbombio/sdk";
import { loadDictionary } from "./src/dictionary.js";
import { PromptIndex } from "./src/prompts.js";
import { rulesFor } from "./src/rules.js";

const dictionary = await loadDictionary();
const rules = rulesFor(dictionary.words);
const prompts = new PromptIndex(dictionary.words);
console.log(`[dictionary] ${dictionary.words.size} words from ${dictionary.source}${dictionary.skipped ? `, ${dictionary.skipped} skipped for length` : ""}`);
console.log(`[dictionary] letters ${rules.letters}, regen bar ${rules.bar}`);
console.log(`[dictionary] prompts: ${prompts.size("contains")} contains, ${prompts.size("starts")} starts, ${prompts.size("ends")} ends`);

const bot = await WordBomb.connect();

bot.language({ ...rules, check: ({ word }) => dictionary.words.has(word) });

bot.prompts((ask) => {
  const fed = prompts.next(ask.count);
  console.log(`[dictionary] room ${ask.room} asked for ${ask.count}, sent ${fed.length}`);
  return fed;
});

bot.on("error", (e) => console.error("[dictionary]", e));
console.log(`[dictionary] ${bot.me.name} is ready to play its own dictionary`);
