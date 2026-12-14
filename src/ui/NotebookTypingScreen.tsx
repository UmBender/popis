import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import { codeEvents, traceCode, type KeyTrace } from "../stats/keytrace";
import { recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import {
  appendNotebookResult,
  CONTEST_START_RESULT_ID,
  loadNotebookResults,
  templateHistory,
  type NotebookResult,
} from "../storage/notebook";
import {
  backspace,
  isFinished,
  marks,
  type Mark,
  pressEnter,
  startTyping,
  typeableLength,
  typeText,
  typingStats,
  type TypingState,
} from "../typing/engine";
import { NOTEBOOK_DATA, type NotebookData, type NotebookTemplate } from "../typing/notebook";
import { notebookParts } from "../typing/notebook/normalize";
import {
  categoriesOf,
  contestStart,
  pickSlowest,
  plainLatex,
  searchTemplates,
  templatesOf,
} from "../typing/notebook/plan";
import type { NotebookEdition } from "../typing/notebook/types";
import { Card } from "./common/Card";
import { Segmented } from "./common/Form";
import { GroupTabs } from "./common/GroupTabs";
import { seconds } from "./format";
import { matchTrainingKey } from "./keys";
import { useRunning } from "./shell/panel";
import { Result } from "./shell/Result";
import { RoundBar } from "./shell/RoundBar";
import { TYPING_TABS, type TypingTabId } from "./TypingScreen";
import { useTimer } from "./useTimer";

export type NotebookTypingScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each random pick ("Treinar os mais lentos"). */
  readonly newSeed: () => number;
  /** The templates; the committed notebook data by default. */
  readonly data?: NotebookData;
  readonly onBack: () => void;
  /** Told when a template starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Jump to this item's section in Evolução. */
  readonly onProgress?: () => void;
  /** Switch to another tab in the Digitação group (T87 AC-6). */
  readonly onSelectTab?: (tab: TypingTabId) => void;
  /** Focus the active group tab on mount after keyboard tab navigation (T87 AC-6). */
  readonly autoFocusTab?: boolean;
};

/** One part of one template, typed on its own. */
type Step = {
  readonly template: NotebookTemplate;
  readonly partIndex: number;
  readonly partCount: number;
  readonly text: string;
  /** Lines of the template before this part. */
  readonly lineOffset: number;
};

type StepStats = {
  readonly templateId: string;
  readonly timeMs: number;
  readonly length: number;
  readonly keystrokes: number;
  readonly correct: number;
};

type WorstLine = { readonly key: string; readonly text: string; readonly count: number };

type Session = {
  readonly contest: boolean;
  readonly seed: number;
  readonly steps: readonly Step[];
  readonly index: number;
  readonly typing: TypingState;
  readonly trace: KeyTrace;
  readonly finished: readonly StepStats[];
  readonly worst: readonly WorstLine[];
  readonly done: boolean;
};

const MAX_WORST_LINES = 5;

function stepsOf(templates: readonly NotebookTemplate[]): Step[] {
  return templates.flatMap((template) => {
    const parts = notebookParts(template.code);
    let lineOffset = 0;
    return parts.map((text, partIndex): Step => {
      const step = { template, partIndex, partCount: parts.length, text, lineOffset };
      lineOffset += text.split("\n").length;
      return step;
    });
  });
}

function newSession(templates: readonly NotebookTemplate[], contest: boolean, seed: number) {
  const steps = stepsOf(templates);
  return {
    contest,
    seed,
    steps,
    index: 0,
    typing: startTyping(steps[0]?.text ?? ""),
    trace: [],
    finished: [],
    worst: [],
    done: false,
  } satisfies Session;
}

/** Totals of some typed parts as a result to store. */
function resultOf(templateId: string, parts: readonly StepStats[], at: number): NotebookResult {
  const timeMs = parts.reduce((a, p) => a + p.timeMs, 0);
  const length = parts.reduce((a, p) => a + p.length, 0);
  const keystrokes = parts.reduce((a, p) => a + p.keystrokes, 0);
  const correct = parts.reduce((a, p) => a + p.correct, 0);
  return {
    version: 1,
    templateId,
    cpm: timeMs > 0 ? (length * 60_000) / timeMs : 0,
    accuracy: keystrokes > 0 ? correct / keystrokes : 1,
    errors: keystrokes - correct,
    timeMs,
    finishedAt: at,
  };
}

/** Wrong keys per line of the step, as lines of the whole template. */
function wrongLines(step: Step, trace: KeyTrace): WorstLine[] {
  const counts = new Map<number, number>();
  for (const stamp of trace) {
    if (!stamp.ok) counts.set(stamp.unit, (counts.get(stamp.unit) ?? 0) + 1);
  }
  const lines = step.text.split("\n");
  return [...counts].map(([unit, count]) => ({
    key: `${step.template.id}:${String(step.lineOffset + unit)}`,
    text: (lines[unit] ?? "").trim(),
    count,
  }));
}

