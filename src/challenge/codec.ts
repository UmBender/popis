import type { Challenge, DecodeResult } from "./types";

/** `#challenge=<base64url>` of the challenge's UTF-8 JSON, without padding. */
export function encodeChallenge(challenge: Challenge): string {
  void challenge;
  throw new Error("todo");
}

/** Null when `hash` is not a challenge hash; else the challenge or why it is unusable. */
export function decodeChallenge(hash: string): DecodeResult | null {
  void hash;
  throw new Error("todo");
}
