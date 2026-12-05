import {
  memo,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type { Clock } from "../core/clock";
import { textEvents, textPaceUnits, traceText, type KeyTrace } from "../stats/keytrace";
import { recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import {
  appendTextResult,
  loadTextResults,
  loadTextSettings,
  saveTextSettings,
  type TextResult,
} from "../storage/text-typing";
import {
  loadTypingPace,
  saveConfigTarget,
  saveTypingPace,
  targetForConfig,
  textPaceKey,
  type TypingPaceStore,
} from "../storage/typing-pace";
import { evaluatePaceRound, ghostTextPosition, type PaceRoundSummary } from "../typing/pace";
import {
  initialWords,
  parseTextSettings,
  textConfigKey,
  textConfigLabel,
  TIME_LOOKAHEAD,
  TIME_OPTIONS,
  timeLimitMs,
  WORD_COUNT_OPTIONS,
  wordsFrom,
  type TextSettings,
} from "../typing/text";
import {
  appendWords,
  backspaceWord,
  clearWord,
  isWordsFinished,
  startWords,
  tick,
  typeWordsText,
  wordsStats,
  wordView,
  type LetterMark,
  type WordsState,
  type WordStatus,
} from "../typing/words-engine";
import { LIST_SIZES, TEXT_LANGUAGE_LABELS, TEXT_LANGUAGES } from "../typing/words";
import { seconds } from "./format";
import { matchTrainingKey } from "./keys";
import { Card } from "./common/Card";
import { ChoiceCard, OptionGroup, Segmented, StartButton } from "./common/Form";
import { GroupTabs } from "./common/GroupTabs";
import { PerformanceBlock } from "./common/PerformanceBlock";
import {
  TYPING_TABS,
  TypingPaceGroup,
  useTwoPageKeys,
  type TypingPhase,
  type TypingTabId,
} from "./TypingScreen";
import { detectPlateau } from "../stats/learning";
import { useRunning } from "./shell/panel";
import { Result } from "./shell/Result";
import { RoundBar } from "./shell/RoundBar";
import { useTimer } from "./useTimer";

export type TextTypingScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each new text. */
  readonly newSeed: () => number;
  readonly onBack: () => void;
  /** Told when a text starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Jump to this item's section in Evolução (T23 AC-5). */
  readonly onProgress?: () => void;
  /** Switch to another tab in the Digitação group (T87 AC-6). */
  readonly onSelectTab?: (tab: TypingTabId) => void;
  /** Focus the active group tab on mount after keyboard tab navigation (T87 AC-6). */
  readonly autoFocusTab?: boolean;
};

type Props = TextTypingScreenProps;

/** One text being typed. `run` changes on every restart, to refocus the box. */
type Run = {
  readonly settings: TextSettings;
  readonly seed: number;
  readonly state: WordsState;
  /** The keys typed so far, for the events of the run (T22). */
  readonly trace: KeyTrace;
  /** Target-pace result once the run finishes (T29). */
  readonly paceSummary: PaceRoundSummary | null;
  readonly run: number;
};

function startRun(settings: TextSettings, seed: number, run: number): Run {
  const state = startWords(initialWords(seed, settings), {
    lenient: settings.lenientAccents,
    timeLimitMs: timeLimitMs(settings),
  });
  return { settings, seed, state, trace: [], paceSummary: null, run };
}

/** Text typing test, judged word by word (ADR-T12-1, ADR-T87-1). */
export function TextTypingScreen({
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
    startRun(loadTextSettings(store), newSeed(), 0),
  );
  const [results, setResults] = useState<readonly TextResult[]>(() => loadTextResults(store));
  const [pace, setPace] = useState<TypingPaceStore>(() => loadTypingPace(store));
  // The latest run and pace settings, read by event handlers between renders.
  const latest = useRef(current);
  const paceRef = useRef(pace);
  const box = useRef<HTMLTextAreaElement>(null);
  const area = useRef<HTMLDivElement>(null);

  const show = useCallback((next: Run) => {
    latest.current = next;
    setCurrent(next);
  }, []);

  const updatePace = (nextPace: TypingPaceStore) => {
    paceRef.current = nextPace;
    saveTypingPace(store, nextPace);
    setPace(nextPace);
  };

  /**
   * Takes in the state reached at time `t`, recording the round when it ends.
   * Returns false when there was nothing new to take in.
   */
  const commit = useCallback(
    (state: WordsState, t: number) => {
      const run = latest.current;
      if (state === run.state) return false;
      let next = state;
      if (next.timeLimitMs !== null && next.words.length - next.current < TIME_LOOKAHEAD) {
        const more = wordsFrom(run.seed, run.settings, next.words.length, TIME_LOOKAHEAD);
        next = appendWords(next, more);
      }
      const trace = traceText(run.trace, run.state, next, t);
      let paceSummary = run.paceSummary;
      if (!isWordsFinished(run.state) && isWordsFinished(next)) {
        const { correct, incorrect, extra, missed, ...stats } = wordsStats(next);
        const at = clock.wallTime();
        const config = textConfigKey(run.settings);
        const paceKey = textPaceKey(run.settings);
        const priorWpms = loadTextResults(store)
          .filter((r) => r.config === config)
          .map((r) => r.wpm);
        const curPace = paceRef.current;
        const target = targetForConfig(curPace, paceKey, priorWpms);
        appendTextResult(store, {
          version: 1,
          config,
          seed: run.seed,
          wpm: stats.wpm,
          raw: stats.raw,
          accuracy: stats.accuracy,
          chars: { correct, incorrect, extra, missed },
          timeMs: stats.timeMs,
          finishedAt: at,
        });
        const events = textEvents(trace, { at, config, seed: run.seed, words: next.words, target });
        recordEvents(store, events, at);
        paceSummary = evaluatePaceRound(
          textPaceUnits(trace, next.words),
          target,
          stats.accuracy,
          curPace.goal,
        );
        const nextPace = saveConfigTarget(store, paceKey, paceSummary.nextTarget);
        paceRef.current = nextPace;
        setPace(nextPace);
        setResults(loadTextResults(store));
      }
      show({ ...run, state: next, trace, paceSummary });
      return true;
    },
    [clock, show, store],
  );

  const { settings, seed, state } = current;
  const finished = isWordsFinished(state);
  const timed = state.timeLimitMs !== null;
  const running = phase === "round" && state.startedAt !== null && !finished;
  useRunning(onRunning, phase === "round");

  useEffect(() => {
    if (phase === "round") box.current?.focus();
  }, [phase, current.run]);

  // The clock only has to tick while something on screen depends on it.
  const [now, setNow] = useTimer(clock, running, (t) => {
    commit(tick(latest.current.state, t), t);
  });

  const apply = useCallback(
    (state: WordsState) => {
      const t = clock.now();
      if (commit(state, t)) setNow(t);
    },
    [clock, commit, setNow],
  );

  // Touch keyboards may send deletes without a Backspace keydown.
  useEffect(() => {
    const el = box.current;
    if (phase !== "round" || el === null) return;
    const onBeforeInput = (e: InputEvent) => {
      if (e.inputType === "deleteContentBackward") {
        e.preventDefault();
        apply(backspaceWord(latest.current.state));
      } else if (e.inputType === "deleteWordBackward") {
        e.preventDefault();
        apply(clearWord(latest.current.state));
      }
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => {
      el.removeEventListener("beforeinput", onBeforeInput);
    };
  }, [apply, phase, current.run]);

  // Keeps the current word on the second visible line.
  useLayoutEffect(() => {
    const word = area.current?.querySelector<HTMLElement>(".word-current");
    if (area.current && word) {
      area.current.scrollTop = Math.max(0, word.offsetTop - word.offsetHeight);
    }
  });

  const next = (nextSettings = latest.current.settings) => {
    show(startRun(nextSettings, newSeed(), latest.current.run + 1));
  };

  const exitToConfig = () => {
    const run = latest.current;
    if (isWordsFinished(run.state)) {
      next();
    } else {
      show(startRun(run.settings, run.seed, run.run));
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

  /** Applies an option from the form, validated like stored settings. */
  const change = (patch: Readonly<Record<string, unknown>>) => {
    const updated = parseTextSettings({ ...latest.current.settings, ...patch });
    saveTextSettings(store, updated);
    next(updated);
  };

  // One key at a time, so the trace sees every key of a burst.
  const typed = (text: string) => {
    for (const ch of text.replace(/[\r\n]/g, "").normalize("NFC")) {
      apply(typeWordsText(latest.current.state, ch, clock.now()));
    }
  };

  const view = wordView(state);
  const typedInCurrent = [...(state.inputs[state.current] ?? "")].length;
  const configKey = textConfigKey(settings);
  const historyMatched = results.filter((r) => r.config === configKey);
  const historyScores = historyMatched.map((r) => r.wpm);
  const historyPoints = historyMatched.map((r) => ({ at: r.finishedAt, score: r.wpm }));
  const historyPlateau = detectPlateau(historyPoints);
  const activeTarget = targetForConfig(pace, textPaceKey(settings), historyScores);
  const ghost =
    pace.enabled && state.startedAt !== null && !finished
      ? ghostTextPosition(state.words, Math.max(0, now - state.startedAt), activeTarget)
      : null;
  const quote = settings.source === "quote";
  const remainingS = Math.ceil(
    state.startedAt === null || state.timeLimitMs === null
      ? settings.seconds
      : Math.max(0, state.startedAt + state.timeLimitMs - Math.max(now, state.startedAt)) / 1000,
  );
  const elapsedS =
    state.startedAt === null ? 0 : Math.floor(Math.max(0, now - state.startedAt) / 1000);
  const progress = timed
    ? `${String(remainingS)} s`
    : `${String(finished ? state.words.length : state.current)}/${String(state.words.length)}`;

  if (phase === "config") {
    return (
      <form className="screen config text-typing" onSubmit={submit}>
        <GroupTabs
          title="Digitação"
          tabs={TYPING_TABS}
          active="text"
          onSelect={(tab) => {
            onSelectTab?.(tab);
          }}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted typing-lead">
          Digite palavras ou frases o mais rápido e certo que puder.
        </p>

        <Card title="Configuração" className="config-card">
          <div className="fields typing-pairs" data-panel="options">
            <OptionGroup legend="Conteúdo">
              <Segmented
                legend="Tipo"
                name="text-source"
                options={[
                  { value: "words", label: "Palavras" },
                  { value: "quote", label: "Frase" },
                ]}
                value={settings.source}
                onChange={(source) => {
                  change({ source });
                }}
              />
              <Segmented
                legend="Idioma"
                name="text-language"
                options={TEXT_LANGUAGES.map((l) => ({
                  value: l,
                  label: TEXT_LANGUAGE_LABELS[l],
                }))}
                value={settings.language}
                onChange={(language) => {
                  change({ language });
                }}
              />
              {!quote && (
                <Segmented
                  legend="Vocabulário"
                  name="text-list"
                  options={LIST_SIZES.map((size) => ({
                    value: String(size),
                    label: `${String(size)} mais comuns`,
                  }))}
                  value={String(settings.listSize)}
                  onChange={(v) => {
                    change({ listSize: Number(v) });
                  }}
                />
              )}
              <div className="typing-picks">
                {!quote && (
                  <>
                    <ChoiceCard
                      label="Pontuação"
                      example="casa, sim."
                      checked={settings.punctuation}
                      onChange={(punctuation) => {
                        change({ punctuation });
                      }}
                    />
                    <ChoiceCard
                      label="Números"
                      example="dia 42"
                      checked={settings.numbers}
                      onChange={(numbers) => {
                        change({ numbers });
                      }}
                    />
                  </>
                )}
                <ChoiceCard
                  label="Acentos opcionais"
                  example="voce = você"
                  checked={settings.lenientAccents}
                  onChange={(lenientAccents) => {
                    change({ lenientAccents });
                  }}
                />
              </div>
            </OptionGroup>

            <div className="typing-col">
              {!quote && (
                <OptionGroup legend="Duração">
                  <Segmented
                    legend="Terminar por"
                    name="text-mode"
                    options={[
                      { value: "time", label: "Tempo" },
                      { value: "words", label: "Quantidade" },
                    ]}
                    value={settings.mode}
                    onChange={(mode) => {
                      change({ mode });
                    }}
                  />
                  {settings.mode === "time" ? (
                    <Segmented
                      legend="Tempo"
                      name="text-seconds"
                      options={TIME_OPTIONS.map((s) => ({
                        value: String(s),
                        label: s >= 60 ? `${String(s / 60)} min` : `${String(s)} s`,
                      }))}
                      value={String(settings.seconds)}
                      onChange={(v) => {
                        change({ seconds: Number(v) });
                      }}
                    />
                  ) : (
                    <Segmented
                      legend="Palavras"
                      name="text-words"
                      options={WORD_COUNT_OPTIONS.map((n) => ({
                        value: String(n),
                        label: String(n),
                      }))}
                      value={String(settings.wordCount)}
                      onChange={(v) => {
                        change({ wordCount: Number(v) });
                      }}
                    />
                  )}
                </OptionGroup>
              )}

              <TypingPaceGroup
                pace={pace}
                name="text-pace-goal"
                unitLabel="palavras"
                onUpdate={updatePace}
              />
            </div>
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
          testId="text-summary"
        />
      </form>
    );
  }

  return (
    <div className="screen text-typing">
      <div className="text-area" data-panel="area">
        <RoundBar
          metrics={[
            timed
              ? {
                  label: "tempo",
                  value: progress,
                  testId: "text-progress",
                  tone: "accent" as const,
                }
              : {
                  label: "tempo",
                  value: `${String(elapsedS)} s`,
                  tone: "accent" as const,
                },
            timed
              ? { label: "acertos", value: state.current }
              : { label: "acertos", value: progress, testId: "text-progress" },
            ...(pace.enabled && !running
              ? [{ label: "alvo", value: `${String(activeTarget)} WPM`, testId: "pace-target" }]
              : []),
          ]}
        />

        <div className="typing-area">
          <textarea
            ref={box}
            className="typing-input"
            aria-label="Texto digitado"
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
                case "Backspace":
                  e.preventDefault();
                  apply(
                    e.ctrlKey || e.altKey || e.metaKey
                      ? clearWord(latest.current.state)
                      : backspaceWord(latest.current.state),
                  );
                  break;
                case "Tab":
                  e.preventDefault();
                  break;
                case "Enter":
                  e.preventDefault();
                  break;
              }
            }}
          />
          <div
            ref={area}
            className="text-words"
            data-testid="text-words"
            onClick={() => {
              box.current?.focus();
            }}
          >
            {view.map((word, i) => (
              <Word
                key={i}
                index={i}
                status={word.status}
                chars={word.letters.map((l) => l.char).join("")}
                marks={word.letters.map((l) => MARK_CODES[l.mark]).join("")}
                cursor={!finished && i === state.current ? typedInCurrent : -1}
                ghost={ghost !== null && ghost.word === i ? ghost.letter : -1}
              />
            ))}
          </div>
        </div>

        {!running && !finished && (
          <p className="muted typing-round-hint">O tempo começa na primeira tecla</p>
        )}

        {finished && (
          <TextResults
            state={state}
            settings={settings}
            seed={seed}
            paceSummary={current.paceSummary}
            onNext={() => {
              next();
            }}
            onConfigure={exitToConfig}
          />
        )}
      </div>
    </div>
  );
}

const MARK_CODES: Readonly<Record<LetterMark, string>> = {
  correct: "c",
  incorrect: "i",
  extra: "e",
  pending: "p",
};
const MARKS_BY_CODE: Readonly<Record<string, LetterMark>> = {
  c: "correct",
  i: "incorrect",
  e: "extra",
  p: "pending",
};

/**
 * One word, one span per letter. Memoized on plain values: a key changes
 * one word, so the others skip rendering.
 */
const Word = memo(function Word({
  index,
  status,
  chars,
  marks,
  cursor,
  ghost,
}: {
  readonly index: number;
  readonly status: WordStatus;
  readonly chars: string;
  /** One code per letter: c(orrect), i(ncorrect), e(xtra) or p(ending). */
  readonly marks: string;
  /** Letter before which the cursor stands, or -1. */
  readonly cursor: number;
  /** Letter before which the ghost caret stands, `letters.length` for after-word, or -1. */
  readonly ghost: number;
}): ReactNode {
  const letters = [...chars];
  const classes = ["word", `word-${status}`];
  const ghostAfter = ghost === letters.length;
  if (ghostAfter) classes.push("ghost-cursor-after");
  if (cursor === letters.length) classes.push("cursor-after");
  return (
    <span
      className={classes.join(" ")}
      data-word={index}
      data-status={status}
      data-ghost={ghostAfter ? "true" : undefined}
    >
      {letters.map((ch, k) => {
        const mark = MARKS_BY_CODE[marks.charAt(k)] as LetterMark;
        const isGhost = k === ghost;
        return (
          <span
            key={k}
            data-mark={mark}
            data-ghost={isGhost ? "true" : undefined}
            className={`letter-${mark}${isGhost ? " ghost-cursor" : ""}${k === cursor ? " cursor" : ""}`}
          >
            {ch}
          </span>
        );
      })}
    </span>
  );
});

function TextResults({
  state,
  settings,
  seed,
  paceSummary,
  onNext,
  onConfigure,
}: {
  readonly state: WordsState;
  readonly settings: TextSettings;
  readonly seed: number;
  readonly paceSummary: PaceRoundSummary | null;
  readonly onNext: () => void;
  readonly onConfigure: () => void;
}): ReactNode {
  const stats = wordsStats(state);
  const chars = [stats.correct, stats.incorrect, stats.extra, stats.missed].map(String).join("/");
  return (
    <Result
      headline={
        <>
          <strong data-testid="text-wpm">{Math.round(stats.wpm)}</strong> WPM
        </>
      }
      pairs={[
        { label: "bruto", value: Math.round(stats.raw), testId: "text-raw" },
        {
          label: "precisão",
          value: `${String(Math.round(stats.accuracy * 100))}%`,
          testId: "text-accuracy",
        },
        { label: "caracteres", value: chars, testId: "text-chars" },
        { label: "tempo", value: seconds(stats.timeMs), testId: "text-time" },
      ]}
      extra={
        paceSummary !== null && (
          <p className="pace-result" data-testid="text-pace-result">
            {`${String(Math.round(paceSummary.onPaceShare * 100))}% das palavras certas no ritmo · alvo ${String(paceSummary.target)} → ${String(paceSummary.nextTarget)} WPM`}
          </p>
        )
      }
      seed={
        <>
          <span data-testid="text-config">{textConfigLabel(settings)}</span> · seed{" "}
          <span data-testid="text-seed">{seed}</span>
        </>
      }
      onPlayAgain={onNext}
      actions={
        <button type="button" onClick={onConfigure}>
          Configurar
        </button>
      }
    />
  );
}
