import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type { Clock } from "../../core/clock";
import {
  evaluateRegexItem,
  judgeRegexSubmission,
  type CasarEval,
  type ExtrairEval,
  type LerEval,
  type TrocarEval,
} from "../../regex/check";
import { REGEX_DIALECTS, REGEX_DIALECT_LABELS, type RegexDialect } from "../../regex/compile";
import { REGEX_LESSONS, regexLessonForToken } from "../../regex/curriculum";
import {
  isRegexLevel,
  REGEX_LEVEL_NAMES,
  REGEX_LEVEL_TIP_ITEMS,
  REGEX_LEVELS,
  type RegexLevel,
  type RegexSelection,
} from "../../regex/levels";
import {
  advanceSkippedRegexItem,
  isRegexRoundFinished,
  recordRegexAttempt,
  REGEX_ROUND_LENGTH,
  regexElapsedMs,
  regexPracticeEvents,
  regexRoundStats,
  revealSkipRegexItem,
  startRegexRound,
  touchRegexRound,
  type RegexRound,
} from "../../regex/round";
import { REGEX_KIND_LABELS, type RegexItem, type RegexItemKind } from "../../regex/types";
import {
  chooseNextLevel,
  defaultLevelRatings,
  INITIAL_ELO,
  replayElo,
  TARGET_ACCURACY_STEPS,
} from "../../stats/elo";
import type { TrainingEvent } from "../../stats/event";
import { kcStats } from "../../stats/kc";
import { detectPlateau } from "../../stats/learning";
import { recommendForDrill } from "../../stats/recommend";
import {
  loadAdaptiveSettings,
  saveAdaptiveSettings,
  type AdaptiveSettings,
} from "../../storage/adaptive";
import { loadEvents, recordEvents } from "../../storage/events";
import type { KeyValueStore } from "../../storage/history";
import {
  appendRegexResult,
  loadRegexResults,
  loadRegexSettings,
  parseRegexSettings,
  saveRegexSettings,
  type RegexRoundResult,
  type RegexSettings,
} from "../../storage/regex";
import { Card } from "../common/Card";
import { Segmented, StartButton, Switch } from "../common/Form";
import { GroupTabs } from "../common/GroupTabs";
import { LevelPicker, type LevelOption } from "../common/LevelPicker";
import { PerformanceBlock } from "../common/PerformanceBlock";
import { skillLabel } from "../format";
import { matchTrainingKey } from "../keys";
import { REGEX_TABS, type RegexDrill } from "../RegexScreen";
import { CommandList } from "../shell/CommandList";
import { Reference, useRunning, useTwoPageKeys } from "../shell/panel";
import { Result } from "../shell/Result";
import { RoundBar } from "../shell/RoundBar";
import { CasarLines, ExtrairLines, LerLines, TrocarLines } from "./MatchLines";
import { useFrameValue } from "./useFrameValue";

const TICK_MS = 100;

export type RegexPracticeFocus = {
  readonly title: string;
  readonly dialect: RegexDialect;
  readonly kinds: readonly RegexItemKind[];
};

export type PracticeDrillProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onProgress?: (sectionId: "regex-practice") => void;
  readonly practiceFocus?: RegexPracticeFocus | null;
  readonly onExitPractice?: () => void;
  readonly onSelectTab?: (tab: RegexDrill) => void;
  readonly autoFocusTab?: boolean;
};

type Run = {
  readonly settings: RegexSettings;
  readonly round: RegexRound;
  readonly run: number;
  readonly focused: boolean;
};

function newRun(
  settings: RegexSettings,
  practiceFocus: RegexPracticeFocus | null | undefined,
  seed: number,
  run: number,
): Run {
  const focused = practiceFocus != null;
  return {
    settings,
    round: startRegexRound(
      focused
        ? { seed, dialect: practiceFocus.dialect, kinds: practiceFocus.kinds }
        : { seed, dialect: settings.dialect, level: settings.level },
    ),
    run,
    focused,
  };
}

const formatSec = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

export function canonicalDisplay(item: RegexItem): string {
  if (item.kind === "trocar") {
    return `${item.canonical}  →  ${item.canonicalReplacement === "" ? "(vazio)" : item.canonicalReplacement}`;
  }
  return item.canonical;
}

