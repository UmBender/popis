import { describe, expect, it } from "vitest";
import { challengeChecksum, checksumMatches, fnv1a32 } from "./checksum";
import { challengePrompts, defaultChallengeConfig } from "./drills";
import { CHALLENGE_DRILLS } from "./types";

describe("challenge checksum", () => {
  it("fnv1a32 matches reference vectors", () => {
    expect(fnv1a32("")).toBe(2166136261);
    expect(fnv1a32("a")).toBe(3826002220);
    expect(fnv1a32("foobar")).toBe(3214735720);
    expect(fnv1a32("é")).toBe(513665217);
  });

  it.each(CHALLENGE_DRILLS)("checksum is stable for every drill: %s", (drill) => {
    const config = defaultChallengeConfig(drill);
    const sum = challengeChecksum(drill, config, 99);
    expect(sum).toBe(challengeChecksum(drill, config, 99));
    expect(sum).toBe(fnv1a32(challengePrompts(drill, config, 99, 5).join("\n")));
    expect(Number.isInteger(sum) && sum >= 0 && sum <= 0xffffffff).toBe(true);
  });

  it("checksumMatches flags a different checksum", () => {
    const config = defaultChallengeConfig("sums");
    const checksum = challengeChecksum("sums", config, 3);
    const ok = { v: 1 as const, drill: "sums" as const, config, seed: 3, checksum };
    expect(checksumMatches(ok)).toBe(true);
    expect(checksumMatches({ ...ok, checksum: (checksum + 1) >>> 0 })).toBe(false);
  });
});
