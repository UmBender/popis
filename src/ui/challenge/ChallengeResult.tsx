import type { ReactNode } from "react";
import type { Score } from "../../challenge/types";

export type ChallengeResultProps = {
  readonly score: number;
  readonly detail: string;
  readonly rival?: Score;
  readonly delayS: number;
  readonly drillLabel: string;
  readonly configLabel: string;
  readonly onCopy: (text: string) => void;
  /** Receives the player's display name. */
  readonly onChallenge: (name: string) => void;
  readonly onAgain: () => void;
};

/** Comparison and sharing block shown with a challenge round's results (T93). */
export function ChallengeResult(props: ChallengeResultProps): ReactNode {
  void props;
  throw new Error("todo");
}
