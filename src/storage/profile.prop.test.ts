import fc from "fast-check";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { sessionEvents } from "../stats/derive";
import { DAY_MS, dayOf } from "../stats/summary";
import type { SessionRecord } from "./history";
import {
  type DeflateCodec,
  decodeProfile,
  encodeProfile,
  KEPT_KEYS,
  type Profile,
  PROFILE_KEYS,
  profileUrl,
  sessionConfigId,
  slimProfile,
  streamCodec,
} from "./profile";

const NOW = Date.UTC(2026, 10, 27, 12);

const zlibCodec: DeflateCodec = {
  deflate: (bytes) => Promise.resolve(new Uint8Array(deflateRawSync(bytes))),
  inflate: (bytes) => Promise.resolve(new Uint8Array(inflateRawSync(bytes))),
};

const text = (maxLength: number) => fc.string({ maxLength, unit: "grapheme" });

const attemptArb = fc.record({
  problem: fc.record({
    skill: fc.constantFrom("arithmetic.add", "arithmetic.mul", "sums.loop"),
    prompt: text(20),
    answer: text(6),
    seed: fc.nat(),
    params: fc.constant({ level: 1 }),
  }),
  outcome: fc.constantFrom("correct" as const, "skipped" as const, "timeout" as const),
  timeMs: fc.nat(60_000),
  corrections: fc.nat(3),
});

const sessionArb = fc.record({
  version: fc.constant(1 as const),
  mode: fc.constantFrom("arithmetic" as const, "sums" as const),
  finishedAt: fc.integer({ min: NOW - 90 * DAY_MS, max: NOW }),
  durationMs: fc.constantFrom(60_000, 120_000),
  seed: fc.nat(),
  params: fc.constantFrom({ level: 1 }, { level: 2 }),
  log: fc.array(attemptArb, { maxLength: 6 }),
}) as fc.Arbitrary<SessionRecord>;

const roundArb = fc.record({
  version: fc.constant(1),
  seed: fc.nat(),
  finishedAt: fc.integer({ min: NOW - 90 * DAY_MS, max: NOW }),
  note: text(30),
});

const rowArb = fc.record({
  day: fc.integer({ min: 0, max: 120 }).map((d) => dayOf(NOW - d * DAY_MS)),
  kc: text(12),
  n: fc.nat(50),
});

const keptArb = fc.record({
  "popis.settings.v1": fc.record({ mode: fc.constant("arithmetic"), durationS: fc.constant(60) }),
  "popis.goals.v1": fc.dictionary(text(8), fc.record({ target: fc.nat(100) }), { maxKeys: 3 }),
  "popis.typing-pace": fc.record({
    version: fc.constant(1),
    enabled: fc.boolean(),
    goal: fc.constantFrom(0.6, 0.8),
    targets: fc.dictionary(text(10), fc.integer({ min: 10, max: 150 }), { maxKeys: 4 }),
  }),
  "popis.adaptive.v1": fc.record({ targetAccuracy: fc.constantFrom(0.75, 0.85) }),
});

/** Sessions with distinct `finishedAt`, so each kept one maps back to its input. */
const dataArb = fc.record({
  kept: keptArb,
  sessions: fc.uniqueArray(sessionArb, { selector: (s) => s.finishedAt, maxLength: 20 }),
  cards: fc.array(fc.record({ id: text(20) }), { maxLength: 8 }),
  daily: fc.array(rowArb, { maxLength: 15 }),
  typing: fc.array(roundArb, { maxLength: 10 }),
  text: fc.array(roundArb, { maxLength: 10 }),
});

function toProfile(d: {
  kept: Record<string, unknown>;
  sessions: SessionRecord[];
  cards: unknown[];
  daily: unknown[];
  typing: unknown[];
  text: unknown[];
}): Profile {
  return {
    app: "popis",
    kind: "profile",
    version: 1,
    takenAt: NOW,
    data: {
      ...d.kept,
      "popis.history.v1": d.sessions,
      "popis.review-cards.v1": d.cards,
      "popis.daily.v1": d.daily,
      "popis.typing": d.typing,
      "popis.text-typing": d.text,
    },
  };
}

const budgetArb = fc.integer({ min: 300, max: 6000 });

const correct = (s: SessionRecord): number => s.log.filter((a) => a.outcome === "correct").length;

