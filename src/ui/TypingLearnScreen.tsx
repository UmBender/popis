import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import { learnEvents, traceLesson, type KeyTrace } from "../stats/keytrace";
import { recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import {
  loadTypingLearn,
  passTypingStage,
  setTypingLearnLayout,
  type TypingLearnProgress,
  type TypingLearnStages,
} from "../storage/typing-learn";
import { compositionHint } from "../typing/learn/accents";
import {
  curriculum,
  evaluateStage,
  isLessonUnlocked,
  isStageUnlocked,
  LESSON_STAGES,
  nextStage,
  stagePassed,
  type LessonSpec,
  type LessonStage,
  type StageSpec,
  type UnitSpec,
} from "../typing/learn/curriculum";
import { KEYBOARD_LAYOUTS, keyStroke, LAYOUTS, type KeyboardLayout } from "../typing/learn/layouts";
import {
  expectedStep,
  isLessonDone,
  lessonAccuracy,
  lessonElapsedMs,
  lessonWpm,
  pressDeadKey,
  pressKey,
  requiredShiftFor,
  startLesson,
  stepKey,
  type LessonState,
  type ShiftCode,
} from "../typing/learn/lesson-engine";
import { generateLesson } from "../typing/learn/lesson-text";
import { Button } from "./common/Button";
import { Card } from "./common/Card";
import { Segmented } from "./common/Form";
import { GroupTabs } from "./common/GroupTabs";
import {
  LearnTrack,
  type LearnSectionStatus,
  type LearnTaskStatus,
  type LearnTrackSection,
} from "./learn/LearnTrack";
import {
  fingerLabel,
  keyCaption,
  lessonHint,
  shiftLabel,
  showsKeyboardHelp,
} from "./learn/typing-help";
import { VirtualKeyboard } from "./learn/VirtualKeyboard";
import { useRunning } from "./shell/panel";
import { RoundBar, type RoundMetric } from "./shell/RoundBar";
import { TYPING_TABS, type TypingTabId } from "./TypingScreen";
import "./TypingLearnScreen.css";

/**
 * The typing path screen (T117, T132): `.screen.config` with `GroupTabs`,
 * `Segmented` layout selector, `LearnTrack` units/lessons, focused lesson view
 * with `RoundBar` (no `GroupTabs`), and structured `Result`-aligned summary.
 */
export type TypingLearnScreenProps = {
  readonly clock: Clock;
  readonly store: KeyValueStore;
  readonly newSeed: () => number;
  readonly onBack: () => void;
  readonly onRunning?: (running: boolean) => void;
  readonly onSelectTab?: (tab: TypingTabId) => void;
  readonly autoFocusTab?: boolean;
};

type Open = {
  readonly unit: UnitSpec;
  readonly lesson: LessonSpec;
  readonly stage: LessonStage;
  readonly state: LessonState;
  readonly wrongKeys: readonly string[];
  readonly trace: KeyTrace;
  readonly seed: number;
};

const LAYOUT_LABELS: Readonly<Record<KeyboardLayout, string>> = {
  abnt2: LAYOUTS.abnt2.name,
  us: LAYOUTS.us.name,
};

const percent = (ratio: number): number => Math.round(ratio * 100);

function defaultStageFor(
  lessonId: string,
  passed: ReadonlySet<string>,
  stages: TypingLearnStages,
): LessonStage {
  if (passed.has(lessonId)) return 1;
  const done = stages[lessonId] ?? [];
  return LESSON_STAGES.find((s) => !done.includes(s)) ?? 1;
}

function stageTargetText(stage: StageSpec): string {
  const base = `Meta: precisão ≥ ${percent(stage.accuracyTarget)}%`;
  if (stage.wpmTarget === null || stage.maxSeconds === null) return base;
  return `${base} · até ${stage.maxSeconds} s · ≥ ${stage.wpmTarget} ppm`;
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    target.closest("button, a, summary, input, select, textarea, [contenteditable]") !== null
  );
}

function isDone(current: Open): boolean {
  return isLessonDone(current.state);
}

