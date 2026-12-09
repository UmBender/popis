import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { deflateRawSync, inflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { createRng } from "../core/rng";
import { DAY_MS, dayOf } from "../stats/summary";
import { exportData, importData } from "./backup";
import { memoryStore, type SessionRecord } from "./history";
import { readJson } from "./kv";
import {
  decodeProfile,
  type DeflateCodec,
  encodeProfile,
  EXCLUDED_KEYS,
  fragmentPayload,
  KEPT_KEYS,
  makeProfile,
  type Profile,
  PROFILE_KEYS,
  PROFILE_URL_BUDGET,
  profileStore,
  profileUrl,
  ROUND_KEYS,
  sessionConfigId,
  slimProfile,
  slimSession,
  streamCodec,
} from "./profile";

const NOW = Date.UTC(2026, 10, 27, 12);

const zlibCodec: DeflateCodec = {
  deflate: (bytes) => Promise.resolve(new Uint8Array(deflateRawSync(bytes))),
  inflate: (bytes) => Promise.resolve(new Uint8Array(inflateRawSync(bytes))),
};

/** A `v1.` payload built without the code under test. */
function payload(value: unknown): string {
  const text = typeof value === "string" ? value : JSON.stringify(value);
  return `v1.${deflateRawSync(Buffer.from(text, "utf8")).toString("base64url")}`;
}

function envelope(data: Record<string, unknown>, takenAt = NOW): Profile {
  return { app: "popis", kind: "profile", version: 1, takenAt, data };
}

/** Incompressible text, so sizes in the slimming tests are predictable. */
function noise(seed: number, length: number): string {
  const rng = createRng(seed);
  return Array.from({ length }, () => rng.int(0, 35).toString(36)).join("");
}

function session(
  finishedAt: number,
  opts: { mode?: "arithmetic" | "sums"; level?: number; durationMs?: number; pad?: number } = {},
): SessionRecord {
  const params = { level: opts.level ?? 1 };
  return {
    version: 1,
    mode: opts.mode ?? "arithmetic",
    finishedAt,
    durationMs: opts.durationMs ?? 60_000,
    seed: finishedAt % 1000,
    params,
    log: [
      {
        problem: {
          skill: "arithmetic.add",
          prompt: `12 + ${noise(finishedAt, opts.pad ?? 4)}`,
          answer: "19",
          seed: 7,
          params,
        },
        outcome: "correct",
        timeMs: 1200,
        corrections: 0,
      },
      {
        problem: { skill: "arithmetic.mul", prompt: "3 × 4", answer: "12", seed: 8, params },
        outcome: "skipped",
        timeMs: 3400,
        corrections: 2,
      },
    ],
  };
}

function round(finishedAt: number, pad = 4): Record<string, unknown> {
  return { version: 1, seed: finishedAt % 997, finishedAt, note: noise(finishedAt + 1, pad) };
}

const urlLength = async (profile: Profile): Promise<number> =>
  profileUrl(await encodeProfile(profile, zlibCodec)).length;

const SETTINGS = { mode: "arithmetic", durationS: 60 };
const PACE = { version: 1, enabled: true, goal: 0.8, targets: { "code:python": 87 } };

/** Every key the app stores today, as string literals (ADR-T58-1). */
const INCLUDED = [
  "popis.adaptive.v1",
  "popis.compile",
  "popis.compile-results",
  "popis.daily.v1",
  "popis.gdb",
  "popis.gdb-output",
  "popis.gdb-output-results",
  "popis.gdb-results",
  "popis.goals.v1",
  "popis.history.v1",
  "popis.icpc",
  "popis.icpc-results",
  "popis.notebook",
  "popis.regex",
  "popis.regex-results",
  "popis.review-cards.v1",
  "popis.settings.v1",
  "popis.shell",
  "popis.shell-results",
  "popis.shell.v1",
  "popis.stl",
  "popis.stl-results",
  "popis.text-typing",
  "popis.text-typing-settings",
  "popis.typing",
  "popis.typing-pace",
  "popis.typing-settings",
  "popis.vim",
  "popis.vim-edit-settings",
  "popis.vim-settings",
  "popis.wa",
  "popis.wa-results",
];
const EXCLUDED = [
  "popis.contests",
  "popis.events.v1",
  "popis.gdb-learn",
  "popis.guide",
  "popis.migrated.v1",
  "popis.quota-notice.v1",
  "popis.regex-learn",
  "popis.shell-learn",
  "popis.typing-learn",
  "popis.vim-learn",
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [path] : [];
  });
}

