import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Clock } from "../core/clock";
import { learnEvents, traceLesson, type KeyTrace } from "../stats/keytrace";
import { recordEvents } from "../storage/events";
import type { KeyValueStore } from "../storage/history";
import {
  loadTypingLearn,
  passTypingLesson,
  setTypingLearnLayout,
  type TypingLearnProgress,
} from "../storage/typing-learn";
import {
  curriculum,
  isLessonUnlocked,
  lessonPassed,
  nextLesson,
  type LessonSpec,
  type UnitSpec,
} from "../typing/learn/curriculum";
import { compositionHint } from "../typing/learn/accents";
import {
  expectedStep,
  isLessonDone,
  lessonAccuracy,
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
  const next = nextLesson(units, passed);
  const nextUnit = next === null ? null : units.find((u) => u.lessons.includes(next))!;

  const running = open !== null && !isLessonDone(open.state);
  useRunning(onRunning, running);

  const update = (value: Open | null) => {
    openRef.current = value;
    setOpen(value);
  };

  const begin = (unit: UnitSpec, lesson: LessonSpec) => {
    const seed = newSeed();
    update({
      unit,
      lesson,
      state: startLesson(generateLesson(layout, lesson, seed)),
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
    const result = {
      accuracy: lessonAccuracy(current.state),
      wpm: lessonWpm(current.state, clock.now()),
    };
    if (lessonPassed(current.lesson, result)) {
      setProgress(passTypingLesson(store, layout, current.lesson.id));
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
            hasNext={next !== null && nextUnit !== null}
            onNext={() => {
              if (next !== null && nextUnit !== null) begin(nextUnit, next);
            }}
            onRetry={() => {
              begin(open.unit, open.lesson);
            }}
            onBack={() => {
              update(null);
            }}
          />
        ) : (
          <LessonView open={open} layout={layout} />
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
          {next !== null && nextUnit !== null ? (
            <button
              type="button"
              className="primary"
              onClick={() => {
                begin(nextUnit, next);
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
              onOpen={(lesson) => {
                begin(unit, lesson);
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
  onOpen,
}: {
  readonly unit: UnitSpec;
  readonly number: number;
  readonly current: boolean;
  readonly locked: boolean;
  readonly units: readonly UnitSpec[];
  readonly passed: ReadonlySet<string>;
  readonly onOpen: (lesson: LessonSpec) => void;
}): ReactNode {
  const [expanded, setExpanded] = useState(current);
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
      <details
        open={expanded}
        onToggle={(event) => {
          setExpanded(event.currentTarget.open);
        }}
      >
        <summary className="unit-summary">
          <strong>{unit.title}</strong>{" "}
          <span className="muted">
            {done}/{unit.lessons.length} concluídas
          </span>
        </summary>
        <div className="unit-lessons">
          {unit.lessons.map((lesson) => (
            <button
              key={lesson.id}
              type="button"
              className={passed.has(lesson.id) ? "chip done" : "chip"}
              disabled={!isLessonUnlocked(units, lesson.id, passed)}
              onClick={() => {
                onOpen(lesson);
              }}
            >
              {lesson.title}
            </button>
          ))}
        </div>
      </details>
    </li>
  );
}

function LessonView({
  open,
  layout,
}: {
  readonly open: Open;
  readonly layout: KeyboardLayout;
}): ReactNode {
  const { state, unit } = open;
  const help = showsKeyboardHelp(unit.id);
  const expected = expectedStep(state);
  const step = stepKey(state);
  const stroke = keyStroke(layout, step)!;
  const compose = compositionHint(state.target[state.cursor]!);
  const hint =
    state.lastError === null ? null : help ? `Esperado: ${keyCaption(expected)}` : "Tecla errada";
  return (
    <Card title={open.lesson.title} className="typing-learn-card">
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
  hasNext,
  onNext,
  onRetry,
  onBack,
}: {
  readonly open: Open;
  readonly clock: Clock;
  readonly hasNext: boolean;
  readonly onNext: () => void;
  readonly onRetry: () => void;
  readonly onBack: () => void;
}): ReactNode {
  const { state, lesson } = open;
  const accuracy = lessonAccuracy(state);
  const ok = lessonPassed(lesson, { accuracy, wpm: lessonWpm(state, clock.now()) });
  const wrong = [...new Set(open.wrongKeys)];
  return (
    <section aria-label="Resultado" className="typing-learn-result">
      <h2>{ok ? "Aprovada" : "Reprovada"}</h2>
      <p>
        Precisão {percent(accuracy)}% (meta {percent(lesson.accuracyTarget)}%)
        {lesson.wpmTarget === null
          ? ""
          : `, ${Math.round(lessonWpm(state, clock.now()))} ppm (meta ${lesson.wpmTarget})`}
      </p>
      {wrong.length > 0 ? <p>Teclas erradas: {wrong.map(keyCaption).join(" ")}</p> : null}
      <div className="typing-learn-actions">
        {ok && hasNext ? (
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