export function TypingLearnScreen({
  clock,
  store,
  newSeed,
  onRunning,
  onSelectTab,
  autoFocusTab = false,
}: TypingLearnScreenProps): ReactNode {
  const [progress, setProgress] = useState<TypingLearnProgress>(() => loadTypingLearn(store));
  const [open, setOpen] = useState<Open | null>(null);
  const [now, setNow] = useState(() => clock.now());
  const [heldKeys, setHeldKeys] = useState<ReadonlySet<string>>(() => new Set());
  const openRef = useRef<Open | null>(null);
  const enterActionRef = useRef<(() => void) | null>(null);
  const heldKeysRef = useRef<Set<string>>(new Set());
  const activeShiftsRef = useRef<Set<ShiftCode>>(new Set());
  const { layout } = progress;
  const units = useMemo(() => curriculum(layout), [layout]);
  const passed = useMemo(() => new Set(progress.passed[layout]), [progress, layout]);
  const stagesProgress = progress.stages[layout];
  const next = nextStage(units, passed, stagesProgress);
  const nextUnit = next === null ? null : next.unit;

  const running = open !== null && !isLessonDone(open.state);
  useRunning(onRunning, running);

  const update = (value: Open | null) => {
    openRef.current = value;
    setOpen(value);
  };

  const clearHeldState = () => {
    if (heldKeysRef.current.size > 0) {
      heldKeysRef.current.clear();
      setHeldKeys(new Set());
    }
    activeShiftsRef.current.clear();
  };

  const begin = (unit: UnitSpec, lesson: LessonSpec, stage: LessonStage) => {
    if (document.activeElement instanceof HTMLButtonElement) {
      document.activeElement.blur();
    }
    clearHeldState();
    const seed = newSeed();
    setNow(clock.now());
    update({
      unit,
      lesson,
      stage,
      state: startLesson(generateLesson(layout, lesson, seed, stage)),
      wrongKeys: [],
      trace: [],
      seed,
    });
  };

  /** One `typing.learn` event per typed word (T118); nothing without keys. */
  const record = (current: Open) => {
    if (current.trace.length === 0) return;
    const at = clock.wallTime();
    const events = learnEvents(current.trace, {
      at,
      config: `${layout}|${current.lesson.id}`,
      kc: `typing.learn.${current.unit.id}`,
      seed: current.seed,
      target: current.state.target,
    });
    recordEvents(store, events, at);
  };

  const finish = (current: Open) => {
    const at = clock.now();
    const stageSpec = current.lesson.stages[current.stage - 1]!;
    const result = {
      accuracy: lessonAccuracy(current.state),
      wpm: lessonWpm(current.state, at),
      elapsedMs: lessonElapsedMs(current.state, at),
    };
    if (stagePassed(stageSpec, result)) {
      setProgress(passTypingStage(store, layout, current.lesson.id, current.stage));
    }
  };

  const nextStageAction =
    open !== null && open.stage < 3
      ? () => {
          begin(open.unit, open.lesson, (open.stage + 1) as LessonStage);
        }
      : null;
  const nextLessonAction =
    open !== null && open.stage === 3 && next !== null
      ? () => {
          begin(next.unit, next.lesson, next.stage.stage);
        }
      : null;

  useEffect(() => {
    if (open === null) {
      enterActionRef.current =
        next !== null
          ? () => {
              begin(next.unit, next.lesson, next.stage.stage);
            }
          : null;
      return;
    }
    if (!isDone(open)) {
      enterActionRef.current = null;
      return;
    }
    const stageSpec = open.lesson.stages[open.stage - 1]!;
    const at = clock.now();
    const outcome = evaluateStage(stageSpec, {
      accuracy: lessonAccuracy(open.state),
      wpm: lessonWpm(open.state, at),
      elapsedMs: lessonElapsedMs(open.state, at),
    });
    if (outcome.passed) {
      enterActionRef.current = nextStageAction ?? nextLessonAction;
    } else {
      const { unit, lesson, stage } = open;
      enterActionRef.current = () => {
        begin(unit, lesson, stage);
      };
    }
  });

  const timedActive =
    open !== null &&
    !isDone(open) &&
    open.state.startedAt !== null &&
    open.lesson.stages[open.stage - 1]!.maxSeconds !== null;

  useEffect(() => {
    if (!timedActive) return;
    const id = window.setInterval(() => {
      setNow(clock.now());
    }, 250);
    return () => {
      window.clearInterval(id);
    };
  }, [timedActive, clock]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const current = openRef.current;
      if (event.key === "Enter" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        if (
          (current === null || isDone(current)) &&
          enterActionRef.current !== null &&
          !isInteractiveTarget(event.target)
        ) {
          event.preventDefault();
          enterActionRef.current();
          return;
        }
      }
      if (current === null) return;
      if (event.key === "Escape") {
        event.preventDefault();
        clearHeldState();
        if (!isDone(current)) record(current);
        update(null);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || isDone(current)) return;
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
        activeShiftsRef.current.add(event.code);
      }
      const anchor = current.lesson.anchorKey?.toLowerCase();
      if (event.key.length === 1) {
        const lower = event.key.toLowerCase();
        if (!heldKeysRef.current.has(lower)) {
          heldKeysRef.current.add(lower);
          if (anchor !== undefined && lower === anchor) {
            setHeldKeys(new Set(heldKeysRef.current));
          }
        }
        if (event.repeat && anchor !== undefined && lower === anchor) {
          event.preventDefault();
          return;
        }
      }
      const dead = event.key === "Dead";
      if (event.key.length !== 1 && !dead) return;
      event.preventDefault();
      const at = clock.now();
      const state = dead
        ? pressDeadKey(current.state, event.code, event.shiftKey, at)
        : pressKey(current.state, event.key, at, {
            layout,
            anchorKey: current.lesson.anchorKey,
            oppositeShift: current.lesson.oppositeShift,
            heldKeys: heldKeysRef.current,
            activeShifts: activeShiftsRef.current,
          });
      if (state === current.state) return;
      setNow(at);
      const wrongKeys =
        state.lastError !== null && state.errors > current.state.errors
          ? [...current.wrongKeys, expectedStep(current.state)]
          : current.wrongKeys;
      const trace = traceLesson(current.trace, current.state, state, at);
      const updated = { ...current, state, wrongKeys, trace };
      update(updated);
      if (isLessonDone(state)) {
        record(updated);
        finish(updated);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") {
        activeShiftsRef.current.delete(event.code);
      }
      if (event.key.length === 1) {
        const lower = event.key.toLowerCase();
        if (heldKeysRef.current.delete(lower)) {
          const anchor = openRef.current?.lesson.anchorKey?.toLowerCase();
          if (anchor !== undefined && lower === anchor) {
            setHeldKeys(new Set(heldKeysRef.current));
          }
        }
      }
    };
    const onBlur = () => {
      clearHeldState();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, store, clock]);

  const chooseLayout = (value: KeyboardLayout) => {
    setProgress(setTypingLearnLayout(store, value));
  };

  if (open !== null) {
    return (
      <div className="screen typing-learn">
        {isDone(open) ? (
          <ResultView
            open={open}
            clock={clock}
            onNextStage={nextStageAction}
            onNext={nextLessonAction}
            onRetry={() => {
              begin(open.unit, open.lesson, open.stage);
            }}
            onBack={() => {
              update(null);
            }}
          />
        ) : (
          <LessonView
            open={open}
            now={now}
            layout={layout}
            heldKeys={heldKeys}
            units={units}
            passed={passed}
            stagesProgress={stagesProgress}
            onSelectStage={(stage) => {
              begin(open.unit, open.lesson, stage);
            }}
            onBack={() => {
              clearHeldState();
              record(open);
              update(null);
            }}
          />
        )}
      </div>
    );
  }

  const sections: LearnTrackSection[] = units.map((unit, index) => {
    const current = unit === nextUnit;
    const locked = nextUnit !== null && index > units.indexOf(nextUnit);
    const doneCount = unit.lessons.filter((lesson) => passed.has(lesson.id)).length;
    const allDone = doneCount === unit.lessons.length;
    const status: LearnSectionStatus = locked
      ? "locked"
      : current
        ? "current"
        : allDone
          ? "done"
          : "available";

    return {
      id: unit.id,
      title: unit.title,
      progress: locked ? undefined : `${doneCount}/${unit.lessons.length} concluídas`,
      status,
      lockedReason: locked ? `libera ao fechar a unidade ${index}` : undefined,
      tasks: locked
        ? []
        : unit.lessons.map((lesson) => {
            const lessonDone = passed.has(lesson.id);
            const unlocked = isLessonUnlocked(units, lesson.id, passed);
            const isNext = next !== null && next.lesson.id === lesson.id;
            const stageCount = stagesProgress[lesson.id]?.length ?? 0;
            const taskStatus: LearnTaskStatus = lessonDone
              ? "done"
              : !unlocked
                ? "locked"
                : isNext
                  ? "current"
                  : "available";

            return {
              id: lesson.id,
              title: lesson.title,
              meta: lessonDone ? "✓" : `${stageCount}/3`,
              ctaLabel: lessonDone
                ? "Refazer"
                : isNext
                  ? "Praticar"
                  : unlocked
                    ? "Abrir"
                    : "Bloqueada",
              status: taskStatus,
              onSelect: () => {
                begin(unit, lesson, defaultStageFor(lesson.id, passed, stagesProgress));
              },
            };
          }),
    };
  });

  return (
    <div className="screen config typing-learn">
      <GroupTabs
        title="Digitação"
        tabs={TYPING_TABS}
        active="typing-learn"
        onSelect={(tab) => {
          onSelectTab?.(tab);
        }}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted lead">
        Currículo progressivo de digitação, da fileira base aos números, acentos e símbolos. Cada
        lição evolui em três estágios graduais.
      </p>
      <div className="typing-learn-bar" data-panel="options">
        <Segmented
          legend="Teclado"
          ariaLabel="Teclado"
          name="typing-learn-layout"
          options={KEYBOARD_LAYOUTS.map((value) => ({ value, label: LAYOUT_LABELS[value] }))}
          value={layout}
          onChange={chooseLayout}
        />
        {next !== null ? (
          <Button
            variant="primary"
            onClick={() => {
              begin(next.unit, next.lesson, next.stage.stage);
            }}
          >
            Continuar
          </Button>
        ) : (
          <span className="muted">Trilha completa</span>
        )}
      </div>
      <LearnTrack key={layout} sections={sections} />
    </div>
  );
}

