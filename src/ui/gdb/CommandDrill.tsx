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
import { GDB_CMD_KIND_LABELS, type GdbCmdKind, type GdbCommandItem } from "../../gdb/cmd-drill";
import {
  GDB_CMD_LEVELS,
  GDB_CMD_LEVEL_NAMES,
  GDB_CMD_LEVEL_TIP_ITEMS,
  isGdbCmdLevel,
  type GdbCmdLevel,
  type GdbCmdSelection,
} from "../../gdb/cmd-levels";
import { COMMAND_TABLE } from "../../gdb/commands";
import { gdbLessonForCommand } from "../../gdb/curriculum";
import {
  GDB_DURATIONS_S,
  gdbCommandEvents,
  gdbRemainingMs,
  gdbRoundStats,
  isGdbRoundFinished,
  skipGdbItem,
  startGdbRound,
  submitGdbCommand,
  tickGdbRound,
  touchGdbRound,
  type GdbItemResult,
  type GdbRound,
} from "../../gdb/round";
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
import {
  appendGdbResult,
  loadGdbResults,
  loadGdbSettings,
  parseGdbSettings,
  saveGdbSettings,
  type GdbCmdResult,
  type GdbSettings,
} from "../../storage/gdb";
import type { KeyValueStore } from "../../storage/history";
import { recordGdbCommandReview } from "../../storage/review";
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

export type GdbCmdPracticeFocus = {
  readonly title: string;
  readonly kinds: readonly GdbCmdKind[];
};

type Props = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onLearn?: (lessonId?: string) => void;
  readonly onProgress?: (sectionId: "gdb-commands") => void;
  readonly practiceFocus?: GdbCmdPracticeFocus | null;
  readonly onExitPractice?: () => void;
  readonly onSelectTab?: (tab: GdbDrill) => void;
  readonly autoFocusTab?: boolean;
};

type Run = {
  readonly settings: GdbSettings;
  readonly round: GdbRound;
  readonly run: number;
  readonly focused: boolean;
};

function newRun(
  settings: GdbSettings,
  practiceFocus: GdbCmdPracticeFocus | null | undefined,
  seed: number,
  run: number,
): Run {
  const focused = practiceFocus != null;
  const round = startGdbRound(
    focused
      ? { durationMs: settings.durationS * 1000, seed, kinds: practiceFocus.kinds }
      : { durationMs: settings.durationS * 1000, seed, level: settings.level },
  );
  return { settings, round, run, focused };
}

const formatSec = (ms: number): string => `${(ms / 1000).toFixed(1)} s`;