describe("profile format", () => {
  it("decodeProfile reads a payload built with node zlib", async () => {
    const profile = envelope({ "popis.typing-pace": PACE, "popis.settings.v1": SETTINGS });

    expect(await decodeProfile(payload(profile), zlibCodec)).toEqual(profile);
    expect(await decodeProfile(payload(profile), streamCodec)).toEqual(profile);
  });

  it("decodeProfile rejects invalid input", async () => {
    const valid = envelope({ "popis.typing-pace": PACE });
    const cases: readonly (readonly [string, string])[] = [
      ["empty text", ""],
      ["unknown prefix", `v2.${payload(valid).slice(3)}`],
      ["no prefix", payload(valid).slice(3)],
      ["empty payload", "v1."],
      ["characters outside base64url", "v1.ab+/cd=="],
      ["impossible base64 length", "v1.abcde"],
      ["corrupt deflate", `v1.${Buffer.from([0xff, 0xff, 0xff, 0xff]).toString("base64url")}`],
      [
        "invalid utf-8",
        `v1.${deflateRawSync(Buffer.from([0x7b, 0xff, 0xfe, 0x7d])).toString("base64url")}`,
      ],
      ["text that is not json", payload("not json")],
      ["json that is not an object", payload([1, 2])],
      ["object without data", payload({ app: "popis", kind: "profile", version: 1, takenAt: NOW })],
      ["data that is an array", payload({ ...valid, data: [] })],
      ["another app", payload({ ...valid, app: "other" })],
      ["a backup instead of a profile", payload({ ...valid, kind: "backup" })],
      ["future version", payload({ ...valid, version: 2 })],
      ["takenAt that is not a number", payload({ ...valid, takenAt: "today" })],
    ];

    for (const [name, text] of cases) {
      expect(await decodeProfile(text, zlibCodec), name).toBeNull();
    }
  });

  it("decodeProfile drops keys outside the profile", async () => {
    const text = payload(
      envelope({
        "popis.typing-pace": PACE,
        "popis.events.v1": [{ at: 1 }],
        "popis.vim-learn": { unlocked: ["x"] },
        "popis.unknown": 1,
      }),
    );

    const decoded = await decodeProfile(text, zlibCodec);

    expect(decoded?.data).toEqual({ "popis.typing-pace": PACE });
  });

  it("stream codec round trips bytes", async () => {
    const bytes = new TextEncoder().encode(`{"a":"${noise(1, 500)}","b":"ção"}`);

    const packed = await streamCodec.deflate(bytes);

    expect([...(await streamCodec.inflate(packed))]).toEqual([...bytes]);
    expect([...inflateRawSync(packed)]).toEqual([...bytes]);
    await expect(streamCodec.inflate(new Uint8Array([0xff, 0xff, 0xff]))).rejects.toThrow();
  });

  it("profileUrl puts the payload after the perfil fragment", () => {
    expect(profileUrl("v1.abc")).toBe("https://umbender.github.io/popis/#perfil=v1.abc");
  });

  it("fragmentPayload reads only the perfil fragment", () => {
    expect(fragmentPayload("#perfil=v1.abc")).toBe("v1.abc");
    expect(fragmentPayload("#perfil=")).toBe("");
    expect(fragmentPayload("")).toBeNull();
    expect(fragmentPayload("#outra=v1.abc")).toBeNull();
    expect(fragmentPayload("perfil=v1.abc")).toBeNull();
  });

  it("profileStore seeds a memory store with the profile data", () => {
    const store = profileStore(
      envelope({ "popis.typing-pace": PACE, "popis.settings.v1": SETTINGS }),
    );

    expect(readJson(store, "popis.typing-pace")).toEqual(PACE);
    expect(readJson(store, "popis.settings.v1")).toEqual(SETTINGS);
    expect(store.getItem("popis.goals.v1")).toBeNull();
  });
});

