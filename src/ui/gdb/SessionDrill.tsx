import type { ReactNode } from "react";
import type { Clock } from "../../core/clock";
import type { KeyValueStore } from "../../storage/history";

export type SessionDrillProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
};

/** The Sessão drill (T53 AC-3, AC-5): debug a buggy program and answer its question. */
export function SessionDrill(props: SessionDrillProps): ReactNode {
  void props;
  throw new Error("todo");
}
