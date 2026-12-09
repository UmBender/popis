import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import type { Clock } from "../core/clock";
import { motionEvents } from "../stats/derive";
import {
  chooseNextLevel,
  defaultLevelRatings,
  INITIAL_ELO,
  replayElo,
  TARGET_ACCURACY_STEPS,
} from "../stats/elo";
import { kcStats } from "../stats/kc";
import { recommendForDrill } from "../stats/recommend";
import {
  loadAdaptiveSettings,
  saveAdaptiveSettings,
  type AdaptiveSettings,
} from "../storage/adaptive";
import { loadEvents, recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import { recordVimMotionReview } from "../storage/review";
import {
  appendVimResult,
  assistedRoundCount,
  defaultPreviewMode,
  loadVimEditSettings,
  loadVimResults,
  loadVimSettings,
  parseVimEditSettings,
  parseVimSettings,
  saveVimEditSettings,
  saveVimSettings,
  type VimDrill,
  type VimEditSettings,
  type VimResult,
  type VimSettings,
} from "../storage/vim";
import { lessonForHelpKey } from "../vim/curriculum";
import { formatKeys, keyFromEvent, parseKeys, type Key } from "../vim/keys";
import { LEVEL_NAMES, LEVELS, levelHelp, type Level, type MotionSelection } from "../vim/levels";
import { recalculateOptimal } from "../vim/optimal";
import {
  assistedSplit,
  eventsToSamples,
  motionWaypoints,
  parseSolutionBlocks,
  PREVIEW_MODE_LABELS,
  PREVIEW_MODES,
  shouldShowPreview,
  type CommandSample,
  type PreviewMode,
} from "../vim/preview";
import {
  idleMs,
  isRoundFinished,
  markAssisted,
  pauseRound,
  pressRoundKey,
  remainingMs,
  resumeRound,
  ROUND_DURATIONS_S,
  roundStats,
  skipTarget,
  startRound,
  targetEfficiency,
  tickRound,
  type Round,
  type TargetResult,
} from "../vim/round";
import { matchTrainingKey } from "./keys";
import { detectPlateau } from "../stats/learning";
import { Card } from "./common/Card";
import { Segmented, StartButton, Switch } from "./common/Form";
import { GroupTabs, type GroupTab } from "./common/GroupTabs";
import { LevelPicker, type LevelOption } from "./common/LevelPicker";
import { PerformanceBlock } from "./common/PerformanceBlock";
import { CommandList } from "./shell/CommandList";
import { formatDurationOption, Reference, useRunning, useTwoPageKeys } from "./shell/panel";
import { Result } from "./shell/Result";
import { RoundBar } from "./shell/RoundBar";
import { EditDrill, type EditPracticeFocus } from "./vim/EditDrill";
import { LearnDrill } from "./vim/LearnDrill";
import { LessonModal, OptimalPreview } from "./vim/Preview";

export const VIM_TABS: readonly GroupTab<VimDrill>[] = [
  { id: "learn", label: "Aprender" },
  { id: "motion", label: "Movimento" },
  { id: "edit", label: "Edição" },
];

type Props = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each new round. */
  readonly newSeed: () => number;
  readonly onBack: () => void;
  /** Told when a round starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Switches to the Vim Learn screen (T19 AC-7, T20 AC-5). */
  readonly onLearn?: (lessonId?: string) => void;
  /** Switches to Motion or Edit from a completed Learn lesson (T20 AC-5, T92 AC-5). */
  readonly onPractice?: (drill: "motion" | "edit", focus?: EditPracticeFocus) => void;
  /** Jump to this item's section in Evolução (T23 AC-5). */
  readonly onProgress?: (sectionId: "vim-motion" | "vim-edit") => void;
  /** Lesson to open immediately when entering Learn (T20 AC-5). */
  readonly initialLesson?: string | null;
  /** Read-only Learn mode on touch screens (T20 AC-6). */
  readonly readOnly?: boolean;
  /** Ephemeral focused practice passed into EditDrill (T92 AC-5). */
  readonly editPractice?: EditPracticeFocus | null;
  /** Clears ephemeral focused practice (T92 AC-5). */
  readonly onExitEditPractice?: () => void;
  /** Switches the active Vim tab in the parent shell (T90 AC-5). */
  readonly onSelectTab?: (tab: VimDrill) => void;
  /** Focuses the active GroupTabs button on mount after a tab switch (T90 AC-5). */
  readonly autoFocusTab?: boolean;
};