function LessonView({
  open,
  now,
  layout,
  heldKeys,
  units,
  passed,
  stagesProgress,
  onSelectStage,
  onBack,
}: {
  readonly open: Open;
  readonly now: number;
  readonly layout: KeyboardLayout;
  readonly heldKeys: ReadonlySet<string>;
  readonly units: readonly UnitSpec[];
  readonly passed: ReadonlySet<string>;
  readonly stagesProgress: TypingLearnStages;
  readonly onSelectStage: (stage: LessonStage) => void;
  readonly onBack: () => void;
}): ReactNode {
  const { state, unit, lesson, stage } = open;
  const stageSpec = lesson.stages[stage - 1]!;
  const doneStages = passed.has(lesson.id) ? LESSON_STAGES : (stagesProgress[lesson.id] ?? []);
  const help = showsKeyboardHelp(unit.id);
  const step = stepKey(state);
  const stroke = keyStroke(layout, step)!;
  const compose = compositionHint(state.target[state.cursor]!);
  const hint = lessonHint(state, help);
  const anchor = lesson.anchorKey ?? null;
  const anchorHeld = anchor !== null && heldKeys.has(anchor.toLowerCase());
  const oppositeShift = lesson.oppositeShift ? requiredShiftFor(layout, step) : null;
  const accuracy = lessonAccuracy(state);
  const elapsedS = Math.floor(lessonElapsedMs(state, now) / 1000);
  const timeTone: RoundMetric["tone"] =
    stageSpec.maxSeconds !== null && elapsedS > stageSpec.maxSeconds ? "warning" : "accent";
  const metrics: RoundMetric[] = [
    { label: "estágio", value: `${String(stage)}/3`, testId: "typing-learn-stage" },
    {
      label: "precisão",
      value: `${String(percent(accuracy))}%`,
      testId: "typing-learn-accuracy",
      tone: accuracy < stageSpec.accuracyTarget ? "warning" : undefined,
    },
    ...(stageSpec.maxSeconds === null
      ? []
      : [
          {
            label: "tempo",
            value: `${String(elapsedS)} s`,
            testId: "typing-learn-time",
            tone: timeTone,
          },
        ]),
  ];

  return (
    <Card className="typing-learn-card">
      <div className="typing-learn-lesson-head">
        <h2>{lesson.title}</h2>
        <Button onClick={onBack}>Voltar à trilha</Button>
      </div>
      <div className="typing-learn-stages" role="group" aria-label="Estágios">
        {lesson.stages.map((spec) => {
          const unlocked = isStageUnlocked(units, lesson.id, spec.stage, passed, stagesProgress);
          const stageDone = doneStages.includes(spec.stage);
          const active = spec.stage === stage;
          return (
            <Button
              key={spec.stage}
              variant={active ? "primary" : "default"}
              className={stageDone ? "typing-learn-stage done" : "typing-learn-stage"}
              disabled={!unlocked}
              aria-current={active ? "step" : undefined}
              onClick={() => {
                onSelectStage(spec.stage);
              }}
            >
              {spec.stage}/3 {spec.label}
            </Button>
          );
        })}
      </div>
      <RoundBar metrics={metrics} />
      <p className="typing-learn-target muted" data-testid="typing-learn-target">
        {stageTargetText(stageSpec)}
      </p>
      <div className="typing-learn-text" data-testid="typing-learn-text">
        {[...state.target].map((ch, i) => (
          <span
            key={i}
            className={i < state.cursor ? "done" : undefined}
            data-cursor={i === state.cursor ? "true" : undefined}
          >
            {ch}
          </span>
        ))}
      </div>
      {compose === null ? null : (
        <p className="typing-learn-compose muted" data-testid="typing-learn-compose">
          {compose}
        </p>
      )}
      <p className="typing-learn-hint muted" data-testid="typing-learn-hint">
        {hint}
      </p>
      {help ? (
        <>
          <p className="typing-learn-finger" data-testid="typing-learn-finger">
            {fingerLabel(stroke.finger)}
            {oppositeShift !== null
              ? ` + ${shiftLabel(oppositeShift)}`
              : stroke.shift
                ? " + Shift"
                : ""}
          </p>
          <VirtualKeyboard
            layout={layout}
            next={step}
            wrong={state.lastError}
            anchor={anchor}
            anchorHeld={anchorHeld}
          />
        </>
      ) : null}
    </Card>
  );
}