/** GDB Comandos timed drill (T25 AC-5, ADR-T90-1, ADR-T95-1). */
export function CommandDrill({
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
}: Props): ReactNode {
  void onBack;
  const [phase, setPhase] = useState<"config" | "round">("config");
  const [current, setCurrent] = useState<Run>(() =>
    newRun(loadGdbSettings(store), practiceFocus, newSeed(), 0),
  );
  const [results, setResults] = useState<readonly GdbCmdResult[]>(() => loadGdbResults(store));
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));
  const [gdbEvents, setGdbEvents] = useState<readonly TrainingEvent[]>(() =>
    loadEvents(store).filter((e) => e.drill === "gdb.cmd"),
  );
  const [text, setText] = useState("");
  const [now, setNow] = useState(() => clock.now());
  const latest = useRef(current);
  // The literal item behind each result of the current round, for the review cards.
  const answered = useRef(new Map<GdbItemResult, GdbCommandItem>());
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
    (round: GdbRound) => {
      const run = latest.current;
      if (round === run.round) return;
      if (round.results.length > run.round.results.length) {
        answered.current.set(round.results[round.results.length - 1]!, run.round.current);
      }
      if (!isGdbRoundFinished(run.round) && isGdbRoundFinished(round) && !run.focused) {
        const stats = gdbRoundStats(round);
        const at = clock.wallTime();
        appendGdbResult(store, {
          version: 2,
          durationS: round.config.durationMs / 1000,
          level: run.settings.level,
          seed: round.config.seed,
          correct: stats.correct,
          wrong: stats.wrong,
          skipped: stats.skipped,
          finishedAt: at,
        });
        recordEvents(store, gdbCommandEvents(round, at), at);
        const nextEvents = loadEvents(store).filter((e) => e.drill === "gdb.cmd");
        const entries = round.results.flatMap((result) => {
          const item = answered.current.get(result);
          return item === undefined ? [] : [{ result, item }];
        });
        recordGdbCommandReview(store, entries, nextEvents, at);
        const curAdaptive = loadAdaptiveSettings(store);
        let nextSettings = run.settings;
        if (curAdaptive.autoLevel["gdb-commands"] && isGdbCmdLevel(round.config.level)) {
          const elo = replayElo(nextEvents, at);
          const vals = Object.values(elo.users).map((u) => u.rating);
          const userRating =
            vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : INITIAL_ELO;
          const nextLevel = chooseNextLevel({
            currentLevel: round.config.level,
            userRating,
            levelRatings: defaultLevelRatings(GDB_CMD_LEVELS.length),
            targetAccuracy: curAdaptive.targetAccuracy,
          }) as GdbCmdLevel;
          if (nextLevel !== run.settings.level) {
            nextSettings = { ...run.settings, level: nextLevel };
            saveGdbSettings(store, nextSettings);
          }
        }
        setResults(loadGdbResults(store));
        setGdbEvents(nextEvents);
        show({ ...run, settings: nextSettings, round });
        return;
      }
      show({ ...run, round });
    },
    [clock, show, store],
  );

  const { settings, round } = current;
  const finished = isGdbRoundFinished(round);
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
      apply(tickGdbRound(latest.current.round, t));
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
    const nextSeedVal = isGdbRoundFinished(run.round) ? newSeed() : run.round.config.seed;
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
    const updated = parseGdbSettings({ ...latest.current.settings, ...patch });
    saveGdbSettings(store, updated);
    restart(updated);
  };

  const submitCurrent = () => {
    const trimmed = text.trim();
    const cur = latest.current.round;
    if (trimmed.length === 0) return;
    const t = clock.now();
    setNow(t);
    setText("");
    apply(submitGdbCommand(cur, trimmed, t));
  };

  const historyMatched = useMemo(
    () => results.filter((r) => r.level === settings.level && r.durationS === settings.durationS),
    [results, settings.level, settings.durationS],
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
        drillId: "gdb-commands",
        plateau: historyPlateau,
        events: gdbEvents,
        kcs: kcStats(gdbEvents),
        now: clock.wallTime(),
        labelOfKc: skillLabel,
      }),
    [historyPlateau, gdbEvents, clock],
  );
  const historyScores = useMemo(() => historyMatched.map((r) => r.correct), [historyMatched]);

  const remainingS = Math.ceil(gdbRemainingMs(round, Math.max(now, round.startedAt ?? now)) / 1000);
  const correctCount = round.results.filter((r) => r.ok).length;
  const stats = useMemo(() => (finished ? gdbRoundStats(round) : null), [finished, round]);
  const best = historyScores.length > 0 ? Math.max(...historyScores) : correctCount;

  const levelOptions: readonly LevelOption<GdbCmdSelection>[] = useMemo(
    () => [
      ...GDB_CMD_LEVELS.map((lv) => ({
        value: lv,
        label: `${String(lv)} · ${GDB_CMD_LEVEL_NAMES[lv]}`,
        tipTitle: lv === 1 ? "O nível 1 tem" : `O nível ${String(lv)} acrescenta`,
        items: GDB_CMD_LEVEL_TIP_ITEMS[lv],
      })),
      {
        value: "all",
        label: "Todos",
        tipTitle: "Todos os tipos",
        items: [{ text: "Os 14 tipos de comando com a mesma chance, sem foco em nível." }],
      },
    ],
    [],
  );

  const commandEntries = useMemo(
    () =>
      COMMAND_TABLE.map((entry) => ({
        keys: entry.key,
        text: entry.text,
        aliases: entry.aliases,
        lessonId: gdbLessonForCommand(entry.key)?.id,
      })),
    [],
  );

  if (phase === "config") {
    const isAll = settings.level === "all";
    const autoOn = !isAll && adaptive.autoLevel["gdb-commands"];
    return (
      <form className="screen config gdb" onSubmit={submit}>
        <GroupTabs
          title="GDB"
          tabs={GDB_TABS}
          active="commands"
          onSelect={onSelectTab}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted lead">
          Digite o comando do gdb que cumpre o objetivo no estado de parada.
        </p>

        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            {practiceFocus != null ? (
              <div className="vim-practice-focus" data-testid="gdb-practice-focus">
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
                      autoLevel: { ...adaptive.autoLevel, "gdb-commands": checked },
                    });
                  }}
                />
                {autoOn && (
                  <Segmented
                    legend="Meta de acerto"
                    name="gdb-cmd-goal"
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
                  tipTestId="gdb-level-tip"
                  hint="Passe o mouse num nível para ver os comandos acrescentados."
                  onChange={(level) => {
                    change({ level });
                  }}
                />
              </>
            )}

            <Segmented
              legend="Duração"
              name="gdb-duration"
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
          id="gdb-commands"
          title="Comandos"
          subtitle={`${String(COMMAND_TABLE.length)} comandos · clique num comando para abrir a lição`}
          className="card reference-card"
        >
          <CommandList entries={commandEntries} onLearn={onLearn} />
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
                  onProgress("gdb-commands");
                }
              : undefined
          }
          testId="gdb-summary"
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
            headlineTestId="gdb-final-score"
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
                  data-testid="gdb-kind-table"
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
                        <td data-label="Tipo">{GDB_CMD_KIND_LABELS[row.kind]}</td>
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
                <div className="gdb-wrong-wrap" data-testid="gdb-wrong-list">
                  <h3>Comandos errados</h3>
                  <ul className="vim-worst">
                    {stats.wrongItems.map((item) => (
                      <li key={item.index}>
                        <span>{item.prompt}</span> <span className="muted">você:</span>{" "}
                        <code>{item.typed}</code> <span className="muted">canônico:</span>{" "}
                        <code>{item.canonical}</code>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : undefined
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
                  value: `${String(remainingS)} s`,
                  testId: "gdb-time",
                  tone: remainingS <= 10 ? "warning" : "accent",
                },
                { label: "acertos", value: correctCount, testId: "gdb-score" },
              ]}
            />

            <p className="gdb-prompt" data-testid="gdb-prompt">
              {round.current.prompt}
            </p>

            <CodeView
              file={round.current.file}
              lines={round.current.lines}
              currentLine={round.current.stop.line}
              breakpoints={round.current.stop.breakpoints}
              sessionLines={round.current.stop.sessionLines}
              codeTestId="gdb-code"
              sessionTestId="gdb-session"
            />

            <form
              className="gdb-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                submitCurrent();
              }}
            >
              <span className="gdb-prompt-prefix" aria-hidden="true">
                (gdb)
              </span>
              <input
                ref={inputRef}
                type="text"
                className="gdb-input"
                aria-label="Comando gdb"
                placeholder="ex.: b 14 if i == 5"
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
                    apply(touchGdbRound(latest.current.round, t));
                  }
                }}
                onKeyDown={(e) => {
                  const action = matchTrainingKey(e);
                  if (action === "skip") {
                    e.preventDefault();
                    const t = clock.now();
                    setNow(t);
                    setText("");
                    apply(skipGdbItem(latest.current.round, t));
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
                data-testid="gdb-feedback"
                data-outcome={round.last.skipped ? "skipped" : round.last.ok ? "correct" : "wrong"}
              >
                {round.last.ok ? (
                  <>
                    Correto: <code>{round.last.typed}</code>
                  </>
                ) : round.last.skipped ? (
                  <>
                    Pulado. Canônico: <code>{round.last.canonical}</code>
                  </>
                ) : (
                  <>
                    Esperado: <code>{round.last.canonical}</code> — {round.last.reason}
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
