import { useEffect, useState } from "react";
import type { Clock } from "../../core/clock";

/** How long an error or skip message stays on screen (ADR-T76-1). */
export const FLASH_MS = 1000;

type Stamp<T> = { readonly value: T | undefined; readonly at: number };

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
  const [stamp, setStamp] = useState<Stamp<T>>({ value, at: clock.now() });
  const [, setTick] = useState(0);
  let current = stamp;
  if (value !== stamp.value) {
    current = { value, at: clock.now() };
    setStamp(current);
  }

  const shown = current.value !== undefined;
  useEffect(() => {
    if (!shown) return undefined;
    const id = setTimeout(() => {
      setTick((n) => n + 1);
    }, ms);
    return () => {
      clearTimeout(id);
    };
  }, [shown, current.at, ms]);

  return shown && clock.now() - current.at < ms ? current.value : undefined;
}