/**
 * The Vim screen: the motion drill (T13), the edit drill (T14) or Learn, as
 * saved; the window's tree saves the choice (T18).
 */
export function VimScreen(props: Props): ReactNode {
  const { store } = props;
  const [edit, setEdit] = useState<VimEditSettings>(() => loadVimEditSettings(store));
  const selectTab =
    props.onSelectTab ??
    ((tab: VimDrill) => {
      const updated = parseVimEditSettings({ ...edit, drill: tab });
      saveVimEditSettings(store, updated);
      setEdit(updated);
    });
  if (edit.drill === "edit") {
    return (
      <EditDrill
        {...props}
        settings={edit}
        onSettings={setEdit}
        practiceFocus={props.editPractice}
        onExitPractice={props.onExitEditPractice}
        onSelectTab={selectTab}
      />
    );
  }
  if (edit.drill === "learn") {
    return <LearnDrill {...props} settings={edit} onSettings={setEdit} onSelectTab={selectTab} />;
  }
  return <MotionDrill {...props} onSelectTab={selectTab} />;
}

/** Saves the drill chosen in the tree, for the next VimScreen. */
export function chooseVimDrill(store: KeyValueStore, drill: VimDrill): void {
  saveVimEditSettings(store, parseVimEditSettings({ ...loadVimEditSettings(store), drill }));
}

const TICK_MS = 100;

/** One round being played. `run` changes on every new round, to refocus the box. */
type Run = {
  readonly settings: VimSettings;
  readonly round: Round;
  readonly run: number;
};

type PreviewPlan = {
  readonly solution: string;
  readonly keys: readonly Key[];
  readonly matchedKeys: number;
  readonly peeked: boolean;
  readonly dirty: boolean;
};

function initialPlan(solution: string): PreviewPlan {
  return { solution, keys: parseKeys(solution), matchedKeys: 0, peeked: false, dirty: false };
}

function newRun(settings: VimSettings, seed: number, run: number): Run {
  const round = startRound({
    level: settings.level,
    durationMs: settings.durationS * 1000,
    seed,
  });
  return { settings, round, run };
}

const percent = (fraction: number): string => `${String(Math.round(fraction * 100))}%`;

