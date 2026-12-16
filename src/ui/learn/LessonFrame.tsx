import type { ReactNode } from "react";

// T140 (ADR-T140-1): the card shared by the Vim, GDB, Shell and Regex lessons.

export type LessonFrameProps = {
  readonly title: string;
  /** Optional label next to the title (the dialect in Regex). */
  readonly tag?: ReactNode;
  readonly onBack: () => void;
  readonly children: ReactNode;
};

export function LessonFrame(props: LessonFrameProps): ReactNode {
  void props;
  throw new Error("todo");
}
