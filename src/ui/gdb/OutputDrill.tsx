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
import { OUTPUT_FORMAT_TABLE, gdbLessonForOutputKey } from "../../gdb/curriculum";
import {
  GDB_OUT_DRILL_LEVELS,
  GDB_OUT_LEVEL_NAMES,
  GDB_OUT_LEVEL_TIP_ITEMS,
  isGdbOutDrillLevel,
  type GdbOutDrillLevel,
  type GdbOutSelection,
} from "../../gdb/out-levels";
import { GDB_OUT_KIND_LABELS, type GdbOutKind, type GdbOutputItem } from "../../gdb/out-drill";
import {
  gdbOutRemainingMs,
  gdbOutRoundStats,
  gdbOutputEvents,
  isGdbOutRoundFinished,
  skipGdbOutItem,
  startGdbOutRound,
  submitGdbOutput,
  tickGdbOutRound,
  touchGdbOutRound,
  type GdbOutItemResult,
  type GdbOutRound,
} from "../../gdb/out-round";
import { GDB_DURATIONS_S } from "../../gdb/round";
import {
  INITIAL_ELO,
  TARGET_ACCURACY_STEPS,
  chooseNextLevel,
  defaultLevelRatings,
  replayElo,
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
import {
  appendGdbOutResult,
  loadGdbOutResults,
  loadGdbOutSettings,
  parseGdbOutSettings,
  saveGdbOutSettings,
  type GdbOutResult,
  type GdbOutSettings,
} from "../../storage/gdb";
import type { KeyValueStore } from "../../storage/history";
import { recordGdbOutputReview } from "../../storage/review";
import { Card } from "../common/Card";
import { Segmented, StartButton, Switch } from "../common/Form";
import { GroupTabs } from "../common/GroupTabs";
import { LevelPicker, type LevelOption } from "../common/LevelPicker";
import { PerformanceBlock } from "../common/PerformanceBlock";
import { skillLabel } from "../format";
import { GDB_TABS, type GdbDrill } from "../GdbScreen";
import { matchTrainingKey } from "../keys";
import { CommandList } from "../shell/CommandList";
import { formatDurationOption, Reference, useRunning, useTwoPageKeys } from "../shell/panel";
import { Result } from "../shell/Result";
import { RoundBar } from "../shell/RoundBar";
import { CodeView } from "./CodeView";

const TICK_MS = 100;

export type GdbOutPracticeFocus = {
  readonly title: string;
  readonly kinds: readonly GdbOutKind[];
};

export type OutputDrillProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onProgress?: (sectionId: "gdb-output") => void;
  readonly practiceFocus?: GdbOutPracticeFocus | null;
  readonly onExitPractice?: () => void;
  readonly onSelectTab?: (tab: GdbDrill) => void;
  readonly autoFocusTab?: boolean;
};

type Run = {
  readonly settings: GdbOutSettings;
  readonly round: GdbOutRound;
  readonly run: number;
  readonly focused: boolean;
};

function newRun(
  settings: GdbOutSettings,
  practiceFocus: GdbOutPracticeFocus | null | undefined,
  seed: number,
  run: number,
): Run {
  const focused = practiceFocus != null;
  return {
    settings,
    round: startGdbOutRound(
      focused
        ? { durationMs: settings.durationS * 1000, seed, kinds: practiceFocus.kinds }
        : { durationMs: settings.durationS * 1000, seed, level: settings.level },
    ),
    run,
    focused,
  };
}

const formatSec = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