describe("profile keys", () => {
  it("profile excludes learn progress and raw event keys", () => {
    const values = Object.fromEntries(EXCLUDED.map((key) => [key, { stored: key }]));

    const profile = makeProfile({ ...values, "popis.typing-pace": PACE }, NOW);

    expect(profile.data).toEqual({ "popis.typing-pace": PACE });
    for (const key of EXCLUDED) expect(EXCLUDED_KEYS, key).toContain(key);
  });

  it("profile ignores unknown keys", () => {
    const profile = makeProfile(
      { "popis.unknown": 1, "popis.settings.v2": {}, other: "x", "popis.goals.v1": {} },
      NOW,
    );

    expect(profile.data).toEqual({ "popis.goals.v1": {} });
  });

  it("makeProfile stamps the envelope and keeps only profile keys", () => {
    const values = Object.fromEntries(
      [...INCLUDED, ...EXCLUDED].map((key, i) => [key, { stored: i }]),
    );

    const profile = makeProfile({ ...values, "popis.typing": undefined }, NOW);

    expect(profile.app).toBe("popis");
    expect(profile.kind).toBe("profile");
    expect(profile.version).toBe(1);
    expect(profile.takenAt).toBe(NOW);
    expect(Object.keys(profile.data).sort()).toEqual(
      INCLUDED.filter((k) => k !== "popis.typing").sort(),
    );
    expect(profile.data["popis.vim"]).toEqual(values["popis.vim"]);
    expect([...PROFILE_KEYS].sort()).toEqual([...INCLUDED].sort());
    expect([...EXCLUDED_KEYS].sort()).toEqual([...EXCLUDED].sort());
  });

  it("every storage key constant is classified as included or excluded", () => {
    const found: { file: string; name: string; key: string }[] = [];
    for (const file of sourceFiles("src")) {
      const text = readFileSync(file, "utf8");
      for (const m of text.matchAll(/const\s+([A-Z0-9_]+_KEY)\s*=\s*"(popis\.[^"]+)"/g)) {
        found.push({ file, name: m[1] as string, key: m[2] as string });
      }
    }

    expect(found.length).toBeGreaterThan(35);
    for (const { file, name, key } of found) {
      const included = PROFILE_KEYS.includes(key);
      const excluded = EXCLUDED_KEYS.includes(key);
      expect(included !== excluded, `${file} ${name} = ${key}`).toBe(true);
    }
  });

  it("every key included in the profile is also in the backup", () => {
    const store = memoryStore(
      Object.fromEntries(PROFILE_KEYS.map((key) => [key, JSON.stringify({ stored: key })])),
    );

    const file = JSON.parse(exportData(store, NOW)) as { data: Record<string, unknown> };

    for (const key of PROFILE_KEYS) expect(file.data[key], key).toEqual({ stored: key });
  });

  it("backup import merges module rounds by time without duplicates", () => {
    const [first, second, third] = [round(NOW - 3000), round(NOW - 2000), round(NOW - 1000)];
    const source = memoryStore({
      "popis.gdb-results": JSON.stringify([third, first, third, { finishedAt: "x" }]),
    });
    const target = memoryStore({ "popis.gdb-results": JSON.stringify([first, second]) });
    const file = exportData(source, NOW);

    expect(importData(target, file, NOW)).toEqual({ ok: true, added: 1 });
    expect(readJson(target, "popis.gdb-results")).toEqual([first, second, third]);
    expect(importData(target, file, NOW)).toEqual({ ok: true, added: 0 });
  });
});

