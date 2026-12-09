import { describe, expect, it } from "vitest";
import {
  challengeConfigLabel,
  challengeDurationMs,
  challengePrompts,
  defaultChallengeConfig,
  isChallengeDrill,
  parseChallengeConfig,
} from "./drills";
import { CHALLENGE_DRILLS } from "./types";

describe("challenge drills", () => {
  it("challenge drill list holds the 19 timed and typing drills", () => {
    expect(CHALLENGE_DRILLS).toEqual([
      "arithmetic",
      "factoring",
      "division",
      "algebra",
      "estimation",
      "sums",
      "primes",
      "vim-motion",
      "vim-edit",
      "gdb-commands",
      "gdb-output",
      "shell-commands",
      "regex-practice",
      "compile-read",
      "wa-hunt",
      "stl",
      "icpc",
      "typing",
      "text",
    ]);
    for (const id of ["review", "typing-weak", "vim-learn", "daily", "guide", "contests", 3]) {
      expect(isChallengeDrill(id)).toBe(false);
    }
  });

  it.each(CHALLENGE_DRILLS)(
    "every drill yields the same prompts for the same seed: %s",
    (drill) => {
      const config = defaultChallengeConfig(drill);
      const first = challengePrompts(drill, config, 1234, 5);
      expect(first).toHaveLength(5);
      for (const prompt of first) expect(prompt.length).toBeGreaterThan(0);
      // A second profile: a fresh parse of the same JSON, as another browser would do.
      const copy = parseChallengeConfig(drill, JSON.parse(JSON.stringify(config)));
      expect(copy).not.toBeNull();
      expect(challengePrompts(drill, copy ?? config, 1234, 5)).toEqual(first);
    },
  );

  it.each(CHALLENGE_DRILLS)("seeds change the prompts: %s", (drill) => {
    const config = defaultChallengeConfig(drill);
    const base = challengePrompts(drill, config, 0, 5).join("\n");
    const others = [1, 2, 3, 4, 5, 6, 7, 8].map((s) =>
      challengePrompts(drill, config, s, 5).join("\n"),
    );
    expect(others.some((o) => o !== base)).toBe(true);
  });

  it.each(CHALLENGE_DRILLS)("default config round-trips: %s", (drill) => {
    const config = defaultChallengeConfig(drill);
    expect(parseChallengeConfig(drill, JSON.parse(JSON.stringify(config)))).toEqual(config);
    expect(parseChallengeConfig(drill, "garbage")).toBeNull();
    expect(parseChallengeConfig(drill, null)).toBeNull();
    expect(challengeDurationMs(drill, config)).toBeGreaterThan(0);
    expect(challengeConfigLabel(drill, config).length).toBeGreaterThan(0);
  });
});