/** Typing of the team's notebook templates (ADR-T48-1). */
export function NotebookTypingScreen({
  clock,
  store,
  newSeed,
  data = NOTEBOOK_DATA,
  onRunning,
  onSelectTab,
  autoFocusTab,
}: NotebookTypingScreenProps): ReactNode {
  const [edition, setEdition] = useState<NotebookEdition>("core");
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [openCategories, setOpenCategories] = useState<ReadonlySet<string>>(() => new Set());
  const [results, setResults] = useState<readonly NotebookResult[]>(() =>
    loadNotebookResults(store),
  );
  const [session, setSession] = useState<Session | null>(null);
  const latest = useRef<Session | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  const listed = useMemo(() => templatesOf(data.templates, edition), [data, edition]);
  const categories = useMemo(() => categoriesOf(listed), [listed]);
  const activeCategory = categories.includes(category) ? category : "";
  const autoExpanded = activeCategory !== "" || query.trim() !== "";
  const visible = useMemo(
    () =>
      searchTemplates(
        activeCategory === "" ? listed : listed.filter((t) => t.category === activeCategory),
        query,
      ),
    [listed, activeCategory, query],
  );
  const groups = useMemo(() => {
    const byCategory = new Map<string, NotebookTemplate[]>();
    for (const t of visible) {
      const bucket = byCategory.get(t.category);
      if (bucket !== undefined) bucket.push(t);
      else byCategory.set(t.category, [t]);
    }
    return categories.flatMap((c) => {
      const items = byCategory.get(c);
      return items !== undefined && items.length > 0 ? [{ category: c, items }] : [];
    });
  }, [categories, visible]);

  const show = (next: Session | null) => {
    latest.current = next;
    setSession(next);
  };

  const start = (templates: readonly NotebookTemplate[], contest = false) => {
    show(newSession(templates, contest, newSeed()));
  };

  const startContest = () => {
    start(contestStart(data.templates), true);
  };

  const startSlowest = () => {
    const pick = pickSlowest(results, listed, newSeed());
    if (pick !== null) start([pick]);
  };

  const restart = () => {
    const run = latest.current as Session;
    const templates = [...new Map(run.steps.map((s) => [s.template.id, s.template])).values()];
    start(templates, run.contest);
  };

  const exitToList = () => {
    box.current?.blur();
    show(null);
  };

  const apply = (typing: TypingState) => {
    const run = latest.current;
    if (run === null || run.done || typing === run.typing) return;
    const step = run.steps[run.index] as Step;
    const t = clock.now();
    setNow(t);
    const trace = traceCode(run.trace, run.typing, typing, t);
    if (isFinished(run.typing) || !isFinished(typing)) {
      show({ ...run, typing, trace });
      return;
    }
    const at = clock.wallTime();
    const stats = typingStats(typing);
    const stepStats: StepStats = {
      templateId: step.template.id,
      timeMs: stats.timeMs,
      length: typeableLength(step.text),
      keystrokes: typing.keystrokes,
      correct: typing.correct,
    };
    const events = codeEvents(trace, {
      at,
      config: "notebook",
      kc: `typing.notebook.${step.template.id}`,
      seed: run.seed,
      snippetId: step.template.id,
    }).map((e) => ({
      ...e,
      drill: "typing.notebook" as const,
      extra: { ...e.extra, i: e.extra.i + step.lineOffset },
    }));
    recordEvents(store, events, at);

    const finished = [...run.finished, stepStats];
    // Each line of a template is in one step only, so the keys never repeat.
    const worst = [...run.worst, ...wrongLines(step, trace)];
    if (step.partIndex === step.partCount - 1) {
      appendNotebookResult(
        store,
        resultOf(
          step.template.id,
          finished.filter((s) => s.templateId === step.template.id),
          at,
        ),
      );
    }
    const last = run.index === run.steps.length - 1;
    if (last && run.contest) {
      appendNotebookResult(store, resultOf(CONTEST_START_RESULT_ID, finished, at));
    }
    setResults(loadNotebookResults(store));
    if (last) {
      show({ ...run, typing, trace, finished, worst, done: true });
      return;
    }
    const nextStep = run.steps[run.index + 1] as Step;
    show({
      ...run,
      index: run.index + 1,
      typing: startTyping(nextStep.text),
      trace: [],
      finished,
      worst,
    });
  };

  const typed = (text: string) => {
    const run = latest.current;
    if (run !== null) apply(typeText(run.typing, text.replaceAll("\r", ""), clock.now()));
  };

  const inRound = session !== null;
  const step = session?.steps[session.index];
  const running =
    session !== null && !session.done && session.typing.typed.length > 0 && step !== undefined;
  const [now, setNow] = useTimer(clock, running);
  useRunning(onRunning, inRound && !session.done);

  useEffect(() => {
    if (inRound) box.current?.focus();
  }, [inRound, session?.index]);

  if (session === null || step === undefined) {
    const slowestDisabled = pickSlowest(results, listed, 0) === null;
    return (
      <div className="screen config typing">
        <GroupTabs
          title="Digitação"
          tabs={TYPING_TABS}
          active="notebook"
          onSelect={(tab) => {
            onSelectTab?.(tab);
          }}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted typing-lead" data-testid="notebook-credit">
          Templates do GEMPRO Notebook ·{" "}
          <a href={data.source.repository} target="_blank" rel="noreferrer">
            {data.source.repository.replace("https://github.com/", "")}
          </a>{" "}
          · commit {data.source.commit.slice(0, 7)}
        </p>

        <Card title="Notebook" className="config-card">
          <div className="fields" data-panel="options">
            <Segmented
              legend="Edição"
              name="notebook-edition"
              options={[
                { value: "core", label: "Core" },
                { value: "extended", label: "Extended" },
              ]}
              value={edition}
              onChange={(next) => {
                setEdition(next);
                setOpenCategories(new Set());
              }}
            />
            <label>
              Categoria{" "}
              <select
                value={activeCategory}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setOpenCategories(new Set());
                }}
              >
                <option value="">Todas</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <input
              type="search"
              aria-label="Buscar template"
              placeholder="Buscar template"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpenCategories(new Set());
              }}
            />
          </div>
          <div className="actions">
            <button type="button" className="primary" onClick={startContest}>
              Início de prova
            </button>
            <button type="button" disabled={slowestDisabled} onClick={startSlowest}>
              Treinar os mais lentos
            </button>
          </div>
        </Card>

        <div className="notebook-groups" data-testid="notebook-list">
          {groups.map(({ category: groupCategory, items }) => {
            const isOpen = autoExpanded || openCategories.has(groupCategory);
            return (
              <details
                key={groupCategory}
                className="notebook-group"
                data-category={groupCategory}
                open={isOpen}
                onToggle={(e) => {
                  if (autoExpanded) return;
                  const nextOpen = e.currentTarget.open;
                  setOpenCategories((prev) => {
                    if (prev.has(groupCategory) === nextOpen) return prev;
                    const next = new Set(prev);
                    if (nextOpen) next.add(groupCategory);
                    else next.delete(groupCategory);
                    return next;
                  });
                }}
              >
                <summary className="notebook-group-summary">
                  {`${groupCategory} (${String(items.length)})`}
                </summary>
                <ul className="notebook-list">
                  {items.map((t) => {
                    const history = templateHistory(results, t.id);
                    return (
                      <li key={t.id}>
                        <button
                          type="button"
                          className="notebook-item"
                          data-template-id={t.id}
                          onClick={() => {
                            start([t]);
                          }}
                        >
                          <strong>{plainLatex(t.title)}</strong>
                          {t.summary !== "" && (
                            <span className="muted"> {plainLatex(t.summary)}</span>
                          )}
                          {history.bestMs !== null && (
                            <>
                              {" "}
                              <span
                                data-testid="template-best"
                                data-trend={history.trend ?? undefined}
                              >
                                {seconds(history.bestMs)}
                              </span>
                              {history.trend !== null && (
                                <span aria-hidden="true">
                                  {history.trend === "faster"
                                    ? " ↓"
                                    : history.trend === "slower"
                                      ? " ↑"
                                      : " →"}
                                </span>
                              )}
                            </>
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </details>
            );
          })}
        </div>
      </div>
    );
  }

  const { typing, done } = session;
  const markCodes = marks(typing).map((m) => MARK_CODES[m]);
  const elapsedS =
    typing.startedAt === null
      ? 0
      : Math.floor(Math.max(0, (typing.finishedAt ?? now) - typing.startedAt) / 1000);
  const total = resultOf("", session.finished, 0);
  const showStats = done ? total : null;

  return (
    <div className="screen typing">
      <div className="typing-area" data-panel="area">
        <RoundBar
          metrics={[
            { label: "tempo", value: `${String(elapsedS)} s`, tone: "accent" },
            { label: "acertos", value: typing.correct },
          ]}
        />
        {session.contest && (
          <p className="muted" data-testid="notebook-step">
            {`Passo ${String(templateNumber(session))} de ${String(contestCount(session))} · ${plainLatex(step.template.title)}`}
          </p>
        )}
        {step.partCount > 1 && (
          <p className="muted" data-testid="notebook-part">
            {`Parte ${String(step.partIndex + 1)} de ${String(step.partCount)}`}
          </p>
        )}
        <textarea
          ref={box}
          className="typing-input"
          aria-label="Código digitado"
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(e) => {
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
            const action = matchTrainingKey(e);
            if (action === "exit") {
              e.preventDefault();
              exitToList();
              return;
            }
            if (action === "skip" || action === "restart") {
              e.preventDefault();
              restart();
              return;
            }
            const run = latest.current as Session;
            switch (e.key) {
              case "Enter":
                e.preventDefault();
                apply(pressEnter(run.typing, clock.now()));
                break;
              case "Backspace":
                e.preventDefault();
                apply(backspace(run.typing));
                break;
              case "Tab":
                e.preventDefault();
                break;
            }
          }}
        />
        <pre
          className="typing-code"
          data-testid="notebook-code"
          data-template-id={step.template.id}
          onClick={() => {
            box.current?.focus();
          }}
        >
          {lineStarts(step.text).map(({ start, text }) => (
            <CodeLine
              key={start}
              text={text}
              marks={markCodes.slice(start, start + text.length).join("")}
              cursor={!done ? typing.typed.length - start : -1}
            />
          ))}
        </pre>

        {!running && !done && (
          <p className="muted typing-round-hint">O tempo começa na primeira tecla</p>
        )}

        {showStats !== null && (
          <Result
            headline={
              <>
                <strong data-testid="cpm">{Math.round(showStats.cpm)}</strong> CPM
              </>
            }
            pairs={[
              {
                label: "precisão",
                value: `${String(Math.round(showStats.accuracy * 100))}%`,
                testId: "accuracy",
              },
              { label: "erros", value: showStats.errors, testId: "errors" },
              { label: "tempo", value: seconds(showStats.timeMs), testId: "time" },
            ]}
            worst={
              session.worst.length > 0 ? (
                <ol className="worst-lines" data-testid="worst-lines">
                  {[...session.worst]
                    .sort((a, b) => b.count - a.count)
                    .slice(0, MAX_WORST_LINES)
                    .map((w) => (
                      <li key={w.key}>
                        <code>{w.text}</code> · {w.count}
                      </li>
                    ))}
                </ol>
              ) : undefined
            }
            seed={<>{session.contest ? "Início de prova" : step.template.id}</>}
            onPlayAgain={restart}
            actions={
              <button type="button" onClick={exitToList}>
                Voltar à lista
              </button>
            }
          />
        )}
      </div>
    </div>
  );
}

/** Position, among the templates of a contest session, of the current one. */
function templateNumber(session: Session): number {
  const ids = [...new Set(session.steps.map((s) => s.template.id))];
  return ids.indexOf((session.steps[session.index] as Step).template.id) + 1;
}

function contestCount(session: Session): number {
  return new Set(session.steps.map((s) => s.template.id)).size;
}

const MARK_CODES: Readonly<Record<Mark, string>> = { correct: "c", wrong: "w", pending: "p" };
const MARKS_BY_CODE: Readonly<Record<string, Mark>> = { c: "correct", w: "wrong", p: "pending" };

/** The text's lines, each with its trailing newline and its offset. */
function lineStarts(text: string): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  let start = 0;
  for (const line of text.split(/(?<=\n)/)) {
    out.push({ start, text: line });
    start += line.length;
  }
  return out;
}

/** One line, one span per character; memoized so a key renders only its own line. */
const CodeLine = memo(function CodeLine({
  text,
  marks: codes,
  cursor,
}: {
  readonly text: string;
  /** One code per character: c(orrect), w(rong) or p(ending). */
  readonly marks: string;
  /** Column of the cursor in this line, or outside [0, length) when absent. */
  readonly cursor: number;
}): ReactNode {
  // Runs of characters with the same look share one span (the cursor has its own).
  const runs: { classes: string; mark: Mark; text: string }[] = [];
  [...text].forEach((ch, i) => {
    const mark = MARKS_BY_CODE[codes.charAt(i)] ?? "pending";
    const classes = [`mark-${mark}`];
    if (ch === " " && mark === "wrong") classes.push("space");
    if (i === cursor) classes.push("cursor");
    const shown = ch === "\n" && mark === "wrong" ? "↵\n" : ch;
    const last = runs[runs.length - 1];
    const joined = classes.join(" ");
    if (last !== undefined && last.classes === joined && i !== cursor) last.text += shown;
    else runs.push({ classes: joined, mark, text: shown });
  });
  return runs.map((run, i) => (
    <span key={i} data-mark={run.mark} className={run.classes}>
      {run.text}
    </span>
  ));
});
