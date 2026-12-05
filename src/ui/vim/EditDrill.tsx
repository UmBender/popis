import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../../core/clock";
import { charKindsByLine, type HighlightLang } from "../../highlight/tokenize";
import { editEvents } from "../../stats/derive";
import {
  chooseNextLevel,
  defaultLevelRatings,
  INITIAL_ELO,
  replayElo,
  TARGET_ACCURACY_STEPS,
} from "../../stats/elo";
import { kcStats } from "../../stats/kc";
import { recommendForDrill } from "../../stats/recommend";
import {
  loadAdaptiveSettings,
  saveAdaptiveSettings,
  type AdaptiveSettings,
} from "../../storage/adaptive";
import { CORPUS } from "../../typing/corpus";
import { synClass } from "../Highlight";
import { loadEvents, recordEvents } from "../../storage/events";
import type { KeyValueStore } from "../../storage/history";
import {
  appendVimEditResult,
  assistedEditRoundCount,
  defaultPreviewMode,
  loadVimEditResults,
  parseVimEditSettings,
  saveVimEditSettings,
  type VimEditSettings,
} from "../../storage/vim";
import { ALL_LESSONS, lessonForHelpKey } from "../../vim/curriculum";
import { diffText } from "../../vim/diff";
import { EDIT_KIND_LABELS, type EditKind } from "../../vim/drills/edit";
import { EDIT_HELP } from "../../vim/edit-help";
import {
  EDIT_LEVEL_DETAILS,
  EDIT_LEVEL_NAMES,
  EDIT_LEVELS,
  editSelectionLabel,
  isEditLevel,
  type EditLevel,
  type EditSelection,
} from "../../vim/edit-levels";
import {
  editEfficiency,
  editIdleMs,
  editRemainingMs,
  editRoundStats,
  isEditRoundFinished,
  markEditAssisted,
  pauseEditRound,
  pressEditRoundKey,
  resumeEditRound,
  skipEdit,
  startEditRound,
  tickEditRound,
  type EditResult,
  type EditRound,
} from "../../vim/edit-round";
import { formatKeys, keyFromEvent, parseKeys, type Key } from "../../vim/keys";
import {
  assistedSplit,
  eventsToSamples,
  parseSolutionBlocks,
  PREVIEW_MODE_LABELS,
  PREVIEW_MODES,
  recalculateEditPreview,
  shouldShowPreview,
  type CommandSample,
  type PreviewMode,
} from "../../vim/preview";
import { listRegisters } from "../../vim/registers";
import { ROUND_DURATIONS_S } from "../../vim/round";
import type { VimState } from "../../vim/state";
import { selectionRange } from "../../vim/visual";
import { matchTrainingKey } from "../keys";
import { detectPlateau, weeklyRate } from "../../stats/learning";
import { Recommendations } from "../Recommendations";
import { RoundHistory } from "../shell/History";
import { PanelTitle, Reference, useRunning } from "../shell/panel";
import { Result } from "../shell/Result";
import { RoundBar } from "../shell/RoundBar";
import { LessonModal, OptimalPreview } from "./Preview";

export type EditPracticeFocus = {
  readonly title: string;
  readonly kinds: readonly EditKind[];
};

type Props = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  /** Seed of each new round. */
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly settings: VimEditSettings;
  /** Called with the settings the screen saved. */
  readonly onSettings: (settings: VimEditSettings) => void;
  /** Told when a round starts and ends, so the window hides the tree (T18). */
  readonly onRunning?: (running: boolean) => void;
  /** Switches to the Vim Learn screen (T19 AC-7, T20 AC-5). */
  readonly onLearn?: (lessonId?: string) => void;
  /** Jump to this item's section in Evolução (T23 AC-5). */
  readonly onProgress?: (sectionId: "vim-motion" | "vim-edit") => void;
  /** Ephemeral focused practice opened from a Learn lesson (T92 AC-5). */
  readonly practiceFocus?: EditPracticeFocus | null;
  /** Exits focused practice back to level selection (T92 AC-5). */
  readonly onExitPractice?: () => void;
};

const TICK_MS = 100;

