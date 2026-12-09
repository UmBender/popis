import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import {
  buildDailyTypingBlock,
  DAILY_TYPING_KIND_LABELS,
  formatDailyTypingClock,
  formatDailyTypingRow,
  summarizeDailyTyping,
  type DailyTypingItemResult,
  type DailyTypingKindSummary,
  type DailyTypingPlan,
} from "../stats/daily-typing";
import type { WeakTarget } from "../stats/weak";
import type { Language } from "../typing/corpus";
import {
  backspace,
  deleteWord,
  isFinished,
  marks,
  pressEnter,
  startTyping,
  typeableLength,
  typeText,
  typingStats,
  type TypingState,
} from "../typing/engine";

export type DailyTypingBlockProps = {
  readonly clock: Clock;
  readonly newSeed: () => number;
  readonly minutes: number;
  readonly languages: readonly Language[];
  readonly weakTargets: readonly WeakTarget[];
  readonly onRunning?: (running: boolean) => void;
};

type Run = {
  readonly plan: DailyTypingPlan;
  readonly startedAt: number;
  readonly index: number;
  readonly typing: TypingState;
  readonly results: readonly DailyTypingItemResult[];
};

/** The short typing block of the daily workout (T33, ADR-T33-1). */
export function DailyTypingBlock({
  clock,
  newSeed,
  minutes,
  languages,
  weakTargets,
  onRunning,
}: DailyTypingBlockProps): ReactNode {
  const [run, setRun] = useState<Run | null>(null);
  const [summary, setSummary] = useState<readonly DailyTypingKindSummary[] | null>(null);
  const [now, setNow] = useState(() => clock.now());
  const box = useRef<HTMLTextAreaElement>(null);
  // Keys can arrive before a render, so they read the run from here.
  const latest = useRef<Run | null>(null);

  const update = (next: Run | null) => {
    latest.current = next;
    setRun(next);
  };

  const stop = (results: readonly DailyTypingItemResult[] | null) => {
    update(null);
    setSummary(results === null ? null : summarizeDailyTyping(results));
    onRunning?.(false);
  };

  const start = () => {
    const plan = buildDailyTypingBlock({ seed: newSeed(), minutes, languages, weakTargets });
    const startedAt = clock.now();
    setNow(startedAt);
    setSummary(null);
    update({ plan, startedAt, index: 0, typing: startTyping(plan.items[0]!.text), results: [] });
    onRunning?.(true);
  };

  const apply = (change: (typing: TypingState) => TypingState) => {
    const current = latest.current;
    // Only a key that lands after the block stopped, in the same tick, sees null.
    /* v8 ignore next */
    if (current === null) return;
    const typing = change(current.typing);
    if (!isFinished(typing)) {
      update({ ...current, typing });
      return;
    }
    const item = current.plan.items[current.index]!;
    const results = [
      ...current.results,
      {
        kind: item.kind,
        typeableChars: typeableLength(item.text),
        keystrokes: typing.keystrokes,
        correct: typing.correct,
        timeMs: typingStats(typing).timeMs,
      },
    ];
    const next = current.plan.items[current.index + 1];
    if (next === undefined) stop(results);
    else update({ ...current, index: next.index, typing: startTyping(next.text), results });
  };

  const typed = (text: string) => {
    apply((typing) => typeText(typing, text.replaceAll("\r", ""), clock.now()));
  };

  const tick = () => {
    const current = latest.current;
    if (current === null) return;
    const at = clock.now();
    // The item being typed when time runs out does not count.
    if (at - current.startedAt >= current.plan.durationMs) stop(current.results);
    else setNow(at);
  };

  // The interval outlives renders, so it calls the latest tick.
  const latestTick = useRef(tick);
  useEffect(() => {
    latestTick.current = tick;
  });

  const running = run !== null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      latestTick.current();
    }, 100);
    return () => {
      clearInterval(id);
    };
  }, [running]);

  if (run === null) {
    return (
      <div className="daily-typing">
        <div className="actions">
          <button type="button" onClick={start}>
            Começar bloco de digitação
          </button>
        </div>
        {summary !== null && (
          <div data-testid="daily-typing-summary">
            {summary.length === 0 ? (
              <p className="muted">Nenhum item concluído.</p>
            ) : (
              <ul>
                {summary.map((row) => (
                  <li key={row.kind} data-testid="daily-typing-summary-row" data-kind={row.kind}>
                    {formatDailyTypingRow(row)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    );
  }

  const item = run.plan.items[run.index]!;
  const itemMarks = marks(run.typing);
  return (
    <div className="daily-typing typing-area">
      <p data-testid="daily-typing-timer">
        {formatDailyTypingClock(run.plan.durationMs - (now - run.startedAt))}
      </p>
      <p className="muted" data-testid="daily-typing-progress">
        {`Item ${String(run.index + 1)}: ${DAILY_TYPING_KIND_LABELS[item.kind]}`}
      </p>
      <textarea
        ref={box}
        className="typing-input"
        aria-label="Digitação do bloco"
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        onChange={(e) => {
          // Dead keys compose first; their text arrives at compositionend.
          if ((e.nativeEvent as InputEvent).isComposing) return;
          const text = e.target.value;
          e.target.value = "";
          typed(text);
        }}
        onCompositionEnd={(e) => {
          const text = e.currentTarget.value;
          e.currentTarget.value = "";
          typed(text);
        }}
        onKeyDown={(e) => {
          switch (e.key) {
            case "Escape":
              e.preventDefault();
              stop(null);
              break;
            case "Enter":
              e.preventDefault();
              apply((typing) => pressEnter(typing, clock.now()));
              break;
            case "Backspace":
              e.preventDefault();
              apply(e.ctrlKey || e.altKey || e.metaKey ? deleteWord : backspace);
              break;
            case "Tab":
              e.preventDefault();
              break;
          }
        }}
      />
      <pre
        className="typing-code"
        data-testid="daily-typing-item"
        data-kind={item.kind}
        data-item-id={item.id}
        onClick={() => {
          box.current?.focus();
        }}
      >
        {[...item.text].map((ch, i) => (
          <span key={i} data-mark={itemMarks[i]} className={`mark-${itemMarks[i]!}`}>
            {ch}
          </span>
        ))}
      </pre>
    </div>
  );
}