/** The Vim motion drill (ADR-T13-1, ADR-T90-1). */
function MotionDrill({
  clock,
  store,
  newSeed,
  onBack,
  onRunning,
  onLearn,
  onProgress,
  onSelectTab,
  autoFocusTab,
}: Props): ReactNode {
  void onBack;
  const [phase, setPhase] = useState<"config" | "round">("config");
  const [current, setCurrent] = useState<Run>(() => newRun(loadVimSettings(store), newSeed(), 0));
  const [results, setResults] = useState<readonly VimResult[]>(() => loadVimResults(store));
  const [defaultPreview] = useState<PreviewMode>(() => defaultPreviewMode(store));
  const [now, setNow] = useState(() => clock.now());
  const [cmdline, setCmdline] = useState<string | null>(null);
  const [plan, setPlan] = useState<PreviewPlan>(() => initialPlan(current.round.target.solution));
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  // The latest run, cmdline and plan, read by event handlers between renders.
  const latest = useRef(current);
  const cmdlineRef = useRef(cmdline);
  const planRef = useRef(plan);
  const box = useRef<HTMLTextAreaElement>(null);

  const [storedSamples, setStoredSamples] = useState<readonly CommandSample[]>(() =>
    eventsToSamples(loadEvents(store), "vim.motion"),
  );
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));

  const updateAdaptive = (patch: Partial<AdaptiveSettings>) => {
    const next: AdaptiveSettings = { ...adaptive, ...patch };
    saveAdaptiveSettings(store, next);
    setAdaptive(next);
  };

  const updateCmdline = (next: string | null) => {
    cmdlineRef.current = next;
    setCmdline(next);
  };

  const updatePlan = useCallback((next: PreviewPlan) => {
    planRef.current = next;
    setPlan(next);
  }, []);

  const show = useCallback((next: Run) => {
    latest.current = next;
    setCurrent(next);
  }, []);

  const previewModeOf = useCallback(
    (s: VimSettings): PreviewMode => s.preview ?? defaultPreview,
    [defaultPreview],
  );

  const samplesFor = useCallback(
    (round: Round): readonly CommandSample[] => [
      ...storedSamples,
      ...round.results.map((r) => ({ solution: r.solution, efficiency: targetEfficiency(r) })),
    ],
    [storedSamples],
  );

  const isPreviewVisible = useCallback(
    (round: Round, s: VimSettings, p: PreviewPlan, at: number): boolean =>
      shouldShowPreview({
        mode: previewModeOf(s),
        solution: round.target.solution,
        minimum: round.target.minimum,
        keysTyped: round.keys,
        idleMs: idleMs(round, at),
        peeked: p.peeked,
        history: samplesFor(round),
      }),
    [previewModeOf, samplesFor],
  );

  const apply = useCallback(
    (round: Round) => {
      const run = latest.current;
      if (round === run.round) return;
      if (!isRoundFinished(run.round) && isRoundFinished(round)) {
        const stats = roundStats(round);
        const split = assistedSplit(round.results);
        const at = clock.wallTime();
        appendVimResult(store, {
          version: 1,
          level: round.config.level,
          durationS: round.config.durationMs / 1000,
          seed: round.config.seed,
          reached: stats.reached,
          skipped: stats.skipped,
          efficiency: stats.efficiency,
          finishedAt: at,
          assisted: split.anyAssisted,
        });
        recordEvents(store, motionEvents(round, at), at);
        const allEvents = loadEvents(store);
        recordVimMotionReview(store, round, allEvents, at);
        const curAdaptive = loadAdaptiveSettings(store);
        let nextSettings = run.settings;
        if (curAdaptive.autoLevel["vim-motion"] && round.config.level !== "all") {
          const vimEv = allEvents.filter((e) => e.drill === "vim.motion");
          const elo = replayElo(vimEv, at);
          const vals = Object.values(elo.users).map((u) => u.rating);
          const userRating =
            vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : INITIAL_ELO;
          const nextLevel = chooseNextLevel({
            currentLevel: round.config.level,
            userRating,
            levelRatings: defaultLevelRatings(LEVELS.length),
            targetAccuracy: curAdaptive.targetAccuracy,
          }) as typeof round.config.level;
          if (nextLevel !== run.settings.level) {
            nextSettings = { ...run.settings, level: nextLevel };
            saveVimSettings(store, nextSettings);
          }
        }
        setResults(loadVimResults(store));
        setStoredSamples(eventsToSamples(allEvents, "vim.motion"));
        show({ ...run, settings: nextSettings, round });
        return;
      }
      show({ ...run, round });
    },
    [clock, show, store],
  );

  const { settings, round } = current;
  const previewMode = previewModeOf(settings);
  const finished = isRoundFinished(round);
  const paused = round.pausedAt !== null;
  const running = phase === "round" && round.startedAt !== null && !finished && !paused;
  useRunning(onRunning, phase === "round");

  useEffect(() => {
    if (phase === "round") box.current?.focus();
  }, [phase, current.run]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = clock.now();
      setNow(t);
      const run = latest.current;
      let next = tickRound(run.round, t);
      if (!next.finished && isPreviewVisible(next, run.settings, planRef.current, t)) {
        if (planRef.current.dirty) {
          const recalc = recalculateOptimal(
            next.vim,
            next.target.target,
            next.config.level === "all" ? 7 : next.config.level,
          );
          updatePlan({
            solution: recalc.keys,
            keys: parseKeys(recalc.keys),
            matchedKeys: 0,
            peeked: planRef.current.peeked,
            dirty: false,
          });
        }
        next = markAssisted(next);
      }
      apply(next);
    }, TICK_MS);
    return () => {
      clearInterval(id);
    };
  }, [apply, clock, isPreviewVisible, running, updatePlan]);

  const resetRun = useCallback(
    (next: Run) => {
      setOpenLessonId(null);
      updateCmdline(null);
      updatePlan(initialPlan(next.round.target.solution));
      show(next);
    },
    [show, updatePlan],
  );

  const exitToConfig = useCallback(() => {
    const run = latest.current;
    const nextSeedVal = isRoundFinished(run.round) ? newSeed() : run.round.config.seed;
    resetRun(newRun(run.settings, nextSeedVal, run.run + 1));
    box.current?.blur();
    setPhase("config");
  }, [newSeed, resetRun]);

  const startRound = useCallback(() => {
    setNow(clock.now());
    setPhase("round");
  }, [clock]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    startRound();
  };

  const feed = (key: Key) => {
    const run = latest.current;
    if (run.round.pausedAt !== null || run.round.finished) return;
    const cmd = cmdlineRef.current;
    if (cmd !== null) {
      if (key === "<Esc>") {
        updateCmdline(null);
      } else if (key === "<CR>") {
        if (cmd.trim() === "q") exitToConfig();
        else updateCmdline(null);
      } else if (key === "<BS>") {
        updateCmdline(cmd.length === 0 ? null : cmd.slice(0, -1));
      } else if (key.length === 1) {
        updateCmdline(cmd + key);
      }
      return;
    }
    if (key === ":" && run.round.vim.pending.length === 0) {
      updateCmdline("");
      return;
    }
    const t = clock.now();
    const curPlan = planRef.current;
    const visibleBefore = isPreviewVisible(run.round, run.settings, curPlan, t);
    const prepared = visibleBefore ? markAssisted(run.round) : run.round;
    let nextRound = pressRoundKey(prepared, key, t);
    if (nextRound.target.index !== run.round.target.index) {
      updatePlan(initialPlan(nextRound.target.solution));
      apply(nextRound);
      return;
    }
    const onPath = !curPlan.dirty && key === curPlan.keys[curPlan.matchedKeys];
    const nextPlanBase: PreviewPlan = onPath
      ? { ...curPlan, matchedKeys: curPlan.matchedKeys + 1 }
      : { ...curPlan, dirty: true };
    const visibleAfter = isPreviewVisible(nextRound, run.settings, nextPlanBase, t);
    if (visibleAfter) {
      nextRound = markAssisted(nextRound);
      if (nextPlanBase.dirty) {
        const recalc = recalculateOptimal(
          nextRound.vim,
          nextRound.target.target,
          nextRound.config.level === "all" ? 7 : nextRound.config.level,
        );
        updatePlan({
          solution: recalc.keys,
          keys: parseKeys(recalc.keys),
          matchedKeys: 0,
          peeked: curPlan.peeked,
          dirty: false,
        });
      } else {
        updatePlan(nextPlanBase);
      }
    } else {
      updatePlan(nextPlanBase);
    }
    apply(nextRound);
  };

  const typed = (text: string) => {
    for (const ch of text.replace(/[\r\n]/g, "")) feed(ch);
  };

  const restart = useCallback(
    (next = latest.current.settings) => {
      setNow(clock.now());
      resetRun(newRun(next, newSeed(), latest.current.run + 1));
    },
    [clock, newSeed, resetRun],
  );

  useTwoPageKeys({
    phase,
    canStart: true,
    finished,
    exitOnEscape: finished,
    onStart: startRound,
    onExit: exitToConfig,
    onPlayAgain: () => {
      restart();
    },
  });

  /** Applies an option from the form, validated like stored settings. */
  const change = (patch: Readonly<Record<string, unknown>>) => {
    const updated = parseVimSettings({ ...latest.current.settings, ...patch });
    saveVimSettings(store, updated);
    restart(updated);
  };

  const peek = () => {
    const run = latest.current;
    if (run.round.finished || run.round.pausedAt !== null) return;
    const cur = planRef.current;
    if (cur.dirty) {
      const recalc = recalculateOptimal(
        run.round.vim,
        run.round.target.target,
        run.round.config.level === "all" ? 7 : run.round.config.level,
      );
      updatePlan({
        solution: recalc.keys,
        keys: parseKeys(recalc.keys),
        matchedKeys: 0,
        peeked: true,
        dirty: false,
      });
    } else {
      updatePlan({ ...cur, peeked: true });
    }
    apply(markAssisted(run.round));
  };

  const openLesson = useCallback(
    (lessonId: string) => {
      setOpenLessonId(lessonId);
      apply(pauseRound(latest.current.round, clock.now()));
    },
    [apply, clock],
  );

  const closeLesson = useCallback(() => {
    setOpenLessonId(null);
    const t = clock.now();
    setNow(t);
    apply(resumeRound(latest.current.round, t));
    box.current?.focus();
  }, [apply, clock]);

  const historyMatched = results.filter(
    (r) => r.level === settings.level && r.durationS === settings.durationS && !r.assisted,
  );
  const historyPoints = historyMatched.map((r) => ({
    at: r.finishedAt,
    score: r.reached,
  }));
  const historyRatePoints = historyMatched.map((r) => ({
    at: r.finishedAt,
    score: (r.reached / r.durationS) * 60,
  }));
  const historyPlateau = detectPlateau(historyRatePoints);
  const vimMotionEvents = useMemo(
    () => (results.length >= 0 ? loadEvents(store).filter((e) => e.drill === "vim.motion") : []),
    [store, results.length],
  );
  const motionRecs = useMemo(
    () =>
      recommendForDrill({
        drillId: "vim-motion",
        isVim: true,
        plateau: historyPlateau,
        events: vimMotionEvents,
        kcs: kcStats(vimMotionEvents),
        now: clock.wallTime(),
        findLesson: (kc) => (lessonForHelpKey(kc) ?? lessonForHelpKey(`${kc}{c}`))?.id,
      }),
    [historyPlateau, vimMotionEvents, clock],
  );
  const excludedAssisted = assistedRoundCount(results, settings.level, settings.durationS);
  const { target, vim } = round;
  const remainingS = Math.ceil(remainingMs(round, Math.max(now, round.startedAt ?? now)) / 1000);
  const reached = round.results.filter((r) => !r.skipped).length;
  const activeLevel: Level = settings.level === "all" ? 7 : settings.level;
  const allHelp = levelHelp(activeLevel);
  const currentHelp = allHelp.filter((h) => h.level === activeLevel);
  const earlierHelp = allHelp.filter((h) => h.level < activeLevel);
  const levelOptions: readonly LevelOption<MotionSelection>[] = useMemo(
    () => [
      ...LEVELS.map((lv) => ({
        value: lv,
        label: `${String(lv)} · ${LEVEL_NAMES[lv]}`,
        tipTitle: lv === 1 ? "O nível 1 tem" : `O nível ${String(lv)} acrescenta`,
        items: levelHelp(lv)
          .filter((h) => h.level === lv)
          .map((h) => ({ code: h.keys, text: h.text })),
      })),
      {
        value: "all",
        label: "Todos",
        tipTitle: "Todos os níveis (2–7)",
        items: [
          {
            text: "Níveis 2 a 7 com a mesma chance, sem foco em nível. Bom para competir.",
          },
        ],
      },
    ],
    [],
  );
  const currentEntries = useMemo(
    () =>
      currentHelp.map((h) => ({
        keys: h.keys,
        text: h.text,
        lessonId: lessonForHelpKey(h.keys)?.id,
      })),
    [currentHelp],
  );
  const earlierEntries = useMemo(
    () =>
      earlierHelp.map((h) => ({
        keys: h.keys,
        text: h.text,
        lessonId: lessonForHelpKey(h.keys)?.id,
      })),
    [earlierHelp],
  );

  const previewVisible = !finished && isPreviewVisible(round, settings, plan, now);
  const previewBlocks = useMemo(
    () => (previewVisible ? parseSolutionBlocks(plan.solution) : []),
    [previewVisible, plan.solution],
  );
  const waypointsByLine = useMemo(() => {
    const map = new Map<number, Set<number>>();
    if (!previewVisible) return map;
    const startIdx = Math.max(
      0,
      previewBlocks.findIndex((b) => b.endKeyIndex > plan.matchedKeys),
    );
    for (const pos of motionWaypoints(vim, previewBlocks, startIdx, target.target, activeLevel)) {
      let cols = map.get(pos.line);
      if (cols === undefined) {
        cols = new Set<number>();
        map.set(pos.line, cols);
      }
      cols.add(pos.col);
    }
    return map;
  }, [previewVisible, previewBlocks, plan.matchedKeys, vim, target.target, activeLevel]);

  if (phase === "config") {
    const isAll = settings.level === "all";
    const autoOn = !isAll && adaptive.autoLevel["vim-motion"];
    return (
      <form className="screen config vim" onSubmit={submit}>
        <GroupTabs
          title="Vim"
          tabs={VIM_TABS}
          active="motion"
          onSelect={onSelectTab}
          autoFocusActive={autoFocusTab}
        />
        <p className="muted lead">Leve o cursor até o alvo com o menor número de teclas.</p>

        <Card title="Configuração" className="config-card">
          <div className="fields" data-panel="options">
            <Switch
              label="Nível automático"
              detail={autoOn ? `· agora no nível ${String(settings.level)}` : undefined}
              hint="Ajusta o nível depois de cada rodada para chegar à meta de acerto."
              checked={autoOn}
              disabled={isAll}
              onChange={(checked) => {
                updateAdaptive({
                  autoLevel: { ...adaptive.autoLevel, "vim-motion": checked },
                });
              }}
            />
            {autoOn && (
              <Segmented
                legend="Meta de acerto"
                name="vim-motion-goal"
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
              tipTestId="vim-level-tip"
              hint="Passe o mouse num nível para ver os comandos dele."
              onChange={(level) => {
                change({ level });
              }}
            />
            <div className="code-pairs">
              <Segmented
                legend="Duração"
                name="vim-motion-duration"
                options={ROUND_DURATIONS_S.map((s) => ({
                  value: String(s),
                  label: formatDurationOption(s),
                }))}
                value={String(settings.durationS)}
                onChange={(v) => {
                  change({ durationS: Number(v) });
                }}
              />
              <Segmented
                legend="Prévia da melhor solução"
                name="vim-motion-preview"
                options={PREVIEW_MODES.map((mode) => ({
                  value: mode,
                  label: PREVIEW_MODE_LABELS[mode],
                }))}
                value={previewMode}
                onChange={(v) => {
                  change({ preview: v });
                }}
              />
            </div>
          </div>

          <StartButton />
        </Card>

        <Reference
          id="vim-motion-commands"
          title="Comandos deste nível"
          subtitle={`${String(currentHelp.length)} ${currentHelp.length === 1 ? "comando" : "comandos"} · clique num comando para abrir a lição`}
          className="card reference-card"
        >
          <CommandList entries={currentEntries} onLearn={onLearn} />
          {earlierEntries.length > 0 && (
            <details className="vim-earlier" data-testid="vim-earlier-commands">
              <summary>{`Já valem (níveis 1–${String(activeLevel - 1)})`}</summary>
              <CommandList entries={earlierEntries} onLearn={onLearn} />
            </details>
          )}
        </Reference>

        <PerformanceBlock
          rounds={historyPoints}
          now={clock.wallTime()}
          unit="alvos"
          subtitle="Rodadas com esta mesma configuração."
          note={
            excludedAssisted > 0
              ? `${String(excludedAssisted)} ${excludedAssisted === 1 ? "rodada assistida ficou" : "rodadas assistidas ficaram"} fora das métricas.`
              : undefined
          }
          plateau={historyPlateau}
          recommendations={motionRecs}
          onLearn={onLearn}
          onProgress={
            onProgress !== undefined
              ? () => {
                  onProgress("vim-motion");
                }
              : undefined
          }
          testId="vim-summary"
        />
      </form>
    );
  }

  return (
    <div className="screen vim">
      <div className="typing-area" data-panel="area">
        <textarea
          ref={box}
          className="typing-input"
          aria-label="Teclas do Vim"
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
            if (e.nativeEvent.isComposing) return;
            if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "p") {
              e.preventDefault();
              peek();
              return;
            }
            const action = matchTrainingKey(e, { vim: true });
            if (action === "skip") {
              e.preventDefault();
              const run = latest.current;
              const t = clock.now();
              const base = isPreviewVisible(run.round, run.settings, planRef.current, t)
                ? markAssisted(run.round)
                : run.round;
              const next = skipTarget(base, t);
              if (next.target.index !== run.round.target.index) {
                updatePlan(initialPlan(next.target.solution));
              }
              apply(next);
              return;
            }
            if (action === "restart") {
              e.preventDefault();
              restart();
              return;
            }
            const key = keyFromEvent(e);
            // Dead keys have no Vim key: they must reach the composition.
            if (key === null) return;
            e.preventDefault();
            feed(key);
          }}
        />

        {finished ? (
          <VimResults
            round={round}
            settings={settings}
            onNext={() => {
              restart();
            }}
            onConfigure={exitToConfig}
          />
        ) : (
          <>
            <RoundBar
              metrics={[
                {
                  label: "tempo",
                  value: `${String(remainingS)} s`,
                  testId: "vim-time",
                  tone: "accent",
                },
                { label: "acertos", value: reached },
              ]}
            />
            {previewVisible && (
              <OptimalPreview
                blocks={previewBlocks}
                matchedKeys={plan.matchedKeys}
                onOpenLesson={openLesson}
              />
            )}
            <pre
              className="vim-code"
              data-testid="vim-code"
              data-target-index={target.index}
              onClick={() => {
                box.current?.focus();
              }}
            >
              {target.lines.map((text, line) => (
                <Fragment key={line}>
                  {line > 0 ? "\n" : null}
                  <Line
                    text={text}
                    line={line}
                    cursor={vim.cursor.line === line ? vim.cursor.col : -1}
                    target={target.target.line === line ? target.target.col : -1}
                    waypoints={waypointsByLine.get(line)}
                    solution={target.solution}
                    minimum={target.minimum}
                  />
                </Fragment>
              ))}
            </pre>
            <p className="vim-status" data-testid="vim-status">
              {cmdline !== null ? (
                <span className="vim-pending">{`:${cmdline}`}</span>
              ) : (
                <>
                  <strong>NORMAL</strong>{" "}
                  <span className="vim-pending">{formatKeys(vim.pending)}</span>
                </>
              )}
            </p>
            {round.blocked !== null && (
              <p className="vim-blocked" data-testid="vim-blocked">
                bloqueado neste nível: <code>{round.blocked}</code>
              </p>
            )}
            {round.last !== null && <LastTarget result={round.last} />}
            {!running && (
              <p className="muted typing-round-hint">
                O tempo começa na primeira tecla · :q volta à configuração
              </p>
            )}
          </>
        )}
      </div>

      {openLessonId !== null && <LessonModal lessonId={openLessonId} onClose={closeLesson} />}
    </div>
  );
}

