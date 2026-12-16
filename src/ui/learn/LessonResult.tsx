import type { ReactNode } from "react";
import "./LessonResult.css";

// T141 (ADR-T141-1): the result card and the shortcuts shared by the Vim, GDB,
// Shell and Regex lessons.

export type LessonResultProps = {
  /** How many exercises were done (2 or 3: a first-try answer skips one). */
  readonly exercises: number;
  /** Wrong attempts in the lesson, or keys typed in Vim. */
  readonly errors: number;
  readonly errorLabel?: "Erros" | "Teclas";
  /** `null` when there is no next lesson: the card says `Trilha completa`. */
  readonly onNext: (() => void) | null;
  readonly onRetry: () => void;
  /** Absent when the lesson has no practice: hides Treinar. */
  readonly onPractice?: () => void;
  readonly onBack: () => void;
  readonly children?: ReactNode;
};

/** Enter on the page calls `onNext` (not from fields or controls, not repeated). */
export function useLessonResultEnter(onNext: (() => void) | null): void {
  void onNext;
  throw new Error("todo");
}

/** Escape on the page calls `onBack`, unless the event was already handled. */
export function useLessonEscape(onBack: () => void): void {
  void onBack;
  throw new Error("todo");
}

export function LessonResult(props: LessonResultProps): ReactNode {
  void props;
  throw new Error("todo");
}
