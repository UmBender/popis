import type { JsonValue } from "../core/problem";
import { challengePrompts } from "./drills";
import type { Challenge, ChallengeDrillId } from "./types";

/** 32-bit FNV-1a (unsigned) over the UTF-8 bytes of `text`. */
export function fnv1a32(text: string): number {
  let hash = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) {
    hash ^= byte;
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** `fnv1a32` of the first 5 prompts joined by newlines (ADR-T93-1). */
export function challengeChecksum(
  drill: ChallengeDrillId,
  config: JsonValue,
  seed: number,
): number {
  return fnv1a32(challengePrompts(drill, config, seed, 5).join("\n"));
}

/** Whether this app version generates the same first prompts as the link's. */
export function checksumMatches(challenge: Challenge): boolean {
  return (
    challengeChecksum(challenge.drill, challenge.config, challenge.seed) === challenge.checksum
  );
}