describe("slimProfile", () => {
  it("sessionConfigId joins mode, params and duration", () => {
    expect(sessionConfigId(session(5, { mode: "sums", level: 3, durationMs: 120_000 }))).toBe(
      'sums|{"level":3}|120000',
    );
  });

  it("slimming a profile that fits only slims the session logs", async () => {
    const sessions = [session(NOW - 2000), session(NOW - 1000, { mode: "sums" })];
    const data = {
      "popis.settings.v1": SETTINGS,
      "popis.typing-pace": PACE,
      "popis.history.v1": sessions,
      "popis.review-cards.v1": [{ id: "c1" }],
      "popis.daily.v1": [{ day: dayOf(NOW - 90 * DAY_MS), kc: "a" }],
      "popis.typing": [round(NOW - 500)],
    };

    const result = await slimProfile(envelope(data), zlibCodec);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.profile).toEqual(
      envelope({ ...data, "popis.history.v1": sessions.map(slimSession) }),
    );
    expect(slimSession(sessions[0] as SessionRecord).log).toEqual([
      {
        problem: { skill: "arithmetic.add", seed: 7 },
        outcome: "correct",
        timeMs: 1200,
        corrections: 0,
      },
      {
        problem: { skill: "arithmetic.mul", seed: 8 },
        outcome: "skipped",
        timeMs: 3400,
        corrections: 2,
      },
    ]);
    expect(slimSession(sessions[0] as SessionRecord)).toEqual({
      ...sessions[0],
      log: slimSession(sessions[0] as SessionRecord).log,
    });
    expect(result.url).toBe(profileUrl(await encodeProfile(result.profile, zlibCodec)));
    expect(result.url.length).toBeLessThanOrEqual(PROFILE_URL_BUDGET);
  });

  it("slimming drops review cards before anything else", async () => {
    const rest = {
      "popis.settings.v1": SETTINGS,
      "popis.history.v1": [session(NOW - 3000), session(NOW - 2000), session(NOW - 1000)].map(
        slimSession,
      ),
      "popis.daily.v1": [{ day: dayOf(NOW - 200 * DAY_MS), kc: noise(3, 300) }],
      "popis.typing": [round(NOW - 900, 300), round(NOW - 800, 300)],
    };
    const cards = [{ id: noise(4, 3000) }];
    const budget = (await urlLength(envelope(rest))) + 40;

    const result = await slimProfile(
      envelope({ ...rest, "popis.review-cards.v1": cards }),
      zlibCodec,
      budget,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.profile.data["popis.review-cards.v1"]).toBeUndefined();
    expect(result.profile.data["popis.history.v1"]).toEqual(rest["popis.history.v1"]);
    expect(result.profile.data["popis.daily.v1"]).toEqual(rest["popis.daily.v1"]);
    expect(result.profile.data["popis.typing"]).toEqual(rest["popis.typing"]);
  });

  it("slimming drops daily rows older than 60 days before sessions", async () => {
    const edge = { day: dayOf(NOW - 60 * DAY_MS), kc: "edge" };
    const recent = { day: dayOf(NOW - DAY_MS), kc: "recent" };
    const old = Array.from({ length: 30 }, (_, i) => ({
      day: dayOf(NOW - (61 + i) * DAY_MS),
      kc: noise(10 + i, 80),
    }));
    const sessions = [session(NOW - 3000, { pad: 200 }), session(NOW - 2000, { pad: 200 })].map(
      slimSession,
    );
    const kept = {
      "popis.settings.v1": SETTINGS,
      "popis.history.v1": sessions,
      "popis.daily.v1": [edge, recent],
    };
    const budget = (await urlLength(envelope(kept))) + 40;

    const result = await slimProfile(
      envelope({ ...kept, "popis.daily.v1": [...old, edge, recent] }),
      zlibCodec,
      budget,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.profile.data["popis.daily.v1"]).toEqual([edge, recent]);
    expect(result.profile.data["popis.history.v1"]).toEqual(sessions);
  });

  it("slimming drops old sessions before old rounds", async () => {
    // Incompressible skills keep each slimmed session large.
    const sessions = Array.from({ length: 10 }, (_, i) => {
      const s = session(NOW - 10_000 + i * 100);
      const log = s.log.map((a) => ({
        ...a,
        problem: { ...a.problem, skill: noise(50 + i, 200) },
      }));
      return slimSession({ ...s, log });
    });
    const rounds = Array.from({ length: 10 }, (_, i) => round(NOW - 20_000 + i * 100, 30));
    const latest = sessions[9] as SessionRecord;
    const budget =
      (await urlLength(envelope({ "popis.history.v1": [latest], "popis.typing": rounds }))) + 40;

    const result = await slimProfile(
      envelope({ "popis.history.v1": sessions, "popis.typing": rounds }),
      zlibCodec,
      budget,
    );

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    const history = result.profile.data["popis.history.v1"] as SessionRecord[];
    expect(history.length).toBeLessThan(10);
    expect(history).toContainEqual(latest);
    expect(result.profile.data["popis.typing"]).toEqual(rounds);
  });

  it("slimming keeps the newest round of every list", async () => {
    const lists = ["popis.typing", "popis.text-typing", "popis.vim", "popis.stl-results"];
    const data = Object.fromEntries(
      lists.map((key, k) => [
        key,
        Array.from({ length: 6 }, (_, i) => round(NOW - 100_000 + i * 1000 + k, 150)),
      ]),
    );
    const newest = Object.fromEntries(lists.map((key) => [key, [(data[key] as unknown[])[5]]]));
    const budget = (await urlLength(envelope(newest))) + 40;

    const result = await slimProfile(envelope(data), zlibCodec, budget);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    for (const key of lists) {
      expect(result.profile.data[key], key).toContainEqual((data[key] as unknown[])[5]);
    }
    expect(lists.every((key) => ROUND_KEYS.includes(key))).toBe(true);
  });

  it("slimming reports the reached size when the minimum does not fit", async () => {
    const data = {
      "popis.settings.v1": { ...SETTINGS, note: noise(20, 2000) },
      "popis.review-cards.v1": [{ id: noise(21, 500) }],
    };

    const result = await slimProfile(envelope(data), zlibCodec, 600);

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.budget).toBe(600);
    expect(result.length).toBeGreaterThan(600);
    expect(result.length).toBe(
      await urlLength(envelope({ "popis.settings.v1": data["popis.settings.v1"] })),
    );
    expect(KEPT_KEYS).toContain("popis.settings.v1");
  });

  it("slimming drops malformed list values", async () => {
    const good = session(NOW - 1000);
    const goodRound = round(NOW - 500);
    const goodRow = { day: dayOf(NOW), kc: "a" };
    const data = {
      "popis.history.v1": [good, { version: 2, log: [] }, "x"],
      "popis.typing": [1, { finishedAt: "x" }, goodRound, null],
      "popis.text-typing": "not a list",
      "popis.daily.v1": [{ day: 5 }, goodRow],
    };

    const result = await slimProfile(envelope(data), zlibCodec);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.profile.data).toEqual({
      "popis.history.v1": [slimSession(good)],
      "popis.typing": [goodRound],
      "popis.daily.v1": [goodRow],
    });
  });
});
