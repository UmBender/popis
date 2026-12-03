import { useEffect, useRef, useState } from "react";
import type { Clock } from "../core/clock";

export const TIMER_TICK_MS = 100;

export function useTimer(
  clock: Clock,
  running: boolean,
  onTick?: (now: number) => void,
): readonly [now: number, setNow: (t: number) => void] {
  const [now, setNow] = useState(() => clock.now());
  const latestOnTick = useRef(onTick);
  latestOnTick.current = onTick;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = clock.now();
      setNow(t);
      latestOnTick.current?.(t);
    }, TIMER_TICK_MS);
    return () => {
      clearInterval(id);
    };
  }, [clock, running]);

  return [now, setNow];
}
