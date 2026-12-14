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
import { compositionHint } from "../typing/learn/accents";
import {
  expectedStep,
  isLessonDone,
  lessonAccuracy,
  lessonElapsedMs,
  lessonWpm,
  pressDeadKey,
  pressKey,
  startLesson,
  stepKey,
  type LessonState,
} from "../typing/learn/lesson-engine";
import { generateLesson } from "../typing/learn/lesson-text";
import { keyStroke, LAYOUTS, KEYBOARD_LAYOUTS, type KeyboardLayout } from "../typing/learn/layouts";
import { Card } from "./common/Card";
import { GroupTabs } from "./common/GroupTabs";
import { fingerLabel, keyCaption, showsKeyboardHelp } from "./learn/typing-help";
import { VirtualKeyboard } from "./learn/VirtualKeyboard";
import { useRunning } from "./shell/panel";
import { TYPING_TABS, type TypingTabId } from "./TypingScreen";
import "./TypingLearnScreen.css";

/**
 * The typing path screen (T117): a "Trilha" region listing the units
 * (`listitem` with `aria-label` = unit title), a "Teclado" radiogroup,
 * "Continuar", the lesson (keys read from `window` keydown) and the
 * "Resultado" region. See the task note for every AC.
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
  const openRef = useRef<Open | null>(null);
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

  const begin = (unit: UnitSpec, lesson: LessonSpec, stage: LessonStage) => {
    const seed = newSeed();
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
    const now = clock.now();
    const stageSpec = current.lesson.stages[current.stage - 1]!;
    const result = {
      accuracy: lessonAccuracy(current.state),
      wpm: lessonWpm(current.state, now),
      elapsedMs: lessonElapsedMs(current.state, now),
    };
    if (stagePassed(stageSpec, result)) {
      setProgress(passTypingStage(store, layout, current.lesson.id, current.stage));
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const current = openRef.current;
      if (current === null) return;
      if (event.key === "Escape") {
        event.preventDefault();
        if (!isDone(current)) record(current);
        update(null);
        return;
      }
      if (event.ctrlKey || event.metaKey || event.altKey || isDone(current)) return;
      const dead = event.key === "Dead";
      if (event.key.length !== 1 && !dead) return;
      event.preventDefault();
      const state = dead
        ? pressDeadKey(current.state, event.code, event.shiftKey, clock.now())
        : pressKey(current.state, event.key, clock.now());
      const wrongKeys =
        state.lastError !== null && state.errors > current.state.errors
          ? [...current.wrongKeys, expectedStep(current.state)]
          : current.wrongKeys;
      const trace = traceLesson(current.trace, current.state, state, clock.now());
      const updated = { ...current, state, wrongKeys, trace };
      update(updated);
      if (isLessonDone(state)) {
        record(updated);
        finish(updated);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, store, clock]);

  const chooseLayout = (value: KeyboardLayout) => {
    setProgress(setTypingLearnLayout(store, value));
  };

  const tabs = (
    <GroupTabs
      title="Digitação"
      tabs={TYPING_TABS}
      active="typing-learn"
      onSelect={(tab) => {
        onSelectTab?.(tab);
      }}
      autoFocusActive={autoFocusTab}
    />
  );

  if (open !== null) {
    return (
      <div className="screen typing-learn">
        {tabs}
        {isDone(open) ? (
          <ResultView
            open={open}
            clock={clock}
            onNextStage={
              open.stage < 3
                ? () => {
                    begin(open.unit, open.lesson, (open.stage + 1) as LessonStage);
                  }
                : null
            }
            onNext={
              open.stage === 3 && next !== null
                ? () => {
                    begin(next.unit, next.lesson, next.stage.stage);
                  }
                : null
            }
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
            layout={layout}
            units={units}
            passed={passed}
            stagesProgress={stagesProgress}
            onSelectStage={(stage) => {
              begin(open.unit, open.lesson, stage);
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="screen typing-learn">
      {tabs}
      <Card title="Trilha" className="typing-learn-card">
        <div className="typing-learn-bar" data-panel="options">
          <div className="seg" role="radiogroup" aria-label="Teclado">
            {KEYBOARD_LAYOUTS.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="typing-learn-layout"
                  value={value}
                  checked={value === layout}
                  onChange={() => {
                    chooseLayout(value);
                  }}
                />
                {LAYOUT_LABELS[value]}
              </label>
            ))}
          </div>
          {next !== null ? (
            <button
              type="button"
              className="primary"
              onClick={() => {
                begin(next.unit, next.lesson, next.stage.stage);
              }}
            >
              Continuar
            </button>
          ) : (
            <span className="muted">Trilha completa</span>
          )}
        </div>
        <ol className="typing-learn-units">
          {units.map((unit, index) => (
            <UnitRow
              key={`${layout}:${unit.id}:${String(unit === nextUnit)}`}
              unit={unit}
              number={index + 1}
              current={unit === nextUnit}
              locked={nextUnit !== null && index > units.indexOf(nextUnit)}
              units={units}
              passed={passed}
              stagesProgress={stagesProgress}
              onOpen={(lesson) => {
                begin(unit, lesson, defaultStageFor(lesson.id, passed, stagesProgress));
              }}
            />
          ))}
        </ol>
      </Card>
    </div>
  );
}

function isDone(current: Open): boolean {
  return isLessonDone(current.state);
}

function UnitRow({
  unit,
  number,
  current,
  locked,
  units,
  passed,
  stagesProgress,
  onOpen,
}: {
  readonly unit: UnitSpec;
  readonly number: number;
  readonly current: boolean;
  readonly locked: boolean;
  readonly units: readonly UnitSpec[];
  readonly passed: ReadonlySet<string>;
  readonly stagesProgress: TypingLearnStages;
  readonly onOpen: (lesson: LessonSpec) => void;
}): ReactNode {
  if (locked) {
    return (
      <li aria-label={unit.title} className="unit locked">
        <strong>{unit.title}</strong>
        <span className="muted"> libera ao fechar a unidade {number - 1}</span>
      </li>
    );
  }
  const done = unit.lessons.filter((lesson) => passed.has(lesson.id)).length;
  return (
    <li aria-label={unit.title} className="unit">
      <details open={current}>
        <summary className="unit-summary">
          <strong>{unit.title}</strong>{" "}
          <span className="muted">
            {done}/{unit.lessons.length} concluídas
          </span>
        </summary>
        <div className="unit-lessons">
          {unit.lessons.map((lesson) => {
            const lessonDone = passed.has(lesson.id);
            const stageCount = lessonDone ? 3 : (stagesProgress[lesson.id]?.length ?? 0);
            return (
              <button
                key={lesson.id}
                type="button"
                className={lessonDone ? "chip done" : "chip"}
                disabled={!isLessonUnlocked(units, lesson.id, passed)}
                onClick={() => {
                  onOpen(lesson);
                }}
              >
                {lesson.title} <span className="chip-stages">{stageCount}/3</span>
              </button>
            );
          })}
        </div>
      </details>
    </li>
  );
}

function LessonView({
  open,
  layout,
  units,
  passed,
  stagesProgress,
  onSelectStage,
}: {
  readonly open: Open;
  readonly layout: KeyboardLayout;
  readonly units: readonly UnitSpec[];
  readonly passed: ReadonlySet<string>;
  readonly stagesProgress: TypingLearnStages;
  readonly onSelectStage: (stage: LessonStage) => void;
}): ReactNode {
  const { state, unit, lesson, stage } = open;
  const stageSpec = lesson.stages[stage - 1]!;
  const doneStages = passed.has(lesson.id) ? LESSON_STAGES : (stagesProgress[lesson.id] ?? []);
  const help = showsKeyboardHelp(unit.id);
  const expected = expectedStep(state);
  const step = stepKey(state);
  const stroke = keyStroke(layout, step)!;
  const compose = compositionHint(state.target[state.cursor]!);
  const hint =
    state.lastError === null ? null : help ? `Esperado: ${keyCaption(expected)}` : "Tecla errada";
  return (
    <Card title={lesson.title} className="typing-learn-card">
      <div className="typing-learn-stages" role="group" aria-label="Estágios">
        {lesson.stages.map((spec) => {
          const unlocked = isStageUnlocked(units, lesson.id, spec.stage, passed, stagesProgress);
          const stageDone = doneStages.includes(spec.stage);
          return (
            <button
              key={spec.stage}
              type="button"
              className={stageDone ? "chip done" : "chip"}
              disabled={!unlocked}
              aria-current={spec.stage === stage ? "step" : undefined}
              onClick={() => {
                onSelectStage(spec.stage);
              }}
            >
              {spec.stage}/3 {spec.label}
            </button>
          );
        })}
      </div>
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
      <p className="typing-learn-stats">Precisão {percent(lessonAccuracy(state))}%</p>
      <p className="typing-learn-hint muted" data-testid="typing-learn-hint">
        {hint}
      </p>
      {help ? (
        <>
          <p data-testid="typing-learn-finger">
            {fingerLabel(stroke.finger)}
            {stroke.shift ? " + Shift" : ""}
          </p>
          <VirtualKeyboard layout={layout} next={step} wrong={state.lastError} />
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
  const now = clock.now();
  const accuracy = lessonAccuracy(state);
  const wpm = lessonWpm(state, now);
  const elapsedMs = lessonElapsedMs(state, now);
  const outcome = evaluateStage(stageSpec, { accuracy, wpm, elapsedMs });
  const ok = outcome.passed;
  const wrong = [...new Set(open.wrongKeys)];
  const missing: string[] = [];
  if (!outcome.accuracyOk) missing.push("precisão");
  if (!outcome.paceOk) missing.push("ritmo/tempo");
  return (
    <section aria-label="Resultado" className="typing-learn-result">
      <h2>{ok ? "Aprovada" : "Reprovada"}</h2>
      <p>
        Precisão {percent(accuracy)}% (meta {percent(stageSpec.accuracyTarget)}%)
        {stageSpec.wpmTarget === null || stageSpec.maxSeconds === null
          ? ""
          : `, ${Math.round(wpm)} ppm · ${Math.ceil(elapsedMs / 1000)} s (meta: até ${stageSpec.maxSeconds} s · ≥ ${stageSpec.wpmTarget} ppm)`}
      </p>
      {ok ? null : (
        <p className="typing-learn-failure" data-testid="typing-learn-failure-reason">
          Critério não atingido: {missing.join(" e ")}.
        </p>
      )}
      {wrong.length > 0 ? <p>Teclas erradas: {wrong.map(keyCaption).join(" ")}</p> : null}
      <div className="typing-learn-actions">
        {ok && onNextStage !== null ? (
          <button type="button" className="primary" onClick={onNextStage}>
            Próximo estágio
          </button>
        ) : null}
        {ok && onNext !== null ? (
          <button type="button" className="primary" onClick={onNext}>
            Próxima lição
          </button>
        ) : null}
        {ok ? null : (
          <button type="button" className="primary" onClick={onRetry}>
            Tentar de novo
          </button>
        )}
        <button type="button" onClick={onBack}>
          Voltar à trilha
        </button>
      </div>
    </section>
  );
}
