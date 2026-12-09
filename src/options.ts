import type { OptionValues } from "@wordbombio/sdk";

export const options = {
  difficulty: {
    type: "choice",
    label: "Difficulty",
    choices: [
      { value: "easy", label: "Easy" },
      { value: "normal", label: "Normal" },
      { value: "hard", label: "Hard" },
    ],
    default: "normal",
  },
} as const;

export type Difficulty = OptionValues<typeof options>["difficulty"];
