# Custom Dictionary

A Word Bomb game mode with no client that plays your own word list. Without an `index.html`, Word Bomb plays the room with its classic circle game (turns, hearts, the timer, every player's screen), and this application brings the dictionary: it tells Word Bomb which letters players can type, feeds prompts built from its list with real word counts, and decides whether every submitted word counts.

There's no client and no game state here, just one small Node process built on `bot.language` and `bot.prompts` from `@wordbombio/sdk`. With no list of your own, it makes up a sample language of 50,000 words, so it runs out of the box.

<img src="docs/classic.webp" width="480" alt="The classic game playing the sample language">

*Word Bomb's classic circle game playing the sample language: the prompt is AUX, after SHARO, LAITEIN and QINOPE.*

## Bring your own word list

Put a `words.txt` in this folder, next to `package.json`: one word per line, UTF-8.

```
apple
ice cream
rock'n'roll
2048
```

- **Any characters.** Letters from any alphabet, digits, spaces and punctuation are all fine. Players can type exactly the characters your words use.
- **Case doesn't matter.** Words are uppercased, like everything players type. Set `LETTER_CASE` to `"keep"` in `src/rules.ts` to tell `a` from `A`.
- **What's skipped.** Blank lines, repeats, and words under 2 or over 30 characters (`LONGEST` in `src/rules.ts`). The terminal says how many were skipped for length.

Restart the process after changing the list. Without `words.txt` it plays the sample language (see The sample language).

## Run it

You need Node 22.12 or newer.

1. Make an application at https://wordbomb.io/bots and turn on **Game mode** in its settings.
2. Copy `.env.example` to `.env` and paste the application's key in:

   ```
   WORDBOMB_KEY=wbb_...
   ```

3. Install and start it:

   ```sh
   npm install
   npm start
   ```

4. In Word Bomb, make a room, pick **App** mode and your application in the room settings, and start the game. The terminal logs the dictionary it loaded, its letters, and every time the room asks for prompts.

## Live reload

```sh
npm run dev
```

Same as `npm start`, but it restarts the process every time you save a file.

## Test it

```sh
npm test
```

The tests ask the feed for prompts and play words through the language like a room does, with `createTestFeed` from `@wordbombio/sdk/testing` and the sample language, so they need no key and connect to nothing. They check that every prompt's count is the real number of words it fits, the mix of kinds, that easy prompts fit more words than hard ones, and that a word counts only when it's in the list, typed in lowercase or with a curly apostrophe too.

## How it plays

1. **Your letters.** `src/rules.ts` turns the list into the rules players type with. `letters` is every character your words use, and players can type only those. `bar`, the regen bar, holds the letters and digits found in at least 1 word in 200, up to 40 of them. `case` uppercases what players type, `map` turns a phone's curly apostrophe into a straight one, and `max` caps a word at 30 characters. Change any of them there, or write your own `letters` string, say to let players type characters no word uses.
2. **Prompts with real counts.** At startup it counts every 2, 3 and 4 character piece of every word: how many words contain it, start with it and end with it. Every prompt it feeds is one of those pieces with its exact count, which players see with the prompt, like `ARO` (in 86 words of the sample) or `TEIN` (starting 33). Contains prompts are pieces found in 25 to 2,500 words and starts and ends prompts in 15 to 1,200 (`WINDOWS` in `src/prompts.ts`), mixed three contains to one starts and one ends. The host's difficulty narrows that to the commoner or rarer third (see Options). A prompt comes back only after the rest of its kind at that difficulty went out once, and pieces with a space are never prompts.
3. **Your checks.** Every word a player submits that uses your letters and solves the prompt comes back to this process, uppercased and with the replacements applied, and it counts when it's in your list. Word Bomb waits 2 seconds for the answer, and a lookup in the list takes microseconds.

Keep the process running while rooms play: Word Bomb asks it about every word, and a word with no answer counts as wrong. Rooms with app prompts give no rewards.

## Options

Hosts pick this in room settings before a match. `src/options.ts` declares it, `server.ts` passes it to `bot.prompts`, and every ask brings the room's value in `ask.options`.

| Option | |
|---|---|
| Difficulty | `normal` (default) feeds every piece in the windows. `easy` feeds only the third of each kind found in the most words, and `hard` the third found in the fewest. With the sample language, easy contains prompts fit 88 words or more and hard ones 43 or fewer. |

## The sample language

`src/sample.ts` makes up a language when there's no `words.txt`. Each word has 1 to 4 syllables: an onset (`K`, `T`, `KH`, `SH`, `Q`, ... or none), a vowel (`A`, `E`, `AI`, `AU`, ...) and, at the end of the word and sometimes inside it, a coda (`N`, `R`, `X`, ...). An apostrophe splits two vowels now and then. Out come words like `KHAMAK`, `QINOPE`, `MITHIX` and `LE'AMNAUX`, played with the letters `'AEHIKLMNOPQRSTUVXZ`.

It's seeded, so the same `SEED` gives the same 50,000 words on every start and every machine, and no word list is checked in. Change `SEED` for another vocabulary, or the onsets, vowels and codas for another sound.

## How the code is laid out

| | |
|---|---|
| `server.ts` | Loads the dictionary, sets the language from it, declares the options and answers every ask with `prompts.next(ask)` |
| `src/dictionary.ts` | Reads `words.txt`, or makes the sample when there's none, and normalizes every word the way players' typing is normalized |
| `src/rules.ts` | The language: letters, regen bar, case, replacements, the longest word, and the check of every word against the list |
| `src/options.ts` | The option hosts pick |
| `src/prompts.ts` | The prompt index: every 2 to 4 character piece with its counts, picked by count window per match kind and by difficulty |
| `src/sample.ts` | The seeded sample language |
| `test/dictionary.test.ts` | The feed and the word check, run like a room runs them, on the sample language |

## Troubleshooting

- **`MODE_OFF` in the terminal.** Game mode is off for the application. Turn it on in its settings and the language and feed start by themselves.
- **Key errors.** `INVALID` about the key means `WORDBOMB_KEY` is missing or doesn't look like a key, and `AUTH_FAILED` means the key is wrong or was reset. Copy it again from https://wordbomb.io/bots into `.env` in this folder.
- **No App mode.** Applications are switched off on the site right now, or the room has no room key (ranked, tournament and event rooms never take apps).
- **The room shows the app's loading screen instead of the classic game.** Word Bomb treats an application it hasn't heard from as one that draws its own game. Start the process: the room switches to the classic game, with your letters, as soon as it connects, or after the match when one is already running.
- **`FORBIDDEN` in the terminal, or "That app can't run games" when picking it.** Game mode is off, the application is deleted or banned, or its owner's account can't run applications. The process tries again every 5 minutes, and at once when the application's settings change.
- **It plays the sample language with your list in place.** The file isn't named `words.txt` or isn't in this folder, next to `package.json`. The terminal names the file it loaded.
- **`INVALID` about `letters` or `bar` at startup.** Your list uses more than 200 different characters, or a value in `src/rules.ts` breaks a rule, and the message says which. Word Bomb takes up to 200 letters and 40 regen bar tiles.
- **A word you know is in the list counts as wrong.** Words are compared after normalizing: uppercased (with the default case) and with curly apostrophes made straight. Check its spelling in `words.txt`, and that the process is still running.
- **The same prompts come back often.** Your list is small, so few pieces fall in the windows, and easy and hard each use a third of them. Widen `WINDOWS` in `src/prompts.ts`. A match kind with nothing in its window uses all its pieces.
- **`ALREADY_RUNNING`.** Another process is running with the same key. This one takes over by itself within a minute of the other stopping. Run one process per application.
