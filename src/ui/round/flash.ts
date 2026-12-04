import type { Clock } from "../../core/clock";

/** How long an error or skip message stays on screen (ADR-T76-1). */
export const FLASH_MS = 1000;

/**
 * Returns `value` from the moment it changed (by identity) until `ms` later,
 * measured with `clock.now()`, then `undefined`; schedules a timeout so the
 * caller re-renders when it hides (T76 AC-2).
 */
export function useFlash<T>(
  value: T | undefined,
  clock: Clock,
  ms: number = FLASH_MS,
): T | undefined {
  void value;
  void clock;
  void ms;
  throw new Error("todo");
}
