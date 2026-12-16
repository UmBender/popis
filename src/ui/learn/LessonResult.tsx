import { useContext, useEffect, useRef, type ReactNode } from "react";
import { Button } from "../common/Button";
import { LessonFrameBack } from "./LessonFrame";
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

/** Fields and controls keep their own Enter: it is not the shortcut. */
function isControl(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest("input, textarea, select, button, a[href], [contenteditable]") !== null
  );
}

/** Enter on the page calls `onNext` (not from fields or controls, not repeated). */
export function useLessonResultEnter(onNext: (() => void) | null): void {
  const latest = useRef(onNext);
  useEffect(() => {
    latest.current = onNext;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== "Enter" || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.defaultPrevented || event.repeat || isControl(event.target)) return;
      const next = latest.current;
      if (next === null) return;
      event.preventDefault();
      next();
    };
    // Capture, like the Enter of the track: the shell's own key listener must not take it.
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);
}

/** Escape on the page calls `onBack`, unless the menu or the Vim exercise owns the key. */
export function useLessonEscape(onBack: () => void): void {
  const latest = useRef(onBack);
  useEffect(() => {
    latest.current = onBack;
  });
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      // With the narrow menu open, Esc belongs to it: the shell closes it.
      if (document.querySelector('[role="dialog"]') !== null) return;
      // In the Vim exercise Esc is an editor key (ADR-T141-1): it never leaves the
      // lesson, and from outside the field it gives the field its focus back.
      const editor = document.querySelector<HTMLElement>("[data-lesson-editor]");
      if (editor !== null && event.target === editor) return;
      event.preventDefault();
      if (editor !== null) editor.focus();
      else latest.current();
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);
}

export function LessonResult({
  exercises,
  errors,
  errorLabel = "Erros",
  onNext,
  onRetry,
  onPractice,
  onBack,
  children,
}: LessonResultProps): ReactNode {
  useLessonResultEnter(onNext);
  const hideFrameBack = useContext(LessonFrameBack);
  useEffect(() => {
    hideFrameBack?.(true);
    return () => {
      hideFrameBack?.(false);
    };
  }, [hideFrameBack]);
  return (
    <section className="card result lesson-result" aria-label="Resultado" data-testid="learn-done">
      <h2 className="lesson-result-title">Lição concluída</h2>
      <dl className="pairs">
        <div>
          <dt>Exercícios</dt>
          <dd>{exercises}</dd>
        </div>
        <div>
          <dt>{errorLabel}</dt>
          <dd>{errors}</dd>
        </div>
      </dl>
      {onNext === null ? <p className="muted">Trilha completa</p> : null}
      {children}
      <div className="actions">
        {onNext === null ? null : (
          <Button variant="primary" onClick={onNext}>
            Próxima lição
          </Button>
        )}
        <Button onClick={onRetry}>Refazer</Button>
        {onPractice === undefined ? null : <Button onClick={onPractice}>Treinar</Button>}
        <Button onClick={onBack}>Voltar à trilha</Button>
      </div>
    </section>
  );
}