/** The latest session of each configuration: largest `finishedAt`, later index on ties. */
function latestByConfig(sessions: readonly SessionRecord[]): Map<string, SessionRecord> {
  const latest = new Map<string, SessionRecord>();
  for (const s of sessions) {
    const id = sessionConfigId(s);
    const seen = latest.get(id);
    if (seen === undefined || s.finishedAt >= seen.finishedAt) latest.set(id, s);
  }
  return latest;
}

describe("profile properties", () => {
  it("decoding an encoded profile returns the same profile", async () => {
    const valueArb = fc.oneof(fc.jsonValue({ maxDepth: 3 }), text(40));
    await fc.assert(
      fc.asyncProperty(
        fc.nat(),
        fc.dictionary(fc.constantFrom(...PROFILE_KEYS), valueArb, { maxKeys: 6 }),
        async (takenAt, raw) => {
          const data = JSON.parse(JSON.stringify(raw)) as Record<string, unknown>;
          const profile: Profile = { app: "popis", kind: "profile", version: 1, takenAt, data };

          const encoded = await encodeProfile(profile, streamCodec);

          expect(encoded).toMatch(/^v1\.[A-Za-z0-9_-]+$/);
          expect(await decodeProfile(encoded, streamCodec)).toEqual(profile);
          expect(await decodeProfile(encoded, zlibCodec)).toEqual(profile);
        },
      ),
    );
  });

  it("slimmed profile URL never exceeds the budget", async () => {
    await fc.assert(
      fc.asyncProperty(dataArb, budgetArb, async (d, budget) => {
        const result = await slimProfile(toProfile(d), zlibCodec, budget);

        if (result.ok) {
          expect(result.url.length).toBeLessThanOrEqual(budget);
          expect(result.url).toBe(profileUrl(await encodeProfile(result.profile, zlibCodec)));
        } else {
          expect(result.budget).toBe(budget);
          expect(result.length).toBeGreaterThan(budget);
        }
      }),
    );
  });

  it("slimming keeps settings, goals, pace and Elo untouched", async () => {
    await fc.assert(
      fc.asyncProperty(dataArb, budgetArb, async (d, budget) => {
        const input = toProfile(d);

        const result = await slimProfile(input, zlibCodec, budget);

        if (!result.ok) return;
        expect(result.profile.takenAt).toBe(NOW);
        for (const key of KEPT_KEYS) {
          expect(result.profile.data[key], key).toEqual(input.data[key]);
        }
        const kept = result.profile.data["popis.history.v1"] as SessionRecord[];
        for (const s of kept) {
          const original = d.sessions.find((o) => o.finishedAt === s.finishedAt);
          expect(original).toBeDefined();
          expect(sessionEvents(s)).toEqual(sessionEvents(original as SessionRecord));
        }
      }),
    );
  });

  it("slimming keeps the latest session of every configuration", async () => {
    await fc.assert(
      fc.asyncProperty(dataArb, budgetArb, async (d, budget) => {
        const result = await slimProfile(toProfile(d), zlibCodec, budget);

        if (!result.ok) return;
        const kept = result.profile.data["popis.history.v1"] as SessionRecord[];
        const keptAt = new Set(kept.map((s) => s.finishedAt));
        for (const latest of latestByConfig(d.sessions).values()) {
          expect(keptAt.has(latest.finishedAt), sessionConfigId(latest)).toBe(true);
        }
      }),
    );
  });

  it("the best score per configuration in the slimmed profile equals the best among the records it keeps", async () => {
    await fc.assert(
      fc.asyncProperty(dataArb, budgetArb, async (d, budget) => {
        const result = await slimProfile(toProfile(d), zlibCodec, budget);

        if (!result.ok) return;
        const kept = result.profile.data["popis.history.v1"] as SessionRecord[];
        const keptAt = new Set(kept.map((s) => s.finishedAt));
        const originals = d.sessions.filter((s) => keptAt.has(s.finishedAt));
        const best = (sessions: readonly SessionRecord[]) => {
          const out = new Map<string, number>();
          for (const s of sessions) {
            const id = sessionConfigId(s);
            out.set(id, Math.max(out.get(id) ?? 0, correct(s)));
          }
          return out;
        };
        expect(best(kept)).toEqual(best(originals));
      }),
    );
  });
});
