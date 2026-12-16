import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { nextFadingStep, nextUncompleted, type ExerciseStep } from "../../learn/curriculum";
import {
  evaluateRegexItem,
  judgeRegexSubmission,
  type CasarEval,
  type ExtrairEval,
  type LerEval,
  type TrocarEval,
} from "../../regex/check";
import { applyReplace, compile, REGEX_DIALECT_LABELS } from "../../regex/compile";
import {
  REGEX_LESSONS,
  REGEX_UNITS,
  regexLessonById,
  type RegexLesson,
} from "../../regex/curriculum";
import type { KeyValueStore } from "../../storage/history";
import { completeRegexLesson, loadRegexCompleted } from "../../storage/regex-learn";
import { Button } from "../common/Button";
import { GroupTabs } from "../common/GroupTabs";
import { LessonFrame } from "../learn/LessonFrame";
import { LessonResult, useLessonEscape } from "../learn/LessonResult";
import { LessonSteps } from "../learn/LessonSteps";
import { RoundBar } from "../shell/RoundBar";
import { useExampleStepper } from "../learn/useExampleStepper";
import { REGEX_TABS, type RegexDrill } from "../RegexScreen";
import { CurriculumTrack, useOpenNextLessonOnEnter } from "../learn/CurriculumTrack";
import { CasarLines, ExtrairLines, HighlightedText, LerLines, TrocarLines } from "./MatchLines";
import { canonicalDisplay, type RegexPracticeFocus } from "./PracticeDrill";
import { useFrameValue } from "./useFrameValue";

/** One regex example step every 1400 ms in the animated example. */
const STEP_MS = 1400;

