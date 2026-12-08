import type { Challenge, DecodeResult, Score } from "./types";
import { isChallengeDrill, parseChallengeConfig } from "./drills";

const PREFIX = "#challenge=";
const MAX_AUTHOR = 24;

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): string | null {
  if (!/^[A-Za-z0-9_-]*$/.test(text)) return null;
  try {
    const bin = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** `#challenge=<base64url>` of the challenge's UTF-8 JSON, without padding. */
export function encodeChallenge(challenge: Challenge): string {
  return PREFIX + toBase64Url(JSON.stringify(challenge));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isInt(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value);
}

function parseScore(value: unknown): Score | null {
  if (!isRecord(value)) return null;
  const { name, score, detail } = value;
  if (typeof name !== "string" || typeof detail !== "string") return null;
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  return { name, score, detail };
}

/** Null when `hash` is not a challenge hash; else the challenge or why it is unusable. */
export function decodeChallenge(hash: string): DecodeResult | null {
  if (!hash.startsWith(PREFIX)) return null;
  const malformed: DecodeResult = { ok: false, error: "malformed" };
  const json = fromBase64Url(hash.slice(PREFIX.length));
  if (json === null) return malformed;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return malformed;
  }
  if (!isRecord(data)) return malformed;
  if (data["v"] !== 1)
    return typeof data["v"] === "number" ? { ok: false, error: "version" } : malformed;
  const { drill, seed, checksum, startAt, author, rival } = data;
  if (!isInt(seed) || !isInt(checksum)) return malformed;
  if (startAt !== undefined && (typeof startAt !== "number" || !Number.isFinite(startAt))) {
    return malformed;
  }
  if (author !== undefined && (typeof author !== "string" || author.length > MAX_AUTHOR)) {
    return malformed;
  }
  const score = rival === undefined ? undefined : parseScore(rival);
  if (score === null) return malformed;
  if (!isChallengeDrill(drill)) return { ok: false, error: "drill" };
  const config = parseChallengeConfig(drill, data["config"]);
  if (config === null) return malformed;
  return {
    ok: true,
    challenge: {
      v: 1,
      drill,
      config,
      seed,
      checksum,
      ...(startAt === undefined ? {} : { startAt }),
      ...(author === undefined ? {} : { author }),
      ...(score === undefined ? {} : { rival: score }),
    },
  };
}
