import type { ReactNode } from "react";
import "./LearnTrack.css";

export type LearnSectionStatus = "current" | "done" | "available" | "locked";

export type LearnTaskStatus = "current" | "done" | "available" | "locked";

export type LearnTrackTask = {
  readonly id: string;
  readonly title: string;
  readonly meta?: string;
  readonly ctaLabel?: string;
  readonly status: LearnTaskStatus;
  readonly ariaLabel?: string;
  readonly onSelect: () => void;
};

export type LearnTrackSection = {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly progress?: string;
  readonly status: LearnSectionStatus;
  readonly collapsible?: boolean;
  readonly defaultOpen?: boolean;
  readonly lockedReason?: string;
  readonly tasks: readonly LearnTrackTask[];
};

export type LearnTrackProps = {
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly sections: readonly LearnTrackSection[];
};

/** Generic horizontal-band curriculum track with responsive dark task sub-cards. */
export function LearnTrack(_props: LearnTrackProps): ReactNode {
  throw new Error("todo");
}
