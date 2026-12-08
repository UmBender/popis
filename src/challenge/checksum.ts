import type { JsonValue } from "../core/problem";
import type { Challenge, ChallengeDrillId } from "./types";

/** 32-bit FNV-1a (unsigned) over the UTF-8 bytes of `text`. */
export function fnv1a32(text: string): number {
  void text;
  throw new Error("todo");
}

/** `fnv1a32` of the first 5 prompts joined by newlines (ADR-T93-1). */
export function challengeChecksum(
  drill: ChallengeDrillId,
  config: JsonValue,
  seed: number,
): number {
  void drill;
  void config;
  void seed;
  throw new Error("todo");
}

/** Whether this app version generates the same first prompts as the link's. */
export function checksumMatches(challenge: Challenge): boolean {
  void challenge;
  throw new Error("todo");
}