/** One round being played. `run` changes on every new round, to refocus the box. */
type Run = {
  readonly settings: VimEditSettings;
  readonly round: EditRound;
  readonly run: number;
  readonly focused: boolean;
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

function newRun(
  settings: VimEditSettings,
  practiceFocus: EditPracticeFocus | null | undefined,
  seed: number,
  run: number,
): Run {
  const focused = practiceFocus != null;
  const round = startEditRound(
    focused
      ? { durationMs: settings.durationS * 1000, seed, kinds: practiceFocus.kinds }
      : { durationMs: settings.durationS * 1000, seed, level: settings.level },
  );
  return { settings, round, run, focused };
}

/** The mode as the status bar of Vim shows it. */
export function modeLabel(vim: VimState): string {
  if (vim.mode === "insert") return "INSERT";
  if (vim.mode === "visual") {
    const kind = vim.visual?.kind;
    return kind === "line" ? "V-LINE" : kind === "block" ? "V-BLOCK" : "VISUAL";
  }
  return "NORMAL";
}

const percent = (fraction: number): string => `${String(Math.round(fraction * 100))}%`;

/** The Vim edit drill (ADR-T14-1): make the buffer equal to the after. */
export function EditDrill({
  clock,
  store,
  newSeed,
  onBack,
  settings,
  onSettings,
  onRunning,
  onLearn,
  onProgress,
  practiceFocus,
  onExitPractice,
}: Props): ReactNode {
  const [current, setCurrent] = useState<Run>(() => newRun(settings, practiceFocus, newSeed(), 0));
  const [results, setResults] = useState(() => loadVimEditResults(store));
  const [defaultPreview] = useState<PreviewMode>(() => defaultPreviewMode(store));
  const [now, setNow] = useState(() => clock.now());
  const [plan, setPlan] = useState<PreviewPlan>(() => initialPlan(current.round.target.reference));
  const [openLessonId, setOpenLessonId] = useState<string | null>(null);
  const [hoveredLevel, setHoveredLevel] = useState<EditSelection | null>(null);
  const [adaptive, setAdaptive] = useState<AdaptiveSettings>(() => loadAdaptiveSettings(store));
  // The latest run, plan, seed generator and focus, read by event handlers between renders.
  const latest = useRef(current);
  const planRef = useRef(plan);
  const box = useRef<HTMLTextAreaElement>(null);

  const [storedSamples, setStoredSamples] = useState<readonly CommandSample[]>(() =>
    eventsToSamples(loadEvents(store), "vim.edit"),
  );

  const updateAdaptive = (patch: Partial<AdaptiveSettings>) => {
    const next: AdaptiveSettings = { ...adaptive, ...patch };
    saveAdaptiveSettings(store, next);
    setAdaptive(next);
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
    (s: VimEditSettings): PreviewMode => s.preview ?? defaultPreview,
    [defaultPreview],
  );

  const samplesFor = useCallback(
    (round: EditRound): readonly CommandSample[] => [
      ...storedSamples,
      ...round.results.map((r) => ({
        solution: r.reference,
        efficiency: Math.min(1, editEfficiency(r)),
      })),
    ],
    [storedSamples],
  );

  const isPreviewVisible = useCallback(
    (round: EditRound, s: VimEditSettings, p: PreviewPlan, at: number): boolean =>
      shouldShowPreview({
        mode: previewModeOf(s),
        solution: round.target.reference,
        minimum: round.target.referenceKeys,
        keysTyped: round.keys,
        idleMs: editIdleMs(round, at),
        peeked: p.peeked,
        history: samplesFor(round),
      }),
    [previewModeOf, samplesFor],
  );

  const apply = useCallback(
    (round: EditRound) => {
      const run = latest.current;
      if (round === run.round) return;
      if (!isEditRoundFinished(run.round) && isEditRoundFinished(round) && !run.focused) {
        const stats = editRoundStats(round);
        const split = assistedSplit(round.results);
        const at = clock.wallTime();
        appendVimEditResult(store, {
          version: 1,
          kind: "edit",
          level: round.config.level,
          durationS: round.config.durationMs / 1000,
          seed: round.config.seed,
          reached: stats.reached,
          skipped: stats.skipped,
          efficiency: stats.efficiency,
          finishedAt: at,
          assisted: split.anyAssisted,
        });
        recordEvents(store, editEvents(round, at), at);
        const allEvents = loadEvents(store);
        const curAdaptive = loadAdaptiveSettings(store);
        let nextSettings = run.settings;
        if (curAdaptive.autoLevel["vim-edit"] && isEditLevel(round.config.level)) {
          const vimEv = allEvents.filter((e) => e.drill === "vim.edit");
          const elo = replayElo(vimEv, at);
          const vals = Object.values(elo.users).map((u) => u.rating);
          const userRating =
            vals.length > 0 ? vals.reduce((a, b) => a + b, 0) / vals.length : INITIAL_ELO;
          const nextLevel = chooseNextLevel({
            currentLevel: round.config.level,
            userRating,
            levelRatings: defaultLevelRatings(EDIT_LEVELS.length),
            targetAccuracy: curAdaptive.targetAccuracy,
          }) as EditLevel;
          if (nextLevel !== run.settings.level) {
            nextSettings = { ...run.settings, level: nextLevel };
            saveVimEditSettings(store, nextSettings);
            onSettings(nextSettings);
          }
        }
        setResults(loadVimEditResults(store));
        setStoredSamples(eventsToSamples(allEvents, "vim.edit"));
        show({ ...run, settings: nextSettings, round });
        return;
      }
      show({ ...run, round });
    },
    [clock, onSettings, show, store],
  );

  const { round } = current;
  const previewMode = previewModeOf(current.settings);
  const finished = isEditRoundFinished(round);
  const paused = round.pausedAt !== null;
  const running = round.startedAt !== null && !finished && !paused;
  useRunning(onRunning, running || paused);

  useEffect(() => {
    box.current?.focus();
  }, [current.run]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const t = clock.now();
      setNow(t);
      const run = latest.current;
      let next = tickEditRound(run.round, t);
      if (!next.finished && isPreviewVisible(next, run.settings, planRef.current, t)) {
        if (planRef.current.dirty) {
          const recalc = recalculateEditPreview(next.vim, next.target);
          updatePlan({
            solution: recalc,
            keys: parseKeys(recalc),
            matchedKeys: 0,
            peeked: planRef.current.peeked,
            dirty: false,
          });
        }
        next = markEditAssisted(next);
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
      setHoveredLevel(null);
      updatePlan(initialPlan(next.round.target.reference));
      show(next);
    },
    [show, updatePlan],
  );

  const prevFocus = useRef(practiceFocus);
  useEffect(() => {
    if (prevFocus.current === practiceFocus) return;
    prevFocus.current = practiceFocus;
    resetRun(newRun(latest.current.settings, practiceFocus, newSeed(), latest.current.run + 1));
  }, [practiceFocus, newSeed, resetRun]);

  const exit = () => {
    const run = latest.current;
    resetRun(newRun(run.settings, practiceFocus, run.round.config.seed, run.run));
    box.current?.blur();
  };

  const feed = (key: Key) => {
    const run = latest.current;
    if (run.round.pausedAt !== null || run.round.finished) return;
    const { vim } = run.round;
    if (vim.mode === "cmdline" && key === "<CR>" && vim.cmdline?.trim() === "q") {
      exit();
      return;
    }
    const t = clock.now();
    const curPlan = planRef.current;
    const visibleBefore = isPreviewVisible(run.round, run.settings, curPlan, t);
    const prepared = visibleBefore ? markEditAssisted(run.round) : run.round;
    let nextRound = pressEditRoundKey(prepared, key, t);
    if (nextRound.target.index !== run.round.target.index) {
      updatePlan(initialPlan(nextRound.target.reference));
      apply(nextRound);
      return;
    }
    if (run.round.closingEsc && key === "<Esc>") {
      apply(nextRound);
      return;
    }
    const onPath = !curPlan.dirty && key === curPlan.keys[curPlan.matchedKeys];
    const nextPlanBase: PreviewPlan = onPath
      ? { ...curPlan, matchedKeys: curPlan.matchedKeys + 1 }
      : { ...curPlan, dirty: true };
    const visibleAfter = isPreviewVisible(nextRound, run.settings, nextPlanBase, t);
    if (visibleAfter) {
      nextRound = markEditAssisted(nextRound);
      if (nextPlanBase.dirty) {
        const recalc = recalculateEditPreview(nextRound.vim, nextRound.target);
        updatePlan({
          solution: recalc,
          keys: parseKeys(recalc),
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

  const restart = (next = latest.current.settings) => {
    resetRun(newRun(next, practiceFocus, newSeed(), latest.current.run + 1));
  };

  /** Applies an option from the form, validated like stored settings. */
  const change = (patch: Readonly<Record<string, unknown>>) => {
    const updated = parseVimEditSettings({ ...latest.current.settings, ...patch });
    saveVimEditSettings(store, updated);
    onSettings(updated);
    restart(updated);
  };

  const peek = () => {
    const run = latest.current;
    if (run.round.finished || run.round.pausedAt !== null) return;
    const cur = planRef.current;
    if (cur.dirty) {
      const recalc = recalculateEditPreview(run.round.vim, run.round.target);
      updatePlan({
        solution: recalc,
        keys: parseKeys(recalc),
        matchedKeys: 0,
        peeked: true,
        dirty: false,
      });
    } else {
      updatePlan({ ...cur, peeked: true });
    }
    apply(markEditAssisted(run.round));
  };

  const openLesson = useCallback(
    (lessonId: string) => {
      setOpenLessonId(lessonId);
      apply(pauseEditRound(latest.current.round, clock.now()));
    },
    [apply, clock],
  );

  const closeLesson = useCallback(() => {
    setOpenLessonId(null);
    const t = clock.now();
    setNow(t);
    apply(resumeEditRound(latest.current.round, t));
    box.current?.focus();
  }, [apply, clock]);

  const { target, vim } = round;
  const lang = CORPUS.find((snippet) => snippet.id === target.snippetId)?.language ?? null;
  const masks = useMemo(
    () => diffText(vim.lines.join("\n"), target.after.join("\n")),
    [vim.lines, target.after],
  );
  const historyMatched = results.filter(
    (r) =>
      r.level === current.settings.level &&
      r.durationS === current.settings.durationS &&
      !r.assisted,
  );
  const historyScores = historyMatched.map((r) => r.reached);
  const historyPoints = historyMatched.map((r) => ({
    at: r.finishedAt,
    score: (r.reached / r.durationS) * 60,
  }));
  const historyRate = weeklyRate(historyPoints, clock.wallTime());
  const historyPlateau = detectPlateau(historyPoints);
  const vimEditEvents = useMemo(
    () => (results.length >= 0 ? loadEvents(store).filter((e) => e.drill === "vim.edit") : []),
    [store, results.length],
  );
  const editRecs = useMemo(
    () =>
      recommendForDrill({
        drillId: "vim-edit",
        isVim: true,
        plateau: historyPlateau,
        events: vimEditEvents,
        kcs: kcStats(vimEditEvents),
        now: clock.wallTime(),
        findLesson: (kc) =>
          ALL_LESSONS.find(
            (l) =>
              l.practice.drill === "edit" && (l.practice.kinds as readonly string[]).includes(kc),
          )?.id,
        labelOfKc: (kc) => EDIT_KIND_LABELS[kc as EditKind] ?? kc,
      }),
    [historyPlateau, vimEditEvents, clock],
  );
  const excludedAssisted = assistedEditRoundCount(
    results,
    current.settings.level,
    current.settings.durationS,
  );
  const remainingS = Math.ceil(
    editRemainingMs(round, Math.max(now, round.startedAt ?? now)) / 1000,
  );
  const reached = round.results.filter((r) => !r.skipped).length;
  const insert = vim.mode === "insert";
  const isAll = current.settings.level === "all";

  const previewVisible = !finished && isPreviewVisible(round, current.settings, plan, now);
  const previewBlocks = useMemo(
    () => (previewVisible ? parseSolutionBlocks(plan.solution) : []),
    [previewVisible, plan.solution],
  );

  const helpList = useMemo(
    () => (
      <ul>
        {EDIT_HELP.map((help) => {
          const lesson = lessonForHelpKey(help.keys);
          return (
            <li key={help.keys}>
              <code>{help.keys}</code> — {help.text}
              {lesson !== undefined && onLearn !== undefined && (
                <>
                  {" "}
                  <button
                    type="button"
                    className="link vim-cmd-learn"
                    onClick={() => {
                      onLearn(lesson.id);
                    }}
                  >
                    aprender
                  </button>
                </>
              )}
              {help.example !== undefined && (
                <>
                  <br />
                  <span className="muted">ex.: {help.example}</span>
                </>
              )}
            </li>
          );
        })}
      </ul>
    ),
    [onLearn],
  );

  return (
    <div className="screen vim vim-edit">
      <PanelTitle title="Edição">Deixe o texto igual ao depois com o mínimo de teclas.</PanelTitle>

      {!running && (
        <div className="vim-options-block" data-panel="options">
          {practiceFocus != null ? (
            <div className="vim-practice-focus" data-testid="vim-practice-focus">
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
            <div className="seg-field">
              <span className="seg-legend" id="vim-edit-level-label">
                Nível
              </span>
              <div className="seg" role="radiogroup" aria-labelledby="vim-edit-level-label">
                {EDIT_LEVELS.map((level) => (
                  <label
                    key={level}
                    onMouseEnter={() => {
                      setHoveredLevel(level);
                    }}
                    onMouseLeave={() => {
                      setHoveredLevel((prev) => (prev === level ? null : prev));
                    }}
                  >
                    <input
                      type="radio"
                      name="vim-edit-level"
                      value={String(level)}
                      checked={current.settings.level === level}
                      onFocus={() => {
                        setHoveredLevel(level);
                      }}
                      onBlur={() => {
                        setHoveredLevel((prev) => (prev === level ? null : prev));
                      }}
                      onChange={() => {
                        change({ level });
                      }}
                    />
                    {`${String(level)} · ${EDIT_LEVEL_NAMES[level]}`}
                  </label>
                ))}
                <label
                  onMouseEnter={() => {
                    setHoveredLevel("all");
                  }}
                  onMouseLeave={() => {
                    setHoveredLevel((prev) => (prev === "all" ? null : prev));
                  }}
                >
                  <input
                    type="radio"
                    name="vim-edit-level"
                    value="all"
                    checked={current.settings.level === "all"}
                    onFocus={() => {
                      setHoveredLevel("all");
                    }}
                    onBlur={() => {
                      setHoveredLevel((prev) => (prev === "all" ? null : prev));
                    }}
                    onChange={() => {
                      change({ level: "all" });
                    }}
                  />
                  Todos
                </label>
              </div>
              {hoveredLevel !== null && (
                <p className="muted vim-level-tip" data-testid="vim-level-tip" role="status">
                  {hoveredLevel === "all"
                    ? "Todos os 36 tipos com a mesma chance (sem nível automático)."
                    : `${EDIT_LEVEL_NAMES[hoveredLevel]}: ${EDIT_LEVEL_DETAILS[hoveredLevel]}`}
                </p>
              )}
            </div>
          )}

          <div className="vim-options" role="group" aria-label="Opções">
            <label htmlFor="vim-duration">Duração</label>
            <select
              id="vim-duration"
              value={current.settings.durationS}
              onChange={(e) => {
                change({ durationS: Number(e.target.value) });
              }}
            >
              {ROUND_DURATIONS_S.map((s) => (
                <option key={s} value={s}>
                  {`${String(s)} s`}
                </option>
              ))}
            </select>
            <label htmlFor="vim-preview-mode">Prévia do ótimo</label>
            <select
              id="vim-preview-mode"
              value={previewMode}
              onChange={(e) => {
                change({ preview: e.target.value });
              }}
            >
              {PREVIEW_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {PREVIEW_MODE_LABELS[mode]}
                </option>
              ))}
            </select>
            {practiceFocus == null && (
              <>
                <label className="op">
                  <input
                    type="checkbox"
                    checked={!isAll && adaptive.autoLevel["vim-edit"]}
                    disabled={isAll}
                    onChange={(e) => {
                      updateAdaptive({
                        autoLevel: { ...adaptive.autoLevel, "vim-edit": e.target.checked },
                      });
                    }}
                  />
                  Nível automático
                </label>
                {!isAll && adaptive.autoLevel["vim-edit"] && (
                  <>
                    <label htmlFor="vim-edit-auto-target">Meta de acerto</label>
                    <select
                      id="vim-edit-auto-target"
                      aria-label="Meta de acerto"
                      value={String(adaptive.targetAccuracy)}
                      onChange={(e) => {
                        updateAdaptive({ targetAccuracy: Number(e.target.value) });
                      }}
                    >
                      {TARGET_ACCURACY_STEPS.map((step) => (
                        <option key={step} value={String(step)}>
                          {`${String(Math.round(step * 100))}%`}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </>
            )}
          </div>
          <Recommendations items={editRecs} onLearn={onLearn} />
        </div>
      )}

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
                ? markEditAssisted(run.round)
                : run.round;
              const next = skipEdit(base, t);
              if (next.target.index !== run.round.target.index) {
                updatePlan(initialPlan(next.target.reference));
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
          <EditResults
            round={round}
            settings={current.settings}
            onNext={() => {
              restart();
            }}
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
            <div className="vim-buffers">
              <pre
                className="vim-code"
                data-testid="vim-code"
                data-edit-index={target.index}
                onClick={() => {
                  box.current?.focus();
                }}
              >
                <Buffer
                  lines={vim.lines}
                  mask={masks.aMask}
                  mark="vim-diff-del"
                  cursor={vim.mode === "cmdline" ? null : vim.cursor}
                  insert={insert}
                  selection={(line) => selectionRange(vim, line)}
                  lang={lang}
                />
              </pre>
              <pre className="vim-after" data-testid="vim-after" data-reference={target.reference}>
                <Buffer
                  lines={target.after}
                  mask={masks.bMask}
                  mark="vim-diff-add"
                  cursor={null}
                  lang={lang}
                />
              </pre>
            </div>
            <p className="vim-status" data-testid="vim-status">
              {vim.mode === "cmdline" ? (
                <span className="vim-pending">{`:${vim.cmdline ?? ""}`}</span>
              ) : (
                <>
                  <strong>{modeLabel(vim)}</strong>{" "}
                  {vim.recording !== null && (
                    <span className="vim-recording">{`gravando @${vim.recording.name}`}</span>
                  )}{" "}
                  <span className="vim-pending">{formatKeys(vim.pending)}</span>
                </>
              )}
            </p>
            <Registers vim={vim} />
            {round.last !== null && <LastEdit result={round.last} />}
          </>
        )}
      </div>

      {!running && (
        <RoundHistory
          scores={historyScores}
          excluded={excludedAssisted}
          weeklyRate={historyRate}
          plateau={historyPlateau}
          onProgress={
            onProgress !== undefined
              ? () => {
                  onProgress("vim-edit");
                }
              : undefined
          }
          unit="edições"
          testId="vim-summary"
        />
      )}

      {!running && (
        <Reference id="vim-edit-commands" title="Comandos" className="vim-commands">
          {helpList}
        </Reference>
      )}

      <div className="actions">
        <button type="button" onClick={onBack}>
          Voltar
        </button>
      </div>

      {openLessonId !== null && <LessonModal lessonId={openLessonId} onClose={closeLesson} />}
    </div>
  );
}

/** The registers that hold something, as `:reg` lists them. */
function Registers({ vim }: { readonly vim: VimState }): ReactNode {
  const lines = listRegisters(vim);
  return (
    <div
      className="vim-registers"
      data-testid="vim-registers"
      role="region"
      aria-label="Registradores"
    >
      <p className="muted">Registradores</p>
      {lines.length === 0 ? (
        <p className="muted">Nenhum registrador com texto.</p>
      ) : (
        <ul>
          {lines.map((line) => (
            <li key={line.name} data-register={line.name}>
              <code>{`"${line.name}`}</code> <span className="muted">{line.type}</span>{" "}
              <code>{line.text}</code>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "você: 9 · referência: 4 (ci(x<Esc>)". */
function Comparison({ result }: { readonly result: EditResult }): ReactNode {
  return (
    <>
      {result.skipped ? "pulado" : `você: ${String(result.keys)}`} · referência:{" "}
      {result.referenceKeys} (<code>{result.reference}</code>)
    </>
  );
}

function LastEdit({ result }: { readonly result: EditResult }): ReactNode {
  return (
    <p className="vim-last" data-testid="vim-last">
      <Comparison result={result} />
    </p>
  );
}

function EditResults({
  round,
  settings,
  onNext,
}: {
  readonly round: EditRound;
  readonly settings: VimEditSettings;
  readonly onNext: () => void;
}): ReactNode {
  const stats = editRoundStats(round);
  const split = assistedSplit(round.results);
  return (
    <Result
      headline={
        <>
          <strong data-testid="vim-reached">{stats.reached}</strong> edições
        </>
      }
      pairs={[
        { label: "puladas", value: stats.skipped, testId: "vim-skipped" },
        { label: "eficiência média", value: percent(stats.efficiency), testId: "vim-efficiency" },
        { label: "sem prévia", value: split.withoutPreview, testId: "vim-without-preview" },
        { label: "com prévia", value: split.withPreview, testId: "vim-with-preview" },
      ]}
      extra={
        stats.efficiency > 1 ? (
          <p className="vim-better" data-testid="vim-better">
            melhor que a referência
          </p>
        ) : undefined
      }
      worst={
        <ul className="vim-worst" data-testid="vim-worst">
          {stats.worst.map((result) => (
            <li key={result.index}>
              <Comparison result={result} /> · {percent(editEfficiency(result))}
            </li>
          ))}
        </ul>
      }
      seed={
        <>
          <span data-testid="vim-config">
            {round.config.level !== undefined
              ? `${editSelectionLabel(round.config.level)} · ${String(settings.durationS)} s`
              : `${String(settings.durationS)} s`}
          </span>{" "}
          · seed <span data-testid="vim-seed">{round.config.seed}</span>
        </>
      }
      onPlayAgain={onNext}
    />
  );
}

/**
 * The lines with the characters of `mask` marked, and the block cursor. In
 * insert mode the cursor is a bar and may sit past the last character.
 */
export function Buffer({
  lines,
  mask,
  mark,
  cursor,
  insert = false,
  selection,
  lang = null,
}: {
  readonly lines: readonly string[];
  readonly mask: readonly boolean[];
  readonly mark: string;
  readonly cursor: { readonly line: number; readonly col: number } | null;
  readonly insert?: boolean;
  /** The columns `[from, to)` of a line that are selected (visual mode). */
  readonly selection?: (line: number) => { readonly from: number; readonly to: number } | null;
  /** Syntax highlight language; null leaves the text plain. */
  readonly lang?: HighlightLang | null;
}): ReactNode {
  const kinds = useMemo(() => charKindsByLine(lang, lines), [lang, lines]);
  // Where each line starts in the text the mask was made from.
  const starts = lines.map((_, i) => lines.slice(0, i).reduce((sum, l) => sum + l.length + 1, 0));
  return (
    <>
      {lines.map((text, line) => {
        const base = starts[line] as number;
        const at = cursor !== null && cursor.line === line ? cursor.col : -1;
        const chars = [...text];
        if (at >= chars.length) chars.push(" ");
        const selected = selection?.(line) ?? null;
        return (
          <Fragment key={line}>
            {line > 0 ? "\n" : null}
            {chars.map((ch, col) => {
              const marked = mask[base + col] === true && col < text.length;
              const picked = selected !== null && col >= selected.from && col < selected.to;
              const className = [
                col === at ? `vim-cursor${insert ? " vim-insert" : ""}` : "",
                marked ? mark : "",
                picked && col < text.length ? "vim-selected" : "",
              ]
                .filter(Boolean)
                .join(" ");
              if (className === "") {
                const kind = col < text.length ? (kinds[line]?.[col] ?? "plain") : "plain";
                if (kind === "plain") return ch;
                return (
                  <span key={col} className={synClass(kind)}>
                    {ch}
                  </span>
                );
              }
              return col === at ? (
                <span
                  key={col}
                  className={className}
                  data-testid="vim-cursor"
                  data-line={line}
                  data-col={col}
                >
                  {ch}
                </span>
              ) : (
                <span key={col} className={className}>
                  {ch}
                </span>
              );
            })}
          </Fragment>
        );
      })}
    </>
  );
}