function ResultView({
  open,
  clock,
  onNextStage,
  onNext,
  onRetry,
  onBack,
}: {
  readonly open: Open;
  readonly clock: Clock;
  readonly onNextStage: (() => void) | null;
  readonly onNext: (() => void) | null;
  readonly onRetry: () => void;
  readonly onBack: () => void;
}): ReactNode {
  const { state, lesson, stage } = open;
  const stageSpec = lesson.stages[stage - 1]!;
  const at = clock.now();
  const accuracy = lessonAccuracy(state);
  const wpm = lessonWpm(state, at);
  const elapsedMs = lessonElapsedMs(state, at);
  const outcome = evaluateStage(stageSpec, { accuracy, wpm, elapsedMs });
  const ok = outcome.passed;
  const wrong = [...new Set(open.wrongKeys)];
  const missing: string[] = [];
  if (!outcome.accuracyOk) missing.push("precisão");
  if (!outcome.paceOk) missing.push("ritmo/tempo");

  return (
    <section
      aria-label="Resultado"
      className="card result typing-learn-result"
      data-testid="result"
    >
      <h2 className="typing-learn-result-title" data-status={ok ? "passed" : "failed"}>
        {ok ? "Aprovada" : "Reprovada"}
      </h2>
      <dl className="pairs" data-testid="typing-learn-result-pairs">
        <div>
          <dt>Precisão</dt>
          <dd>
            {percent(accuracy)}% (meta {percent(stageSpec.accuracyTarget)}%)
          </dd>
        </div>
        {stageSpec.wpmTarget === null || stageSpec.maxSeconds === null ? null : (
          <>
            <div>
              <dt>Ritmo</dt>
              <dd>
                {Math.round(wpm)} ppm (≥ {stageSpec.wpmTarget} ppm)
              </dd>
            </div>
            <div>
              <dt>Tempo</dt>
              <dd>
                {Math.ceil(elapsedMs / 1000)} s (até {stageSpec.maxSeconds} s)
              </dd>
            </div>
          </>
        )}
      </dl>
      {ok ? null : (
        <p className="typing-learn-failure" data-testid="typing-learn-failure-reason">
          Critério não atingido: {missing.join(" e ")}.
        </p>
      )}
      {wrong.length > 0 ? (
        <p className="typing-learn-wrong">Teclas erradas: {wrong.map(keyCaption).join(" ")}</p>
      ) : null}
      <div className="actions typing-learn-actions">
        {ok && onNextStage !== null ? (
          <Button variant="primary" onClick={onNextStage}>
            Próximo estágio
          </Button>
        ) : null}
        {ok && onNext !== null ? (
          <Button variant="primary" onClick={onNext}>
            Próxima lição
          </Button>
        ) : null}
        {ok ? (
          <Button onClick={onRetry}>Refazer</Button>
        ) : (
          <Button variant="primary" onClick={onRetry}>
            Tentar de novo
          </Button>
        )}
        <Button onClick={onBack}>Voltar à trilha</Button>
      </div>
    </section>
  );
}
