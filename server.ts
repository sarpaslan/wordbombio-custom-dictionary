import { WordBomb } from "@wordbombio/sdk";
import { loadDictionary } from "./src/dictionary.js";
import { options } from "./src/options.js";
import { PromptIndex } from "./src/prompts.js";
import { languageOf } from "./src/rules.js";

const dictionary = await loadDictionary();
const language = languageOf(dictionary.words);
const prompts = new PromptIndex(dictionary.words);
console.log(`[dictionary] ${dictionary.words.size} words from ${dictionary.source}${dictionary.skipped ? `, ${dictionary.skipped} skipped for length` : ""}`);
console.log(`[dictionary] letters ${language.letters}, regen bar ${language.bar}`);
console.log(`[dictionary] prompts: ${prompts.size("contains")} contains, ${prompts.size("starts")} starts, ${prompts.size("ends")} ends`);

const bot = await WordBomb.connect();

bot.language(language);

bot.prompts(
  (ask) => {
    const fed = prompts.next(ask);
    console.log(`[dictionary] room ${ask.room} asked for ${ask.count} ${ask.options.difficulty} prompts, sent ${fed.length}`);
    return fed;
  },
  { options },
);

bot.stopWith();
bot.on("error", (e) => console.error("[dictionary]", e));
console.log(`[dictionary] ${bot.me.name} is ready to play its own dictionary`);
