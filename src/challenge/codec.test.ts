import { describe, expect, it } from "vitest";
import { decodeChallenge, encodeChallenge } from "./codec";
import { defaultChallengeConfig } from "./drills";
import type { Challenge } from "./types";

const BASE: Challenge = {
  v: 1,
  drill: "arithmetic",
  config: defaultChallengeConfig("arithmetic"),
  seed: 42,
  checksum: 123456,
};

/** `#challenge=` followed by the base64url of `json`. */
function raw(json: string): string {
  const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  return `#challenge=${b64}`;
}

function payload(overrides: Record<string, unknown>): string {
  return raw(JSON.stringify({ ...BASE, ...overrides }));
}

describe("challenge codec", () => {
  it("codec round-trips a challenge with every optional field", () => {
    const full: Challenge = {
      ...BASE,
      startAt: 1_765_000_000_000,
      author: "Zé Ninguém",
      rival: { name: "Ana", score: 17, detail: "17/19" },
    };
    expect(decodeChallenge(encodeChallenge(full))).toEqual({ ok: true, challenge: full });
  });

  it("codec writes a base64url hash without padding", () => {
    const hash = encodeChallenge(BASE);
    expect(hash.startsWith("#challenge=")).toBe(true);
    expect(hash.slice("#challenge=".length)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("decode returns null for other hashes", () => {
    expect(decodeChallenge("")).toBeNull();
    expect(decodeChallenge("#cpp/vector")).toBeNull();
    expect(decodeChallenge("#profile=abc")).toBeNull();
  });

  it("decode rejects malformed payloads", () => {
    for (const hash of [
      "#challenge=",
      "#challenge=***",
      raw("not json"),
      raw("[]"),
      payload({ seed: 1.5 }),
      payload({ seed: "1" }),
      payload({ checksum: null }),
      payload({ startAt: "soon" }),
      payload({ author: 7 }),
      payload({ rival: { name: "Ana", score: "x", detail: "" } }),
      payload({ rival: { score: 1, detail: "1/1" } }),
      payload({ config: "garbage" }),
    ]) {
      expect(decodeChallenge(hash), hash).toEqual({ ok: false, error: "malformed" });
    }
  });

  it("decode rejects unknown version", () => {
    expect(decodeChallenge(payload({ v: 2 }))).toEqual({ ok: false, error: "version" });
  });

  it("decode rejects unknown drill", () => {
    expect(decodeChallenge(payload({ drill: "typing-weak" }))).toEqual({
      ok: false,
      error: "drill",
    });
    expect(decodeChallenge(payload({ drill: "vim-learn" }))).toEqual({
      ok: false,
      error: "drill",
    });
  });

  it("decode rejects author longer than 24", () => {
    expect(decodeChallenge(payload({ author: "a".repeat(25) }))).toEqual({
      ok: false,
      error: "malformed",
    });
    expect(decodeChallenge(payload({ author: "a".repeat(24) }))).toMatchObject({ ok: true });
  });
});
