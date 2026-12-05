import type { ReactNode } from "react";
import type { Contest } from "../../contests/model";
import "./ContestCard.css";

export interface ContestCardProps {
  readonly contest: Contest;
  readonly countdown: string;
  readonly when: string;
  readonly wrapName?: boolean;
  readonly actions?: ReactNode;
  readonly testId?: string;
}

/** Shared contest card rendered as a link or stretched-link card with overlaid actions. */
export function ContestCard({
  contest,
  countdown,
  when,
  wrapName = false,
  actions,
  testId,
}: ContestCardProps): ReactNode {
  void contest;
  void countdown;
  void when;
  void wrapName;
  void actions;
  void testId;
  throw new Error("todo");
}
