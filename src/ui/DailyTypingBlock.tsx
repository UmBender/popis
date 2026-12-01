import type { ReactNode } from "react";
import type { Clock } from "../core/clock";
import type { WeakTarget } from "../stats/weak";
import type { Language } from "../typing/corpus";

export type DailyTypingBlockProps = {
  readonly clock: Clock;
  readonly newSeed: () => number;
  readonly minutes: number;
  readonly languages: readonly Language[];
  readonly weakTargets: readonly WeakTarget[];
  readonly onRunning?: (running: boolean) => void;
};

/** The short typing block of the daily workout (T33, ADR-T33-1). */
export function DailyTypingBlock(props: DailyTypingBlockProps): ReactNode {
  throw new Error(`todo ${String(props.minutes)}`);
}
