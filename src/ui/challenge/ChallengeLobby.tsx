import type { ReactNode } from "react";
import type { Challenge } from "../../challenge/types";
import type { Clock } from "../../core/clock";

export type ChallengeLobbyProps = {
  readonly challenge: Challenge;
  readonly clock: Clock;
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly durationMs: number;
  readonly checksumOk: boolean;
  /** Starts the round; `delayS` is how late the player started. */
  readonly onStart: (delayS: number) => void;
  readonly onCancel: () => void;
};

/** Waiting room and opening screen of a challenge link (T93). */
export function ChallengeLobby(props: ChallengeLobbyProps): ReactNode {
  void props;
  throw new Error("todo");
}