/** GDB Saída timed drill (T26 AC-7, ADR-T90-1, ADR-T98-1). */
export function OutputDrill({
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
}: OutputDrillProps): ReactNode {
  void onBack;
  const [phase, setPhase] = useState<"config" | "round">("config");
  const [current, setCurrent] = useState<Run>(() =>
    newRun(loadGdbOutSettings(store), practiceFocus, newSeed(), 0),
  );
  const [results, setResults] = useState<readonly GdbOutResult[]>(() => loadGdbOutResults(store));
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));
  const [gdbEvents, setGdbEvents] = useState<readonly TrainingEvent[]>(() =>
    loadEvents(store).filter((e) => e.drill === "gdb.out"),
  );
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => clock.now());
  const latest = useRef(current);
  // The literal item behind each result of the current round, for the review cards.
  const answered = useRef(new Map<GdbOutItemResult, GdbOutputItem>());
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

  const apply = useCallback(
    (round: GdbOutRound) => {
      const run = latest.current;
      if (round === run.round) return;
      if (round.results.length > run.round.results.length) {
        answered.current.set(round.results[round.results.length - 1]!, run.round.current);
      }
      if (!isGdbOutRoundFinished(run.round) && isGdbOutRoundFinished(round) && !run.focused) {
        const stats = gdbOutRoundStats(round);
        const at = clock.wallTime();
        appendGdbOutResult(store, {
          version: 2,
          durationS: round.config.durationMs / 1000,
          level: run.settings.level,
          seed: round.config.seed,
          correct: stats.correct,
          wrong: stats.wrong,
          skipped: stats.skipped,
          finishedAt: at,
        });
        recordEvents(store, gdbOutputEvents(round, at), at);
        const nextEvents = loadEvents(store).filter((e) => e.drill === "gdb.out");
        const entries = round.results.flatMap((result) => {
          const item = answered.current.get(result);
          return item === undefined ? [] : [{ result, item }];
        });
        recordGdbOutputReview(store, entries, at);
        const curAdaptive = loadAdaptiveSettings(store);
        let nextSettings = run.settings;
        if (curAdaptive.autoLevel["gdb-output"] && isGdbOutDrillLevel(round.config.level)) {
          const elo = replayElo(nextEvents, at);
          const vals = Object.values(elo.users).map((u) => u.rating);
          const userRating =
            vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : INITIAL_ELO;
          const nextLevel = chooseNextLevel({
            currentLevel: round.config.level,
            userRating,
            levelRatings: defaultLevelRatings(GDB_OUT_DRILL_LEVELS.length),
            targetAccuracy: curAdaptive.targetAccuracy,
          }) as GdbOutDrillLevel;
          if (nextLevel !== run.settings.level) {
            nextSettings = { ...run.settings, level: nextLevel };
            saveGdbOutSettings(store, nextSettings);
          }
        }
        setResults(loadGdbOutResults(store));
        setGdbEvents(nextEvents);
        show({ ...run, settings: nextSettings, round });
        return;
      }
      show({ ...run, round });
    },
    [clock, show, store],
  );

  const { settings, round } = current;
  const finished = isGdbOutRoundFinished(round);
  const running = phase === "round" && round.startedAt !== null && !finished;
  useRunning(onRunning, phase === "round");

  useEffect(() => {
    if (phase === "round" && !finished) inputRef.current?.focus();
  }, [phase, current.run, finished]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = clock.now();
      setNow(t);
      apply(tickGdbOutRound(latest.current.round, t));
    }, TICK_MS);
    return () => {
      clearInterval(id);
    };
  }, [apply, clock, running]);

  const prevFocus = useRef(practiceFocus);
  useEffect(() => {
    if (prevFocus.current === practiceFocus) return;
    prevFocus.current = practiceFocus;
    setText("");
    setNow(clock.now());
    show(newRun(latest.current.settings, practiceFocus, newSeed(), latest.current.run + 1));
  }, [practiceFocus, clock, newSeed, show]);

  const restart = useCallback(
    (nextSettings = latest.current.settings) => {
      setText("");
      setNow(clock.now());
      show(newRun(nextSettings, practiceFocus, newSeed(), latest.current.run + 1));
    },
    [clock, newSeed, practiceFocus, show],
  );

  const exitToConfig = useCallback(() => {
    const run = latest.current;
    const nextSeedVal = isGdbOutRoundFinished(run.round) ? newSeed() : run.round.config.seed;
    setText("");
    setNow(clock.now());
    show(newRun(run.settings, practiceFocus, nextSeedVal, run.run + 1));
    inputRef.current?.blur();
    setPhase("config");
  }, [clock, newSeed, practiceFocus, show]);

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
    const updated = parseGdbOutSettings({ ...latest.current.settings, ...patch });
    saveGdbOutSettings(store, updated);
    restart(updated);
  };

  const submitCurrent = () => {
    const trimmed = text.trim();
    const cur = latest.current.round;
    if (trimmed.length === 0) return;
    const t = clock.now();
    setNow(t);
    setText("");
    apply(submitGdbOutput(cur, trimmed, t));
  };

  const historyMatched = useMemo(
    () => results.filter((r) => r.durationS === settings.durationS && r.level === settings.level),
    [results, settings.durationS, settings.level],
  );
  const historyPoints = useMemo(
    () => historyMatched.map((r) => ({ at: r.finishedAt, score: r.correct })),
    [historyMatched],
  );
  const historyRatePoints = useMemo(
    () => historyMatched.map((r) => ({ at: r.finishedAt, score: (r.correct / r.durationS) * 60 })),
    [historyMatched],
  );
  const historyPlateau = useMemo(() => detectPlateau(historyRatePoints), [historyRatePoints]);
  const gdbRecs = useMemo(
    () =>
      recommendForDrill({
        drillId: "gdb-output",
        plateau: historyPlateau,
        events: gdbEvents,
        kcs: kcStats(gdbEvents),
        now: clock.wallTime(),
        labelOfKc: skillLabel,
      }),
    [historyPlateau, gdbEvents, clock],
  );
  const historyScores = useMemo(() => historyMatched.map((r) => r.correct), [historyMatched]);

  const remainingS = Math.ceil(
    gdbOutRemainingMs(round, Math.max(now, round.startedAt ?? now)) / 1000,
  );
  const correctCount = round.results.filter((r) => r.ok).length;
  const stats = useMemo(() => (finished ? gdbOutRoundStats(round) : null), [finished, round]);
  const best = historyScores.length > 0 ? Math.max(...historyScores) : correctCount;

  const levelOptions: readonly LevelOption<GdbOutSelection>[] = useMemo(
    () => [
      ...GDB_OUT_DRILL_LEVELS.map((lv) => ({
        value: lv,
        label: `${String(lv)} · ${GDB_OUT_LEVEL_NAMES[lv]}`,
        tipTitle: lv === 1 ? "O nível 1 tem" : `O nível ${String(lv)} acrescenta`,
        items: GDB_OUT_LEVEL_TIP_ITEMS[lv],
      })),
      {
        value: "all",
        label: "Todos",
        tipTitle: "Todos os tipos",
        items: [{ text: "Os 9 tipos de saída nos 3 graus internos com a mesma chance." }],
      },
    ],
    [],
  );

  const currentItem = round.current;
  const sessionLines = useMemo(() => {
    const lines = [`Breakpoint 1, main () at ${currentItem.file}:${String(currentItem.stopLine)}`];
    if (currentItem.locals.length > 0) {
      lines.push(`Locais: ${currentItem.locals.map((l) => `${l.name} = ${l.value}`).join(" · ")}`);
    }
    lines.push(`(gdb) ${currentItem.command}`);
    return lines;
  }, [currentItem]);

  const formatEntries = useMemo(
    () =>
      OUTPUT_FORMAT_TABLE.map((entry) => ({
        keys: entry.syntax,
        text: entry.text,
        lessonId: gdbLessonForOutputKey(entry.key)?.id,
      })),
    [],
  );

  const prefixLabel = round.current.commandKind === "print" ? "$1 =" : ">";
  const placeholder =
    round.current.commandKind === "examine"
      ? "ex.: 0x02 0x01 0x00 0x00"
      : round.current.commandKind === "whatis"
        ? "ex.: type = int *"
        : "ex.: 0xffffffff";

  if (phase === "config") {
    const isAll = settings.level === "all";
    const autoOn = !isAll && adaptive.autoLevel["gdb-output"];
    return (
      <form className="screen config gdb" onSubmit={submit}>
        <GroupTabs
          title="GDB"
          tabs={GDB_TABS}
          active="output"
          onSelect={onSelectTab}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted lead">
          Digite o que o gdb imprime para o comando no ponto de parada (sem precisar do $N =; use
          ADDR onde aparecer endereço).
        </p>

        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            {practiceFocus != null ? (
              <div className="vim-practice-focus" data-testid="gdb-out-practice-focus">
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
                <Switch
                  label="Nível automático"
                  detail={autoOn ? `· agora no nível ${String(settings.level)}` : undefined}
                  hint="Ajusta o nível depois de cada rodada para chegar à meta de acerto."
                  checked={autoOn}
                  disabled={isAll}
                  onChange={(checked) => {
                    updateAdaptive({
                      autoLevel: { ...adaptive.autoLevel, "gdb-output": checked },
                    });
                  }}
                />
                {autoOn && (
                  <Segmented
                    legend="Meta de acerto"
                    name="gdb-out-goal"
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
                  tipTestId="gdb-out-level-tip"
                  hint="Passe o mouse num nível para ver os tipos de saída acrescentados."
                  onChange={(level) => {
                    change({ level });
                  }}
                />
              </>
            )}

            <Segmented
              legend="Duração"
              name="gdb-out-duration"
              options={GDB_DURATIONS_S.map((s) => ({
                value: String(s),
                label: formatDurationOption(s),
              }))}
              value={String(settings.durationS)}
              onChange={(v) => {
                change({ durationS: Number(v) });
              }}
            />
          </div>

          <StartButton />
        </Card>

        <Reference
          id="gdb-out-formats"
          title="Formatos"
          subtitle={`${String(OUTPUT_FORMAT_TABLE.length)} formatos · clique num formato para abrir a lição`}
          className="card reference-card"
        >
          <CommandList entries={formatEntries} onLearn={onLearn} />
        </Reference>

        <PerformanceBlock
          rounds={historyPoints}
          now={clock.wallTime()}
          unit="acertos"
          subtitle="Rodadas com esta mesma configuração."
          plateau={historyPlateau}
          recommendations={gdbRecs}
          onProgress={
            onProgress !== undefined
              ? () => {
                  onProgress("gdb-output");
                }
              : undefined
          }
          testId="gdb-out-summary"
        />
      </form>
    );
  }

  return (
    <div className="screen gdb">
      <div className="gdb-area" data-panel="area">
        {finished && stats !== null ? (
          <Result
            headline={`${String(stats.correct)} ${stats.correct === 1 ? "acerto" : "acertos"} em ${String(settings.durationS)} s`}
            headlineTestId="gdb-out-final-score"
            pairs={[
              { label: "erros", value: stats.wrong },
              { label: "puladas", value: stats.skipped },
              { label: "precisão", value: `${String(Math.round(stats.accuracy * 100))}%` },
              { label: "melhor", value: best },
            ]}
            extra={
              stats.byKind.length > 0 ? (
                <table
                  className="progress-table gdb-kind-table"
                  data-testid="gdb-out-kind-table"
                  aria-label="Desempenho por tipo"
                >
                  <thead>
                    <tr>
                      <th>Tipo</th>
                      <th>Acertos</th>
                      <th>Tempo médio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.byKind.map((row) => (
                      <tr key={row.kind}>
                        <td data-label="Tipo">{GDB_OUT_KIND_LABELS[row.kind]}</td>
                        <td data-label="Acertos">{`${String(row.correct)}/${String(row.total)}`}</td>
                        <td data-label="Tempo médio">{formatSec(row.avgTimeMs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : undefined
            }
            worst={
              stats.wrongItems.length > 0 ? (
                <div className="gdb-wrong-wrap" data-testid="gdb-out-wrong-list">
                  <h3>Saídas erradas</h3>
                  <ul className="vim-worst">
                    {stats.wrongItems.map((item) => (
                      <li key={item.index}>
                        <code>{item.command}</code> <span className="muted">você:</span>{" "}
                        <code>{item.typed}</code> <span className="muted">gdb:</span>{" "}
                        <code>{item.canonical}</code>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : undefined
            }
            seed={`seed ${String(round.config.seed)} · N${String(settings.level)}`}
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
                  value: `${String(remainingS)} s`,
                  testId: "gdb-out-time",
                  tone: remainingS <= 10 ? "warning" : "accent",
                },
                { label: "acertos", value: correctCount, testId: "gdb-out-score" },
              ]}
            />

            <p className="gdb-prompt gdb-out-cmd-line" data-testid="gdb-out-command">
              O que imprime <code>{`(gdb) ${round.current.command}`}</code>?
            </p>

            <CodeView
              file={round.current.file}
              lines={round.current.lines}
              currentLine={round.current.stopLine}
              breakpoints={[{ id: 1, line: round.current.stopLine, enabled: true }]}
              sessionLines={sessionLines}
              codeTestId="gdb-out-code"
              sessionTestId="gdb-out-session"
            />

            <form
              className="gdb-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                submitCurrent();
              }}
            >
              <span className="gdb-prompt-prefix" aria-hidden="true">
                {prefixLabel}
              </span>
              <input
                ref={inputRef}
                type="text"
                className="gdb-input"
                aria-label="Saída do gdb"
                placeholder={placeholder}
                value={text}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="send"
                onChange={(e) => {
                  const val = e.target.value;
                  setText(val);
                  if (val.length > 0 && latest.current.round.startedAt === null) {
                    const t = clock.now();
                    setNow(t);
                    apply(touchGdbOutRound(latest.current.round, t));
                  }
                }}
                onKeyDown={(e) => {
                  const action = matchTrainingKey(e);
                  if (action === "skip") {
                    e.preventDefault();
                    const t = clock.now();
                    setNow(t);
                    setText("");
                    apply(skipGdbOutItem(latest.current.round, t));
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
                }}
              />
              <button type="submit" className="primary gdb-send">
                Enviar
              </button>
            </form>

            {round.last !== null && (
              <p
                className={
                  round.last.ok
                    ? "gdb-feedback gdb-feedback-ok"
                    : round.last.skipped
                      ? "gdb-feedback gdb-feedback-skip"
                      : "gdb-feedback gdb-feedback-wrong"
                }
                data-testid="gdb-out-feedback"
                data-outcome={round.last.skipped ? "skipped" : round.last.ok ? "correct" : "wrong"}
              >
                {round.last.ok ? (
                  <>
                    Correto: <code>{round.last.typed}</code>
                  </>
                ) : round.last.skipped ? (
                  <>
                    Pulado. Saída: <code>{round.last.canonical}</code> — {round.last.reason}
                  </>
                ) : (
                  <>
                    Saída real: <code>{round.last.canonical}</code> — {round.last.reason}
                  </>
                )}
              </p>
            )}
            {!running && (
              <p className="muted typing-round-hint">O tempo começa na primeira tecla</p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
