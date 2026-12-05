import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import "../common/Card.css";
import { isControl, isField } from "./Shell";

/** The open reference panels, kept by the window (ADR-T18-1). */
export type References = {
  readonly isOpen: (id: string) => boolean;
  readonly setOpen: (id: string, open: boolean) => void;
};

const CLOSED: References = {
  isOpen: () => false,
  setOpen: () => undefined,
};

export const ReferencesContext = createContext<References>(CLOSED);

/** The first block of every panel: the title and a one-line description. */
export function PanelTitle({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <header className="panel-title" data-panel="title">
      <h1>{title}</h1>
      <p className="muted">{children}</p>
    </header>
  );
}

/** A reference panel, closed by default, whose state the window saves. */
export function Reference({
  id,
  title,
  subtitle,
  className,
  testId,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly className?: string;
  readonly testId?: string;
  readonly children: ReactNode;
}): ReactNode {
  const refs = useContext(ReferencesContext);
  return (
    <details
      role="group"
      aria-label={title}
      className={className === undefined ? "reference" : `reference ${className}`}
      data-panel="reference"
      data-testid={testId}
      open={refs.isOpen(id)}
      onToggle={(e) => {
        const open = e.currentTarget.open;
        if (open !== refs.isOpen(id)) refs.setOpen(id, open);
      }}
    >
      <summary>
        {title}
        {subtitle !== undefined && subtitle !== "" && (
          <>
            {" "}
            <span>{subtitle}</span>
          </>
        )}
      </summary>
      {children}
    </details>
  );
}

/** Reports to the window whether a round is being played. */
export function useRunning(
  onRunning: ((running: boolean) => void) | undefined,
  running: boolean,
): void {
  useEffect(() => {
    onRunning?.(running);
  }, [onRunning, running]);
}

/** Formats a round duration in seconds as "30 s", "1 min", or "2 min". */
export function formatDurationOption(seconds: number): string {
  return seconds === 60 ? "1 min" : seconds === 120 ? "2 min" : `${String(seconds)} s`;
}

/** Keyboard handler shared by two-page config/round screens (T90 AC-1). */
export function useTwoPageKeys({
  phase,
  canStart,
  finished,
  exitOnEscape = true,
  onStart,
  onExit,
  onPlayAgain,
}: {
  readonly phase: "config" | "round";
  readonly canStart: boolean;
  readonly finished: boolean;
  readonly exitOnEscape?: boolean;
  readonly onStart: () => void;
  readonly onExit: () => void;
  readonly onPlayAgain?: () => void;
}): void {
  const latest = useRef({
    phase,
    canStart,
    finished,
    exitOnEscape,
    onStart,
    onExit,
    onPlayAgain,
  });
  useEffect(() => {
    latest.current = { phase, canStart, finished, exitOnEscape, onStart, onExit, onPlayAgain };
  });
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const cur = latest.current;
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (cur.phase === "config") {
        if (e.key === "Enter" && cur.canStart && !isField(e.target) && !isControl(e.target)) {
          e.preventDefault();
          cur.onStart();
        }
        return;
      }
      if (e.key === "Escape" && cur.exitOnEscape) {
        e.preventDefault();
        cur.onExit();
      } else if (
        e.key === "Enter" &&
        cur.finished &&
        cur.onPlayAgain !== undefined &&
        !isField(e.target) &&
        !isControl(e.target)
      ) {
        e.preventDefault();
        cur.onPlayAgain();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);
}
