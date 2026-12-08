import type { ReactNode } from "react";
import type { Challenge, ChallengeDrillId } from "../../challenge/types";
import type { Clock } from "../../core/clock";
import type { JsonValue } from "../../core/problem";

export type ChallengePanelProps = {
  readonly drill: ChallengeDrillId;
  readonly config: JsonValue;
  readonly clock: Clock;
  /** Called once, on mount, for the challenge's seed. */
  readonly newSeed: () => number;
  /** Minutes added to UTC for local time (`startAtFor`). */
  readonly utcOffsetMin: number;
  /** Receives the `#challenge=...` hash. */
  readonly onCopy: (hash: string) => void;
  readonly onEnter: (challenge: Challenge) => void;
};

/** Inline panel that creates a challenge next to a drill's Começar (T93). */
export function ChallengePanel(props: ChallengePanelProps): ReactNode {
  void props;
  throw new Error("todo");
}