function emptySelection(item: RegexItem): boolean[] {
  return item.kind === "ler" ? item.lines.map(() => false) : [];
}

/** Regex Prática screen: live-highlighted 5-item round with stopwatch (T45 AC-5, ADR-T90-1, ADR-T100-1). */
export function PracticeDrill({
  clock,
  store,
  newSeed,
  onBack,
  onRunning,
  onLearn,
  onProgress,
  practiceFocus,
  onExitPractice,
  onSelectTab,
  autoFocusTab,
}: PracticeDrillProps): ReactNode {
  void onBack;
  const [phase, setPhase] = useState<"config" | "round">("config");
  const [current, setCurrent] = useState<Run>(() =>
    newRun(loadRegexSettings(store), practiceFocus, newSeed(), 0),
  );
  const [results, setResults] = useState<readonly RegexRoundResult[]>(() =>
    loadRegexResults(store),
  );
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));
  const [regexEvents, setRegexEvents] = useState<readonly TrainingEvent[]>(() =>
    loadEvents(store).filter((e) => e.drill === "regex.practice"),
  );
  const [pattern, setPattern] = useState("");
  const [replacement, setReplacement] = useState("");
  const [selected, setSelected] = useState<boolean[]>(() =>
    emptySelection(current.round.items[0]!),
  );
  const [feedback, setFeedback] = useState<string | null>(null);
  const [now, setNow] = useState(() => clock.now());

  const latest = useRef(current);
  const inputRef = useRef<HTMLInputElement>(null);

  const updateAdaptive = (patch: Partial<AdaptiveSettings>) => {
    const next: AdaptiveSettings = { ...adaptive, ...patch };
    saveAdaptiveSettings(store, next);
    setAdaptive(next);
  };

  const show = useCallback((next: Run) => {
    latest.current = next;
    setCurrent(next);
  }, []);

  const resetInputs = useCallback((item: RegexItem) => {
    setPattern("");
    setReplacement("");
    setSelected(emptySelection(item));
    setFeedback(null);
  }, []);

  const apply = useCallback(
    (round: RegexRound) => {
      const run = latest.current;
      let nextSettings = run.settings;
      if (!isRegexRoundFinished(run.round) && isRegexRoundFinished(round) && !run.focused) {
        const stats = regexRoundStats(round);
        const at = clock.wallTime();
        appendRegexResult(store, {
          version: 2,
          dialect: round.config.dialect,
          level: run.settings.level,
          seed: round.config.seed,
          correct: stats.correct,
          skipped: stats.skipped,
          attempts: stats.totalAttempts,
          timeMs: stats.totalTimeMs,
          finishedAt: at,
        });
        recordEvents(store, regexPracticeEvents(round, at), at);
        const nextEvents = loadEvents(store).filter((e) => e.drill === "regex.practice");
        const curAdaptive = loadAdaptiveSettings(store);
        if (curAdaptive.autoLevel["regex-practice"] && isRegexLevel(round.config.level)) {
          const elo = replayElo(nextEvents, at);
          const vals = Object.values(elo.users).map((u) => u.rating);
          const userRating =
            vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : INITIAL_ELO;
          const nextLevel = chooseNextLevel({
            currentLevel: round.config.level,
            userRating,
            levelRatings: defaultLevelRatings(REGEX_LEVELS.length),
            targetAccuracy: curAdaptive.targetAccuracy,
          }) as RegexLevel;
          if (nextLevel !== run.settings.level) {
            nextSettings = { ...run.settings, level: nextLevel };
            saveRegexSettings(store, nextSettings);
          }
        }
        setResults(loadRegexResults(store));
        setRegexEvents(nextEvents);
      }
      if (round.index !== run.round.index && !isRegexRoundFinished(round)) {
        resetInputs(round.items[round.index]!);
      }
      show({ ...run, settings: nextSettings, round });
    },
    [clock, resetInputs, show, store],
  );

  const { settings, round } = current;
  const finished = isRegexRoundFinished(round);
  const running = phase === "round" && round.startedAt !== null && !finished;
  const item = round.items[round.index]!;
  useRunning(onRunning, phase === "round");

  useEffect(() => {
    if (phase === "round" && !finished && item.kind !== "ler") inputRef.current?.focus();
  }, [phase, current.run, round.index, finished, item.kind]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setNow(clock.now());
    }, TICK_MS);
    return () => {
      clearInterval(id);
    };
  }, [clock, running]);

  const prevFocus = useRef(practiceFocus);
  useEffect(() => {
    if (prevFocus.current === practiceFocus) return;
    prevFocus.current = practiceFocus;
    const next = newRun(latest.current.settings, practiceFocus, newSeed(), latest.current.run + 1);
    setNow(clock.now());
    resetInputs(next.round.items[0]!);
    show(next);
  }, [practiceFocus, clock, newSeed, resetInputs, show]);

  const restart = useCallback(
    (nextSettings = latest.current.settings) => {
      const next = newRun(nextSettings, practiceFocus, newSeed(), latest.current.run + 1);
      setNow(clock.now());
      resetInputs(next.round.items[0]!);
      show(next);
    },
    [clock, newSeed, practiceFocus, resetInputs, show],
  );

  const exitToConfig = useCallback(() => {
    const run = latest.current;
    const nextSeedVal = isRegexRoundFinished(run.round) ? newSeed() : run.round.config.seed;
    const reset = newRun(run.settings, practiceFocus, nextSeedVal, run.run + 1);
    setNow(clock.now());
    resetInputs(reset.round.items[0]!);
    show(reset);
    inputRef.current?.blur();
    setPhase("config");
  }, [clock, newSeed, practiceFocus, resetInputs, show]);

  const startRound = useCallback(() => {
    setNow(clock.now());
    setPhase("round");
  }, [clock]);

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
      restart();
    },
  });

  const change = (patch: Readonly<Record<string, unknown>>) => {
    const updated = parseRegexSettings({ ...latest.current.settings, ...patch });
    saveRegexSettings(store, updated);
    restart(updated);
  };

  const touch = () => {
    if (latest.current.round.startedAt !== null) return;
    const t = clock.now();
    setNow(t);
    apply(touchRegexRound(latest.current.round, t));
  };

  const liveInput = useFrameValue({ pattern, replacement });
  const idle = !round.skippedCurrent && liveInput.pattern.length === 0;

  const liveEval = useMemo(() => {
    if (round.skippedCurrent) {
      return evaluateRegexItem(item, {
        pattern: item.kind === "ler" ? item.pattern : item.canonical,
        replacement: item.kind === "trocar" ? item.canonicalReplacement : "",
        selected,
      });
    }
    if (item.kind !== "ler" && idle) return null;
    return evaluateRegexItem(item, {
      pattern: liveInput.pattern,
      replacement: liveInput.replacement,
      selected,
    });
  }, [idle, item, liveInput.pattern, liveInput.replacement, round.skippedCurrent, selected]);

  const liveError =
    !round.skippedCurrent && liveEval !== null && !liveEval.ok ? liveEval.error : null;

  const advanceSkip = () => {
    const t = clock.now();
    setNow(t);
    apply(advanceSkippedRegexItem(latest.current.round, t));
  };

  const skipCurrent = () => {
    const cur = latest.current.round;
    const t = clock.now();
    setNow(t);
    if (cur.skippedCurrent) {
      apply(advanceSkippedRegexItem(cur, t));
      return;
    }
    setFeedback(null);
    apply(revealSkipRegexItem(cur, t));
  };

  const submitCurrent = () => {
    const cur = latest.current.round;
    if (cur.skippedCurrent) {
      advanceSkip();
      return;
    }
    const active = cur.items[cur.index]!;
    if (active.kind !== "ler" && pattern.length === 0) return;
    const t = clock.now();
    setNow(t);
    const verdict = judgeRegexSubmission(active, { pattern, replacement, selected });
    setFeedback(verdict.feedback);
    apply(recordRegexAttempt(cur, verdict.passed, t));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const action = matchTrainingKey(e.nativeEvent);
    if (action === "skip") {
      e.preventDefault();
      skipCurrent();
      return;
    }
    if (action === "restart") {
      e.preventDefault();
      restart();
      return;
    }
    if (action === "exit") {
      e.preventDefault();
      exitToConfig();
      return;
    }
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      submitCurrent();
    }
  };

  const dialectResults = useMemo(
    () => results.filter((r) => r.dialect === settings.dialect && r.level === settings.level),
    [results, settings.dialect, settings.level],
  );
  const completePoints = useMemo(
    () =>
      dialectResults
        .filter((r) => r.correct === REGEX_ROUND_LENGTH)
        .map((r) => ({ at: r.finishedAt, score: r.timeMs / 1000 })),
    [dialectResults],
  );
  const incompleteCount = useMemo(
    () => dialectResults.filter((r) => r.correct < REGEX_ROUND_LENGTH).length,
    [dialectResults],
  );
  const historyScores = useMemo(() => dialectResults.map((r) => r.correct), [dialectResults]);
  const elapsedS = Math.floor(regexElapsedMs(round, now) / 1000);
  const stats = useMemo(() => (finished ? regexRoundStats(round) : null), [finished, round]);
  const best = historyScores.length > 0 ? Math.max(...historyScores) : (stats?.correct ?? 0);

  const historyPlateau = useMemo(() => detectPlateau(completePoints), [completePoints]);
  const regexRecs = useMemo(
    () =>
      recommendForDrill({
        drillId: "regex-practice",
        isVim: false,
        plateau: historyPlateau,
        events: regexEvents,
        kcs: kcStats(regexEvents),
        now: clock.wallTime(),
        labelOfKc: skillLabel,
      }),
    [clock, historyPlateau, regexEvents],
  );

  const levelOptions: readonly LevelOption<RegexSelection>[] = useMemo(
    () => [
      ...REGEX_LEVELS.map((level) => ({
        value: level,
        label: `${String(level)} · ${REGEX_LEVEL_NAMES[level]}`,
        tipTitle: level === 1 ? "O nível 1 tem" : `O nível ${String(level)} acrescenta`,
        items: REGEX_LEVEL_TIP_ITEMS[level],
      })),
      {
        value: "all",
        label: "Todos",
        tipTitle: "Todas as 31 famílias",
        items: [{ text: "As 31 famílias de casar, ler, extrair e trocar com a mesma chance." }],
      },
    ],
    [],
  );

  const quickRefEntries = useMemo(
    () =>
      REGEX_LESSONS.flatMap((lesson) => lesson.tokens)
        .filter((t, i, arr) => arr.findIndex((x) => x.syntax === t.syntax) === i)
        .slice(0, 14)
        .map((token) => ({
          keys: token.syntax,
          text: token.desc,
          lessonId: regexLessonForToken(token.syntax)?.id,
        })),
    [],
  );

  if (phase === "config") {
    const isAll = settings.level === "all";
    const autoOn = !isAll && adaptive.autoLevel["regex-practice"];
    return (
      <form className="screen config regex" onSubmit={submit}>
        <GroupTabs
          title="Regex"
          tabs={REGEX_TABS}
          active="practice"
          onSelect={onSelectTab}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted lead">
          Escreva a expressão regular e veja ao vivo quais linhas casam. Rodada de 5 itens, sem
          limite de tempo por item.
        </p>

        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            {practiceFocus != null ? (
              <div className="vim-practice-focus" data-testid="regex-practice-focus">
                <span>{`Praticando: ${practiceFocus.title}`}</span>
                <button
                  type="button"
                  onClick={() => {
                    onExitPractice?.();
                  }}
                >
                  Voltar aos níveis
                </button>
              </div>
            ) : (
              <>
                <Segmented
                  legend="Dialeto"
                  name="regex-dialect"
                  options={REGEX_DIALECTS.map((d) => ({
                    value: d,
                    label: REGEX_DIALECT_LABELS[d],
                  }))}
                  value={settings.dialect}
                  onChange={(v) => {
                    change({ dialect: v });
                  }}
                />
                <Switch
                  label="Nível automático"
                  detail={autoOn ? `· agora no nível ${String(settings.level)}` : undefined}
                  hint="Ajusta o nível depois de cada rodada para chegar à meta de acerto."
                  checked={autoOn}
                  disabled={isAll}
                  onChange={(checked) => {
                    updateAdaptive({
                      autoLevel: { ...adaptive.autoLevel, "regex-practice": checked },
                    });
                  }}
                />
                {autoOn && (
                  <Segmented
                    legend="Meta de acerto"
                    name="regex-goal"
                    options={TARGET_ACCURACY_STEPS.map((step) => ({
                      value: String(step),
                      label: `${String(Math.round(step * 100))}%`,
                    }))}
                    value={String(adaptive.targetAccuracy)}
                    onChange={(v) => {
                      updateAdaptive({ targetAccuracy: Number(v) });
                    }}
                  />
                )}
                <LevelPicker
                  options={levelOptions}
                  value={settings.level}
                  disabled={autoOn}
                  tipTestId="regex-level-tip"
                  hint="Passe o mouse num nível para ver as famílias acrescentadas."
                  onChange={(level) => {
                    change({ level });
                  }}
                />
              </>
            )}
          </div>

          <StartButton />
        </Card>

        <Reference
          id="regex-ref"
          title="Referência rápida"
          subtitle={`${String(quickRefEntries.length)} tokens · clique num token para abrir a lição`}
          className="card reference-card"
        >
          <CommandList entries={quickRefEntries} onLearn={onLearn} />
        </Reference>

        <PerformanceBlock
          rounds={completePoints}
          now={clock.wallTime()}
          unit="s"
          lowerIsBetter
          subtitle="Apenas rodadas completas (5/5)."
          plateau={historyPlateau}
          recommendations={regexRecs}
          onProgress={
            onProgress !== undefined
              ? () => {
                  onProgress("regex-practice");
                }
              : undefined
          }
          note={
            incompleteCount > 0
              ? `${String(incompleteCount)} ${incompleteCount === 1 ? "rodada incompleta ficou" : "rodadas incompletas ficaram"} fora das métricas.`
              : undefined
          }
          testId="regex-summary"
        />
      </form>
    );
  }

  return (
    <div className="screen regex">
      <div className="regex-area" data-panel="area">
        {finished && stats !== null ? (
          <Result
            headline={`${String(stats.correct)}/${String(stats.total)} ${stats.correct === 1 ? "acerto" : "acertos"} em ${formatSec(stats.totalTimeMs)}`}
            headlineTestId="regex-final-score"
            pairs={[
              { label: "puladas", value: stats.skipped },
              { label: "tentativas", value: stats.totalAttempts },
              { label: "tempo", value: formatSec(stats.totalTimeMs) },
              { label: "melhor", value: `${String(best)}/${String(REGEX_ROUND_LENGTH)}` },
            ]}
            extra={
              <table
                className="progress-table regex-result-table"
                data-testid="regex-result-table"
                aria-label="Resultado por item"
              >
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Tipo</th>
                    <th>Estado</th>
                    <th>Tentativas</th>
                    <th>Tempo</th>
                    <th>Canônica</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.records.map((rec) => (
                    <tr key={rec.index}>
                      <td data-label="#">{rec.index + 1}</td>
                      <td data-label="Tipo">{REGEX_KIND_LABELS[rec.item.kind]}</td>
                      <td data-label="Estado">{rec.ok ? "✓" : "pulado"}</td>
                      <td data-label="Tentativas">{rec.attempts}</td>
                      <td data-label="Tempo">{formatSec(rec.timeMs)}</td>
                      <td data-label="Canônica">
                        <code>{canonicalDisplay(rec.item)}</code>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            }
            seed={`seed ${String(round.config.seed)}`}
            onPlayAgain={() => {
              restart();
            }}
            actions={
              <button type="button" onClick={exitToConfig}>
                Configurar
              </button>
            }
          />
        ) : (
          <>
            <RoundBar
              metrics={[
                {
                  label: "tempo",
                  value: `${String(elapsedS)} s`,
                  testId: "regex-time",
                  tone: "accent",
                },
                { label: "acertos", value: regexRoundStats(round).correct },
              ]}
            />

            <p className="regex-progress muted">
              <span data-testid="regex-progress">{`${String(round.index + 1)} / ${String(REGEX_ROUND_LENGTH)}`}</span>{" "}
              <span data-testid="regex-dialect-badge">{REGEX_DIALECT_LABELS[item.dialect]}</span>
            </p>

            <div className="regex-item-head">
              <p className="gdb-prompt" data-testid="regex-prompt">
                {item.prompt}
              </p>
              <span className="regex-mode-badge muted" data-testid="regex-mode-badge">
                {item.kind === "trocar"
                  ? item.dialect === "python"
                    ? "re.sub"
                    : "sed -E"
                  : `modo: ${item.mode}`}
              </span>
            </div>

            <form
              className="regex-form"
              onSubmit={(e) => {
                e.preventDefault();
                submitCurrent();
              }}
            >
              {item.kind !== "ler" && (
                <div className="regex-input-stack">
                  <div className="gdb-input-row">
                    <span className="gdb-prompt-prefix" aria-hidden="true">
                      /
                    </span>
                    <input
                      ref={inputRef}
                      type="text"
                      className="gdb-input"
                      aria-label="Expressão regular"
                      placeholder={
                        item.dialect === "python" ? "ex.: ^\\d+\\.\\d+$" : "ex.: ^[0-9]+\\.[0-9]+$"
                      }
                      value={pattern}
                      disabled={round.skippedCurrent}
                      autoComplete="off"
                      autoCapitalize="off"
                      autoCorrect="off"
                      spellCheck={false}
                      enterKeyHint="send"
                      onChange={(e) => {
                        setPattern(e.target.value);
                        setFeedback(null);
                        touch();
                      }}
                      onKeyDown={handleKeyDown}
                    />
                  </div>

                  {item.kind === "trocar" && (
                    <div className="gdb-input-row">
                      <span className="gdb-prompt-prefix" aria-hidden="true">
                        →
                      </span>
                      <input
                        type="text"
                        className="gdb-input"
                        aria-label="Substituição"
                        placeholder={
                          item.dialect === "python" ? "ex.: \\1 ou \\g<1>" : "ex.: \\1 ou &"
                        }
                        value={replacement}
                        disabled={round.skippedCurrent}
                        autoComplete="off"
                        autoCapitalize="off"
                        autoCorrect="off"
                        spellCheck={false}
                        enterKeyHint="send"
                        onChange={(e) => {
                          setReplacement(e.target.value);
                          setFeedback(null);
                          touch();
                        }}
                        onKeyDown={handleKeyDown}
                      />
                    </div>
                  )}

                  {liveError !== null && (
                    <p className="regex-error" role="alert" data-testid="regex-error">
                      {liveError}
                    </p>
                  )}
                </div>
              )}

              {item.kind === "casar" && (
                <CasarLines item={item} evaluation={liveEval as CasarEval | null} idle={idle} />
              )}
              {item.kind === "extrair" && (
                <ExtrairLines item={item} evaluation={liveEval as ExtrairEval | null} idle={idle} />
              )}
              {item.kind === "trocar" && (
                <TrocarLines item={item} evaluation={liveEval as TrocarEval | null} idle={idle} />
              )}
              {item.kind === "ler" && (
                <LerLines
                  item={item}
                  selected={selected}
                  revealed={round.skippedCurrent}
                  evaluation={liveEval as LerEval}
                  onToggle={(idx) => {
                    touch();
                    setFeedback(null);
                    setSelected((prev) => prev.map((v, i) => (i === idx ? !v : v)));
                  }}
                />
              )}

              {round.skippedCurrent && (
                <p className="regex-canonical" data-testid="regex-canonical">
                  Canônica: <code>{canonicalDisplay(item)}</code> — {item.explanation}
                </p>
              )}

              {feedback !== null && !round.skippedCurrent && (
                <p className="gdb-feedback gdb-feedback-wrong" data-testid="regex-feedback">
                  {feedback}
                </p>
              )}

              <div className="actions">
                {round.skippedCurrent ? (
                  <button type="button" className="primary" onClick={advanceSkip}>
                    Próximo
                  </button>
                ) : (
                  <>
                    <button type="submit" className="primary">
                      {item.kind === "ler" ? "Conferir" : "Enviar"}
                    </button>
                    <button type="button" onClick={skipCurrent}>
                      Pular
                    </button>
                  </>
                )}
              </div>
            </form>
            {!running && (
              <p className="muted typing-round-hint">O tempo começa na primeira tecla</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