type Props = {
  readonly store: KeyValueStore;
  readonly onBack: () => void;
  readonly onPractice?: (focus?: RegexPracticeFocus) => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: RegexDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** Regex Aprender curriculum screen (T45 AC-6, T90 AC-4, AC-5): 9 ordered units with animated highlight and adaptive fading. */
export function LearnDrill({
  store,
  onBack,
  onPractice,
  initialLesson = null,
  onSelectTab,
  autoFocusTab,
}: Props): ReactNode {
  void onBack;
  const [open, setOpen] = useState<string | null>(() =>
    initialLesson !== null && regexLessonById(initialLesson) !== undefined ? initialLesson : null,
  );
  const [completed, setCompleted] = useState(() => loadRegexCompleted(store));
  const completedSet = useMemo(() => new Set(completed), [completed]);

  useOpenNextLessonOnEnter(
    open !== null,
    () => nextUncompleted(REGEX_LESSONS, completedSet)?.id ?? null,
    setOpen,
  );

  const finish = (lesson: RegexLesson) => {
    setCompleted(completeRegexLesson(store, lesson.id));
  };

  const practice = (lesson: RegexLesson) => {
    onPractice?.({
      title: lesson.title,
      dialect: lesson.practiceDialect,
      kinds: lesson.practiceKinds,
    });
  };

  const activeLesson = open !== null ? regexLessonById(open) : undefined;

  if (activeLesson !== undefined) {
    // The next lesson is the first one not done, other than this one (ADR-T141-1).
    const nextLesson = nextUncompleted(REGEX_LESSONS, new Set([...completedSet, activeLesson.id]));
    return (
      <div className="screen regex">
        <LessonView
          key={activeLesson.id}
          lesson={activeLesson}
          done={completedSet.has(activeLesson.id)}
          onFinish={() => {
            finish(activeLesson);
          }}
          onPractice={() => {
            practice(activeLesson);
          }}
          onNext={
            nextLesson === null
              ? null
              : () => {
                  setOpen(nextLesson.id);
                }
          }
          onList={() => {
            setOpen(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="screen config regex">
      <GroupTabs
        title="Regex"
        tabs={REGEX_TABS}
        active="learn"
        onSelect={onSelectTab}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted lead">
        Currículo de expressões regulares em ordem. Cada lição traz explicação, destaque animado e
        exercícios com retirada gradual da ajuda.
      </p>

      <CurriculumTrack units={REGEX_UNITS} completedSet={completedSet} onSelectLesson={setOpen} />
    </div>
  );
}

function LessonView({
  lesson,
  done,
  onFinish,
  onPractice,
  onNext,
  onList,
}: {
  readonly lesson: RegexLesson;
  readonly done: boolean;
  readonly onFinish: () => void;
  readonly onPractice: () => void;
  readonly onNext: (() => void) | null;
  readonly onList: () => void;
}): ReactNode {
  useLessonEscape(onList);
  return (
    <LessonFrame
      title={lesson.title}
      tag={<span className="regex-mode-badge muted">{REGEX_DIALECT_LABELS[lesson.dialect]}</span>}
      onBack={onList}
    >
      <LessonSteps
        done={done}
        entender={
          <>
            <p data-testid="learn-explanation">{lesson.explanation}</p>
            <ul className="vim-lesson-commands" data-testid="learn-tokens">
              {lesson.tokens.map((t) => (
                <li key={t.syntax}>
                  <code>{t.syntax}</code>
                  <span className="muted">{` — ${t.desc}`}</span>
                </li>
              ))}
            </ul>
          </>
        }
        ver={<RegexExampleView lesson={lesson} />}
        praticar={
          <RegexExerciseView
            lesson={lesson}
            done={done}
            onFinish={onFinish}
            onPractice={onPractice}
            onNext={onNext}
            onBack={onList}
          />
        }
      />
    </LessonFrame>
  );
}

/** Animated highlight example stepping through progressive regexes. */
function RegexExampleView({ lesson }: { readonly lesson: RegexLesson }): ReactNode {
  const { example } = lesson;
  const last = example.steps.length - 1;
  const { index, running, next, prev, toggle, restart } = useExampleStepper(last, STEP_MS);

  const step = example.steps[index]!;
  const compiled = useMemo(
    () => compile(step.pattern, example.dialect, example.mode),
    [example.dialect, example.mode, step.pattern],
  );
  const matcher = compiled.ok ? compiled.matcher : /* v8 ignore next */ null;

  return (
    <div className="vim-example">
      <h3>Exemplo</h3>
      <div className="regex-example-box">
        <div className="regex-example-head">
          <code data-testid="regex-example-pattern">
            {step.replacement !== undefined
              ? `${step.pattern}  →  ${step.replacement}`
              : step.pattern}
          </code>
          <span className="muted">
            {`passo ${String(index + 1)}/${String(example.steps.length)}`}
          </span>
        </div>
        <ul className="regex-list" data-testid="regex-example-lines">
          {example.lines.map((line, i) => {
            const spans = matcher !== null ? matcher.findAll(line) : /* v8 ignore next */ [];
            const replaced =
              matcher !== null && step.replacement !== undefined
                ? applyReplace(matcher, line, step.replacement)
                : null;
            return (
              <li key={i} className="regex-row regex-row-wrap">
                <span
                  className={spans.length > 0 ? "regex-mark regex-mark-ok" : "regex-mark muted"}
                >
                  {spans.length > 0 ? "✓" : "·"}
                </span>
                <code className="regex-line-code">
                  <HighlightedText text={line} spans={spans} />
                </code>
                {replaced !== null && replaced.ok && (
                  <span className="muted">
                    → <code>{replaced.output}</code>
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <p className="muted gdb-example-note" data-testid="regex-example-note">
        {step.note}
      </p>
      <p data-testid="learn-example-step">{`Passo ${String(index)} de ${String(last)}`}</p>
      <div className="actions">
        <Button onClick={prev}>Passo anterior</Button>
        <Button onClick={next}>Próximo passo</Button>
        <Button onClick={toggle}>{running ? "Pausar" : "Tocar"}</Button>
        <Button onClick={restart}>Recomeçar</Button>
      </div>
    </div>
  );
}

/** Three exercises with adaptive fading (ADR-T20-1, ADR-T25-1, ADR-T45-1). */
function RegexExerciseView({
  lesson,
  done,
  onFinish,
  onPractice,
  onNext,
  onBack,
}: {
  readonly lesson: RegexLesson;
  readonly done: boolean;
  readonly onFinish: () => void;
  readonly onPractice: () => void;
  readonly onNext: (() => void) | null;
  readonly onBack: () => void;
}): ReactNode {
  const [step, setStep] = useState<ExerciseStep>(0);
  const [wrongCount, setWrongCount] = useState(0);
  // Wrong attempts and exercises done in the whole lesson, for the bar and the card (T141).
  const [tally, setTally] = useState({ errors: 0, exercises: 0 });
  const [pattern, setPattern] = useState("");
  const [replacement, setReplacement] = useState("");
  const [selected, setSelected] = useState<boolean[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const exercise = lesson.exercises[step];

  useEffect(() => {
    if (!finished && exercise.kind !== "ler") inputRef.current?.focus();
  }, [step, finished, exercise.kind]);

  const resetStep = (nextStep: ExerciseStep) => {
    setStep(nextStep);
    setWrongCount(0);
    setPattern("");
    setReplacement("");
    setSelected([]);
    setFeedback(null);
    setFinished(false);
  };

  const liveInput = useFrameValue({ pattern, replacement });
  const idle = liveInput.pattern.length === 0;

  const liveEval = useMemo(() => {
    if (exercise.kind !== "ler" && idle) return null;
    return evaluateRegexItem(exercise, {
      pattern: liveInput.pattern,
      replacement: liveInput.replacement,
      selected,
    });
  }, [exercise, idle, liveInput.pattern, liveInput.replacement, selected]);

  const liveError = liveEval !== null && !liveEval.ok ? liveEval.error : null;

  const submit = () => {
    if (exercise.kind !== "ler" && pattern.length === 0) return;
    const verdict = judgeRegexSubmission(exercise, { pattern, replacement, selected });
    if (!verdict.passed) {
      setWrongCount((c) => c + 1);
      setTally((t) => ({ ...t, errors: t.errors + 1 }));
      setFeedback(verdict.feedback);
      return;
    }
    const next = nextFadingStep(step, wrongCount === 0);
    setTally((t) => ({ ...t, exercises: t.exercises + 1 }));
    if (next === "done") {
      setPattern("");
      setReplacement("");
      setFeedback(null);
      setFinished(true);
      onFinish();
    } else {
      resetStep(next);
    }
  };

  const onEnter = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      submit();
    }
  };

  if (finished) {
    return (
      <LessonResult
        exercises={tally.exercises}
        errors={tally.errors}
        onNext={onNext}
        onRetry={() => {
          setTally({ errors: 0, exercises: 0 });
          resetStep(0);
        }}
        onPractice={onPractice}
        onBack={onBack}
      />
    );
  }

  return (
    <div className="vim-exercise">
      <RoundBar
        metrics={[
          { label: "exercício", value: `${String(step + 1)}/3` },
          { label: "erros", value: tally.errors },
        ]}
      />
      <h3 data-testid="learn-step">{`Exercício ${String(step + 1)} de 3`}</h3>
      <p className="gdb-prompt" data-testid="learn-exercise-prompt">
        {exercise.prompt}
      </p>

      {step === 0 && (
        <p className="vim-reference" data-testid="learn-reference">
          Padrão: <code>{canonicalDisplay(exercise)}</code>
        </p>
      )}
      {step === 1 && (
        <p className="vim-reference" data-testid="learn-exercise-tokens">
          Recursos:{" "}
          {lesson.tokens.map((t, i) => (
            <Fragment key={t.syntax}>
              {i > 0 ? " · " : null}
              <code>{t.syntax}</code>
            </Fragment>
          ))}
        </p>
      )}

      {!finished && (
        <form
          className="regex-form"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {exercise.kind !== "ler" && (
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
                  value={pattern}
                  autoComplete="off"
                  autoCapitalize="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="send"
                  onChange={(e) => {
                    setPattern(e.target.value);
                    setFeedback(null);
                  }}
                  onKeyDown={onEnter}
                />
              </div>

              {exercise.kind === "trocar" && (
                <div className="gdb-input-row">
                  <span className="gdb-prompt-prefix" aria-hidden="true">
                    →
                  </span>
                  <input
                    type="text"
                    className="gdb-input"
                    aria-label="Substituição"
                    value={replacement}
                    autoComplete="off"
                    autoCapitalize="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="send"
                    onChange={(e) => {
                      setReplacement(e.target.value);
                      setFeedback(null);
                    }}
                    onKeyDown={onEnter}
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

          {exercise.kind === "casar" && (
            <CasarLines item={exercise} evaluation={liveEval as CasarEval | null} idle={idle} />
          )}
          {exercise.kind === "extrair" && (
            <ExtrairLines item={exercise} evaluation={liveEval as ExtrairEval | null} idle={idle} />
          )}
          {exercise.kind === "trocar" && (
            <TrocarLines item={exercise} evaluation={liveEval as TrocarEval | null} idle={idle} />
          )}
          {exercise.kind === "ler" && (
            <LerLines
              item={exercise}
              selected={selected}
              revealed={false}
              evaluation={liveEval as LerEval}
              onToggle={(idx) => {
                setFeedback(null);
                setSelected((prev) =>
                  exercise.lines.map((_, i) => (i === idx ? prev[i] !== true : prev[i] === true)),
                );
              }}
            />
          )}

          <div className="actions">
            <Button type="submit" variant="primary" className="gdb-send">
              {exercise.kind === "ler" ? "Conferir" : "Enviar"}
            </Button>
          </div>
        </form>
      )}

      {feedback !== null && (
        <p className="gdb-feedback gdb-feedback-wrong" data-testid="learn-feedback">
          {feedback}
        </p>
      )}

      {done && (
        <p className="vim-better" data-testid="learn-was-done">
          Esta lição já foi concluída.
        </p>
      )}

      <div className="actions">
        <Button
          onClick={() => {
            resetStep(step);
            inputRef.current?.focus();
          }}
        >
          Recomeçar exercício
        </Button>
        {done && <Button onClick={onPractice}>Treinar</Button>}
      </div>
    </div>
  );
}
