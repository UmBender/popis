import type { ReactNode } from "react";

export type CommandEntry = {
  readonly keys: string;
  readonly text: string;
  readonly aliases?: readonly string[];
  readonly lessonId?: string;
  readonly example?: string;
};

export type CommandListProps = {
  readonly entries: readonly CommandEntry[];
  readonly onLearn?: (lessonId: string) => void;
};

/** Reference list of commands rendered as clickable lesson buttons when a lesson exists (T90 AC-10). */
export function CommandList({ entries, onLearn }: CommandListProps): ReactNode {
  void entries;
  void onLearn;
  throw new Error("todo");
}