/** "você: 7 teclas · ótimo: 2 (f()". */
function Comparison({ result }: { readonly result: TargetResult }): ReactNode {
  return (
    <>
      {result.skipped ? "pulado" : `você: ${String(result.keys)} teclas`} · ótimo: {result.minimum}{" "}
      (<code>{result.solution}</code>)
    </>
  );
}

function LastTarget({ result }: { readonly result: TargetResult }): ReactNode {
  return (
    <p className="vim-last" data-testid="vim-last">
      <Comparison result={result} />
    </p>
  );
}

function VimResults({
  round,
  settings,
  onNext,
  onConfigure,
}: {
  readonly round: Round;
  readonly settings: VimSettings;
  readonly onNext: () => void;
  readonly onConfigure: () => void;
}): ReactNode {
  const stats = roundStats(round);
  const split = assistedSplit(round.results);
  return (
    <Result
      headline={
        <>
          <strong data-testid="vim-reached">{stats.reached}</strong> alvos
        </>
      }
      pairs={[
        { label: "pulados", value: stats.skipped, testId: "vim-skipped" },
        { label: "eficiência média", value: percent(stats.efficiency), testId: "vim-efficiency" },
        { label: "sem prévia", value: split.withoutPreview, testId: "vim-without-preview" },
        { label: "com prévia", value: split.withPreview, testId: "vim-with-preview" },
      ]}
      worst={
        <ul className="vim-worst" data-testid="vim-worst">
          {stats.worst.map((result) => (
            <li key={result.index}>
              <Comparison result={result} /> · {percent(targetEfficiency(result))}
            </li>
          ))}
        </ul>
      }
      seed={
        <>
          <span data-testid="vim-config">
            {`${round.config.level === "all" ? "Todos" : `nível ${String(round.config.level)}`} · ${String(settings.durationS)} s`}
          </span>{" "}
          · seed <span data-testid="vim-seed">{round.config.seed}</span>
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

/**
 * One line of the snippet. Memoized on plain values: a key moves the cursor
 * on one or two lines, so the others skip rendering.
 */
const Line = memo(function Line({
  text,
  line,
  cursor,
  target,
  waypoints,
  solution,
  minimum,
}: {
  readonly text: string;
  readonly line: number;
  /** Column of the cursor on this line, or -1. */
  readonly cursor: number;
  /** Column of the target on this line, or -1. */
  readonly target: number;
  /** Intermediate path columns on this line, or undefined. */
  readonly waypoints?: ReadonlySet<number>;
  readonly solution: string;
  readonly minimum: number;
}): ReactNode {
  if (cursor < 0 && target < 0 && (waypoints === undefined || waypoints.size === 0)) return text;
  return (
    <>
      {[...text].map((ch, col) => {
        if (col === cursor) {
          return (
            <span
              key={col}
              className="vim-cursor"
              data-testid="vim-cursor"
              data-line={line}
              data-col={col}
            >
              {ch}
            </span>
          );
        }
        if (col === target) {
          return (
            <span
              key={col}
              className="vim-target"
              data-testid="vim-target"
              data-line={line}
              data-col={col}
              data-solution={solution}
              data-minimum={minimum}
            >
              {ch}
            </span>
          );
        }
        if (waypoints?.has(col) === true) {
          return (
            <span
              key={col}
              className="vim-waypoint"
              data-testid="vim-waypoint"
              data-line={line}
              data-col={col}
            >
              {ch}
            </span>
          );
        }
        return ch;
      })}
    </>
  );
});
