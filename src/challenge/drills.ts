// Per-drill adapters of the challenge (ADR-T93-1): pure, no DOM.
import type { JsonValue } from "../core/problem";
import type { ChallengeDrillId } from "./types";

export function isChallengeDrill(value: unknown): value is ChallengeDrillId {
  void value;
  throw new Error("todo");
}

/** The drill's default settings in its stored format, auto level off. */
export function defaultChallengeConfig(drill: ChallengeDrillId): JsonValue {
  void drill;
  throw new Error("todo");
}

/** Settings from untrusted JSON, or null when not an object or invalid. */
export function parseChallengeConfig(drill: ChallengeDrillId, raw: unknown): JsonValue | null {
  void drill;
  void raw;
  throw new Error("todo");
}

/** Texts of the first `k` questions the drill shows for `(config, seed)`. */
export function challengePrompts(
  drill: ChallengeDrillId,
  config: JsonValue,
  seed: number,
  k: number,
): readonly string[] {
  void drill;
  void config;
  void seed;
  void k;
  throw new Error("todo");
}

/** Round length in milliseconds. */
export function challengeDurationMs(drill: ChallengeDrillId, config: JsonValue): number {
  void drill;
  void config;
  throw new Error("todo");
}

/** Short description of the settings, e.g. "2 min · +−×÷". */
export function challengeConfigLabel(drill: ChallengeDrillId, config: JsonValue): string {
  void drill;
  void config;
  throw new Error("todo");
}
