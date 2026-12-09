import { memo, useEffect, useRef, useState, useMemo, type FormEvent, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import { charKinds, type TokenKind } from "../highlight/tokenize";
import { codeEvents, codePaceUnits, traceCode, type KeyTrace } from "../stats/keytrace";
import { detectPlateau } from "../stats/learning";
import { recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import {
  appendTypingResult,
  loadTypingLanguages,
  loadTypingResults,
  saveTypingLanguages,
  typingResultKind,
  type TypingResult,
} from "../storage/typing";
import {
  burstPaceKey,
  codePaceKey,
  loadTypingPace,
  saveConfigTarget,
  saveTypingPace,
  targetForConfig,
  type TypingPaceStore,
} from "../storage/typing-pace";
import {
  burstSummary,
  generateBurst,
  generateCodeSnippet,
  type BurstSnippet,
  type BurstSummary,
  type GeneratedSnippet,
} from "../typing/codegen";
import { LANGUAGE_LABELS, LANGUAGES, type Language } from "../typing/corpus";
import {
  backspace,
  deleteWord,
  isFinished,
  marks,
  pressEnter,
  startTyping,
  typeText,
  typingStats,
  type Mark,
  type TypingState,
} from "../typing/engine";
import {
  evaluatePaceRound,
  ghostCodePosition,
  PACE_GOAL_STEPS,
  type PaceRoundSummary,
} from "../typing/pace";
import { seconds } from "./format";
import { synClass } from "./Highlight";
import { matchTrainingKey } from "./keys";
import { Card } from "./common/Card";
import { ChoiceCard, OptionGroup, Segmented, StartButton, Switch } from "./common/Form";
import { GroupTabs, type GroupTab } from "./common/GroupTabs";
import { PerformanceBlock } from "./common/PerformanceBlock";
import { useRunning } from "./shell/panel";
import { Result } from "./shell/Result";
import { RoundBar } from "./shell/RoundBar";
import { isControl, isField } from "./shell/Shell";
import { useTimer } from "./useTimer";

export type TypingTabId = "text" | "typing" | "typing-weak" | "notebook" | "typing-learn";

export type TypingPhase = "config" | "round";

export const TYPING_TABS: readonly GroupTab<TypingTabId>[] = [
  { id: "text", label: "Texto" },
  { id: "typing", label: "Código" },
  { id: "typing-weak", label: "Pontos fracos" },
  { id: "notebook", label: "Notebook" },
  { id: "typing-learn", label: "Aprender" },
];

export type TypingScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each new snippet. */
  readonly newSeed: () => number;
  readonly onBack: () => void;
  /** Told when a snippet starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Jump to this item's section in Evolução (T23 AC-5). */
  readonly onProgress?: () => void;
  /** Switch to another tab in the Digitação group (T87 AC-6). */
  readonly onSelectTab?: (tab: TypingTabId) => void;
  /** Focus the active group tab on mount after keyboard tab navigation (T87 AC-6). */
  readonly autoFocusTab?: boolean;
};

type Props = TypingScreenProps;

type ActiveSnippet = GeneratedSnippet | BurstSnippet;

/** One snippet or burst being typed. `run` changes on every restart, to refocus the box. */
type Run = {
  readonly languages: readonly Language[];
  readonly burst: boolean;
  readonly seed: number;
  readonly snippet: ActiveSnippet;
  readonly typing: TypingState;
  /** The keys typed so far, for the events of the run (T22). */
  readonly trace: KeyTrace;
  /** Target-pace result once the run finishes (T29). */
  readonly paceSummary: PaceRoundSummary | null;
  /** Per-repetition summary once a Rajada run finishes (T31 AC-5). */
  readonly burstResult: BurstSummary | null;
  readonly run: number;
};

function paceKeyFor(languages: readonly Language[], burst: boolean): string {
  return burst ? burstPaceKey(languages) : codePaceKey(languages);
}

function matchingResults(
  results: readonly TypingResult[],
  languages: readonly Language[],
  burst: boolean,
): TypingResult[] {
  return results.filter(
    (r) => languages.includes(r.language) && (typingResultKind(r.snippetId) === "burst") === burst,
  );
}

function newRun(languages: readonly Language[], burst: boolean, seed: number, run: number): Run {
  const snippet: ActiveSnippet = burst
    ? generateBurst(seed, languages)
    : generateCodeSnippet(seed, languages);
  return {
    languages,
    burst,
    seed,
    snippet,
    typing: startTyping(snippet.text),
    trace: [],
    paceSummary: null,
    burstResult: null,
    run,
  };
}

const LANGUAGE_EXAMPLES: Readonly<Record<Language, string>> = {
  cpp: "for (int i…",
  python: "for x in…",
};

/** Keyboard handler shared by the two-page typing screens (T87 AC-2). */
export function useTwoPageKeys({
  phase,
  canStart,
  finished,
  onStart,
  onExit,
  onPlayAgain,
}: {
  readonly phase: TypingPhase;
  readonly canStart: boolean;
  readonly finished: boolean;
  readonly onStart: () => void;
  readonly onExit: () => void;
  readonly onPlayAgain?: () => void;
}): void {
  const latest = useRef({ phase, canStart, finished, onStart, onExit, onPlayAgain });
  useEffect(() => {
    latest.current = { phase, canStart, finished, onStart, onExit, onPlayAgain };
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
      if (e.key === "Escape") {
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

/** Shared Ritmo option group for TypingScreen, TextTypingScreen and WeakTypingScreen (T87 AC-3). */
export function TypingPaceGroup({
  pace,
  name,
  unitLabel,
  onUpdate,
}: {
  readonly pace: TypingPaceStore;
  readonly name: string;
  readonly unitLabel: "linhas" | "palavras";
  readonly onUpdate: (next: TypingPaceStore) => void;
}): ReactNode {
  return (
    <OptionGroup legend="Ritmo">
      <Switch
        label="Ritmo-alvo"
        hint="Um cursor fantasma anda na velocidade alvo para você acompanhar. O alvo se ajusta depois de cada rodada."
        checked={pace.enabled}
        onChange={(enabled) => {
          onUpdate({ ...pace, enabled });
        }}
      />
      {pace.enabled && (
        <Segmented
          legend="Meta"
          name={name}
          options={PACE_GOAL_STEPS.map((step) => ({
            value: String(step),
            label: `${String(Math.round(step * 100))}%`,
          }))}
          value={String(pace.goal)}
          onChange={(v) => {
            onUpdate({ ...pace, goal: Number(v) });
          }}
          hint={`Quanto das ${unitLabel} certas você quer terminar antes do cursor fantasma. Meta maior deixa o alvo mais lento.`}
        />
      )}
    </OptionGroup>
  );
}

/** Code typing test with generated snippets and Rajada bursts (ADR-T10-1, ADR-T31-1, ADR-T87-1). */
export function TypingScreen({
  clock,
  store,
  newSeed,
  onBack,
  onRunning,
  onProgress,
  onSelectTab,
  autoFocusTab,
}: Props): ReactNode {
  void onBack;
  const [phase, setPhase] = useState<TypingPhase>("config");
  const [current, setCurrent] = useState<Run>(() =>
    newRun(loadTypingLanguages(store), false, newSeed(), 0),
  );
  const [results, setResults] = useState<readonly TypingResult[]>(() => loadTypingResults(store));
  const [pace, setPace] = useState<TypingPaceStore>(() => loadTypingPace(store));
  // The latest run and pace settings, read by event handlers between renders.
  const latest = useRef(current);
  const paceRef = useRef(pace);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (phase === "round") box.current?.focus();
  }, [phase, current.run]);

  const show = (next: Run) => {
    latest.current = next;
    setCurrent(next);
  };

  const updatePace = (nextPace: TypingPaceStore) => {
    paceRef.current = nextPace;
    saveTypingPace(store, nextPace);
    setPace(nextPace);
  };

  const apply = (typing: TypingState) => {
    const run = latest.current;
    if (typing === run.typing) return;
    const t = clock.now();
    setNow(t);
    const trace = traceCode(run.trace, run.typing, typing, t);
    let paceSummary = run.paceSummary;
    let burstResult = run.burstResult;
    if (!isFinished(run.typing) && isFinished(typing)) {
      const stats = typingStats(typing);
      const at = clock.wallTime();
      const paceKey = paceKeyFor(run.languages, run.burst);
      const priorWpms = matchingResults(loadTypingResults(store), run.languages, run.burst).map(
        (r) => r.wpm,
      );
      const curPace = paceRef.current;
      const target = targetForConfig(curPace, paceKey, priorWpms);
      appendTypingResult(store, {
        version: 1,
        snippetId: run.snippet.id,
        language: run.snippet.language,
        seed: run.seed,
        ...stats,
        finishedAt: at,
      });
      const events = codeEvents(trace, {
        at,
        config: run.snippet.language,
        ...(run.burst ? { kc: `typing.idiom.${run.snippet.rule}` } : {}),
        seed: run.seed,
        snippetId: run.snippet.id,
        text: run.snippet.text,
        target,
      });
      recordEvents(store, events, at);
      paceSummary = evaluatePaceRound(
        codePaceUnits(trace, run.snippet.text),
        target,
        stats.accuracy,
        curPace.goal,
      );
      burstResult = run.burst ? burstSummary(events.map((e) => e.timeMs)) : null;
      const nextPace = saveConfigTarget(store, paceKey, paceSummary.nextTarget);
      paceRef.current = nextPace;
      setPace(nextPace);
      setResults(loadTypingResults(store));
    }
    show({ ...run, typing, trace, paceSummary, burstResult });
  };

  const next = (languages = latest.current.languages, burst = latest.current.burst) => {
    show(newRun(languages, burst, newSeed(), latest.current.run + 1));
  };

  const exitToConfig = () => {
    const run = latest.current;
    if (isFinished(run.typing)) {
      next();
    } else {
      show({
        ...run,
        typing: startTyping(run.snippet.text),
        trace: [],
        paceSummary: null,
        burstResult: null,
      });
    }
    box.current?.blur();
    setPhase("config");
  };

  const startRound = () => {
    setPhase("round");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    startRound();
  };

  const toggle = (language: Language) => {
    const checked = latest.current.languages;
    const languages = checked.includes(language)
      ? checked.filter((l) => l !== language)
      : LANGUAGES.filter((l) => l === language || checked.includes(l));
    saveTypingLanguages(store, languages);
    next(languages, latest.current.burst);
  };

  const toggleBurst = (nextBurst: boolean) => {
    next(latest.current.languages, nextBurst);
  };

  const typed = (text: string) => {
    apply(typeText(latest.current.typing, text.replaceAll("\r", ""), clock.now()));
  };

  const { snippet, typing, languages, burst, seed } = current;
  const finished = isFinished(typing);
  const running = phase === "round" && typing.typed.length > 0 && !finished;
  const markCodes = marks(typing)
    .map((m) => MARK_CODES[m])
    .join("");
  const kindCodes = useMemo(
    () =>
      charKinds(snippet.language, snippet.text)
        .map((kind) => KIND_CODES[kind])
        .join(""),
    [snippet.language, snippet.text],
  );
  useRunning(onRunning, phase === "round");
  useTwoPageKeys({
    phase,
    canStart: true,
    finished,
    onStart: startRound,
    onExit: exitToConfig,
    onPlayAgain: () => {
      next();
    },
  });

  const [now, setNow] = useTimer(clock, running);

  const elapsedS =
    typing.startedAt === null
      ? 0
      : Math.floor(Math.max(0, (typing.finishedAt ?? now) - typing.startedAt) / 1000);
  const historyMatched = matchingResults(results, languages, burst);
  const historyScores = historyMatched.map((r) => r.wpm);
  const historyPoints = historyMatched.map((r) => ({ at: r.finishedAt, score: r.wpm }));
  const historyPlateau = detectPlateau(historyPoints);
  const activeTarget = targetForConfig(pace, paceKeyFor(languages, burst), historyScores);
  const ghostPos =
    pace.enabled && typing.startedAt !== null && !finished
      ? ghostCodePosition(snippet.text, Math.max(0, now - typing.startedAt), activeTarget)
      : -1;

  if (phase === "config") {
    return (
      <form className="screen config typing" onSubmit={submit}>
        <GroupTabs
          title="Digitação"
          tabs={TYPING_TABS}
          active="typing"
          onSelect={(tab) => {
            onSelectTab?.(tab);
          }}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted typing-lead">Digite trechos de código de verdade.</p>

        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            <OptionGroup legend="Linguagens (pelo menos uma)">
              <div className="typing-picks">
                {LANGUAGES.map((language) => (
                  <ChoiceCard
                    key={language}
                    label={LANGUAGE_LABELS[language]}
                    example={LANGUAGE_EXAMPLES[language]}
                    checked={languages.includes(language)}
                    disabled={languages.length === 1 && languages.includes(language)}
                    onChange={() => {
                      toggle(language);
                    }}
                  />
                ))}
              </div>
            </OptionGroup>

            <OptionGroup legend="Repetição">
              <div className="typing-picks">
                <ChoiceCard
                  label="Rajada"
                  example="mesmo trecho 5×"
                  checked={burst}
                  onChange={toggleBurst}
                />
              </div>
            </OptionGroup>

            <TypingPaceGroup
              pace={pace}
              name="code-pace-goal"
              unitLabel="linhas"
              onUpdate={updatePace}
            />
          </div>

          <StartButton />
        </Card>

        <PerformanceBlock
          rounds={historyPoints}
          now={clock.wallTime()}
          unit="WPM"
          subtitle="Rodadas com esta mesma configuração."
          plateau={historyPlateau}
          onProgress={onProgress}
          testId="typing-summary"
        />
      </form>
    );
  }

  return (
    <div className="screen typing">
      <div className="typing-area" data-panel="area">
        <RoundBar
          metrics={[
            { label: "tempo", value: `${String(elapsedS)} s`, tone: "accent" },
            { label: "acertos", value: typing.correct },
            ...(pace.enabled && !running
              ? [{ label: "alvo", value: `${String(activeTarget)} WPM`, testId: "pace-target" }]
              : []),
          ]}
        />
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
            const action = matchTrainingKey(e);
            if (action === "exit") {
              e.preventDefault();
              exitToConfig();
              return;
            }
            if (action === "skip" || action === "restart") {
              e.preventDefault();
              next();
              return;
            }
            switch (e.key) {
              case "Enter":
                e.preventDefault();
                apply(pressEnter(latest.current.typing, clock.now()));
                break;
              case "Backspace":
                e.preventDefault();
                apply(
                  e.ctrlKey || e.altKey || e.metaKey
                    ? deleteWord(latest.current.typing)
                    : backspace(latest.current.typing),
                );
                break;
              case "Tab":
                e.preventDefault();
                break;
            }
          }}
        />
        <pre
          className="typing-code"
          data-testid="typing-code"
          data-snippet-id={snippet.id}
          onClick={() => {
            box.current?.focus();
          }}
        >
          {lines(snippet.text).map(({ start, text }) => (
            <Line
              key={start}
              text={text}
              marks={markCodes.slice(start, start + text.length)}
              kinds={kindCodes.slice(start, start + text.length)}
              cursor={!finished ? typing.typed.length - start : -1}
              ghost={ghostPos >= 0 ? ghostPos - start : -1}
            />
          ))}
        </pre>

        {!running && !finished && (
          <p className="muted typing-round-hint">O tempo começa na primeira tecla</p>
        )}

        {finished && (
          <TypingResults
            typing={typing}
            snippet={snippet}
            seed={seed}
            paceSummary={current.paceSummary}
            burstResult={current.burstResult}
            onNext={next}
            onConfigure={exitToConfig}
          />
        )}
      </div>
    </div>
  );
}

const MARK_CODES: Readonly<Record<Mark, string>> = { correct: "c", wrong: "w", pending: "p" };
const MARKS_BY_CODE: Readonly<Record<string, Mark>> = { c: "correct", w: "wrong", p: "pending" };

/** One character per syntax kind, so a line's kinds fit in a memo-friendly string. */
const KIND_CODES: Readonly<Record<TokenKind, string>> = {
  plain: " ",
  keyword: "k",
  type: "t",
  function: "f",
  string: "s",
  number: "n",
  comment: "c",
  preprocessor: "p",
};
const KINDS_BY_CODE: Readonly<Record<string, TokenKind>> = Object.fromEntries(
  Object.entries(KIND_CODES).map(([kind, code]) => [code, kind as TokenKind]),
);

/** The snippet's lines, each with its trailing newline and its offset. */
function lines(text: string): { start: number; text: string }[] {
  const out: { start: number; text: string }[] = [];
  let start = 0;
  for (const line of text.split(/(?<=\n)/)) {
    out.push({ start, text: line });
    start += line.length;
  }
  return out;
}

/**
 * One line of the snippet, one span per character. Memoized on plain
 * strings: a key changes one line, so the others skip rendering.
 */
const Line = memo(function Line({
  text,
  marks,
  kinds,
  cursor,
  ghost,
}: {
  readonly text: string;
  /** One code per character: c(orrect), w(rong) or p(ending). */
  readonly marks: string;
  /** One code per character, see KIND_CODES: the syntax kind of pending text. */
  readonly kinds: string;
  /** Column of the cursor in this line, or outside [0, length) when absent. */
  readonly cursor: number;
  /** Column of the ghost caret in this line, or outside [0, length) when absent. */
  readonly ghost: number;
}): ReactNode {
  return [...text].map((ch, i) => {
    const mark = MARKS_BY_CODE[marks.charAt(i)] ?? "pending";
    const isGhost = i === ghost;
    const classes = [`mark-${mark}`];
    if (ch === " ") classes.push("space");
    if (isGhost) classes.push("ghost-cursor");
    if (i === cursor) classes.push("cursor");
    else if (mark === "pending") {
      const syn = synClass(KINDS_BY_CODE[kinds.charAt(i)] ?? "plain");
      if (syn !== "") classes.push(syn);
    }
    return (
      <span
        key={i}
        data-mark={mark}
        data-ghost={isGhost ? "true" : undefined}
        className={classes.join(" ")}
      >
        {ch === "\n" && mark === "wrong" ? "↵\n" : ch}
      </span>
    );
  });
});

function formatRatio(ratio: number | null): string {
  return ratio === null ? "—" : `${ratio.toFixed(2).replace(".", ",")}×`;
}

function TypingResults({
  typing,
  snippet,
  seed,
  paceSummary,
  burstResult,
  onNext,
  onConfigure,
}: {
  readonly typing: TypingState;
  readonly snippet: ActiveSnippet;
  readonly seed: number;
  readonly paceSummary: PaceRoundSummary | null;
  readonly burstResult: BurstSummary | null;
  readonly onNext: () => void;
  readonly onConfigure: () => void;
}): ReactNode {
  const stats = typingStats(typing);
  return (
    <Result
      headline={
        <>
          <strong data-testid="wpm">{Math.round(stats.wpm)}</strong> WPM
        </>
      }
      pairs={[
        {
          label: "precisão",
          value: `${String(Math.round(stats.accuracy * 100))}%`,
          testId: "accuracy",
        },
        { label: "erros", value: stats.errors, testId: "errors" },
        { label: "tempo", value: seconds(stats.timeMs), testId: "time" },
      ]}
      extra={
        <>
          {burstResult !== null && (
            <div className="burst-result" data-testid="burst-result">
              <ol className="burst-reps" data-testid="burst-reps">
                {burstResult.timesMs.map((ms, i) => (
                  <li key={i} data-testid="burst-rep">
                    <span>{`${String(i + 1)}ª`}</span> {seconds(ms)}
                  </li>
                ))}
              </ol>
              <p className="burst-ratio" data-testid="burst-ratio">
                {`última/primeira: ${formatRatio(burstResult.ratio)}`}
              </p>
            </div>
          )}
          {paceSummary !== null && (
            <p className="pace-result" data-testid="typing-pace-result">
              {`${String(Math.round(paceSummary.onPaceShare * 100))}% das linhas certas no ritmo · alvo ${String(paceSummary.target)} → ${String(paceSummary.nextTarget)} WPM`}
            </p>
          )}
        </>
      }
      seed={
        <>
          trecho <span data-testid="snippet-id">{snippet.id}</span> · seed{" "}
          <span data-testid="typing-seed">{seed}</span>
        </>
      }
      onPlayAgain={() => {
        onNext();
      }}
      actions={
        <button type="button" onClick={onConfigure}>
          Configurar
        </button>
      }
    />
  );
}
