import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { decodeChallenge, encodeChallenge } from "./codec";
import { defaultChallengeConfig } from "./drills";
import { CHALLENGE_DRILLS, type Challenge } from "./types";

const score = fc.record({
  name: fc.string({ maxLength: 24 }),
  score: fc.integer({ min: 0, max: 10_000 }),
  detail: fc.string({ maxLength: 20 }),
});

const challenge: fc.Arbitrary<Challenge> = fc
  .record(
    {
      drill: fc.constantFrom(...CHALLENGE_DRILLS),
      seed: fc.integer({ min: 0, max: 0xffffffff }),
      checksum: fc.integer({ min: 0, max: 0xffffffff }),
      startAt: fc.integer({ min: 0, max: 4_000_000_000_000 }),
      author: fc.string({ maxLength: 24 }),
      rival: score,
    },
    { requiredKeys: ["drill", "seed", "checksum"] },
  )
  .map((c) => ({ v: 1 as const, config: defaultChallengeConfig(c.drill), ...c }));

describe("challenge codec properties", () => {
  it("codec round-trips any challenge", () => {
    fc.assert(
      fc.property(challenge, (c) => {
        expect(decodeChallenge(encodeChallenge(c))).toEqual({ ok: true, challenge: c });
      }),
    );
  });
});
