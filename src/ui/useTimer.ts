import type { Clock } from "../core/clock";

export const TIMER_TICK_MS = 100;

export function useTimer(
  _clock: Clock,
  _running: boolean,
  _onTick?: (now: number) => void,
): readonly [now: number, setNow: (t: number) => void] {
  throw new Error("todo");
}
