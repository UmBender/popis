import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { nextFadingStep, nextUncompleted, type ExerciseStep } from "../../learn/curriculum";
import { SHELL_TRANSCRIPTS, type ShellTranscriptFrame } from "../../shell/cases/transcripts";
import { checkShellCommand } from "../../shell/check";
import {
  SHELL_LESSONS,
  SHELL_UNITS,
  shellCommandDescription,
  shellLessonById,
  type ShellLesson,
} from "../../shell/curriculum";
import type { KeyValueStore } from "../../storage/history";
import { completeShellLesson, loadShellCompleted } from "../../storage/shell-learn";
import { Button } from "../common/Button";
import { GroupTabs } from "../common/GroupTabs";
import { LessonFrame } from "../learn/LessonFrame";
import { LessonResult, useLessonEscape } from "../learn/LessonResult";
import { LessonSteps } from "../learn/LessonSteps";
import { RoundBar } from "../shell/RoundBar";
import { useExampleStepper } from "../learn/useExampleStepper";
import { CurriculumTrack, useOpenNextLessonOnEnter } from "../learn/CurriculumTrack";
import { SHELL_TABS, type ShellDrill } from "../ShellScreen";
import type { ShellPracticeFocus } from "./CommandDrill";
import { TerminalView } from "./TerminalView";

/** One bash step every 1200 ms in the animated example terminal. */
const STEP_MS = 1200;

type Props = {
  readonly store: KeyValueStore;
  readonly onBack: () => void;
  readonly onPractice?: (focus?: ShellPracticeFocus) => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: ShellDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** Shell Aprender curriculum screen (T39 AC-6, ADR-T39-1, T90 AC-4, AC-5): 9 ordered units with oracle transcripts and adaptive fading. */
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
    initialLesson !== null && shellLessonById(initialLesson) !== undefined ? initialLesson : null,
  );
  const [completed, setCompleted] = useState(() => loadShellCompleted(store));
  const completedSet = useMemo(() => new Set(completed), [completed]);

  useOpenNextLessonOnEnter(
    open !== null,
    () => nextUncompleted(SHELL_LESSONS, completedSet)?.id ?? null,
    setOpen,
  );

  const finish = (lesson: ShellLesson) => {
    setCompleted(completeShellLesson(store, lesson.id));
  };

  const practice = (lesson: ShellLesson) => {
    onPractice?.({ title: lesson.title, kinds: lesson.practiceKinds });
  };

  const activeLesson = open !== null ? shellLessonById(open) : undefined;

  if (activeLesson !== undefined) {
    // The next lesson is the first one not done, other than this one (ADR-T141-1).
    const nextLesson = nextUncompleted(SHELL_LESSONS, new Set([...completedSet, activeLesson.id]));
    return (
      <div className="screen shell-drill">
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
    <div className="screen config shell-drill">
      <GroupTabs
        title="Shell"
        tabs={SHELL_TABS}
        active="learn"
        onSelect={onSelectTab}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted lead">
        Currículo de bash para a prova em ordem. Cada lição traz explicação, terminal gravado no
        bash real e exercícios com retirada gradual da ajuda.
      </p>

      <CurriculumTrack units={SHELL_UNITS} completedSet={completedSet} onSelectLesson={setOpen} />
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
  readonly lesson: ShellLesson;
  readonly done: boolean;
  readonly onFinish: () => void;
  readonly onPractice: () => void;
  readonly onNext: (() => void) | null;
  readonly onList: () => void;
}): ReactNode {
  useLessonEscape(onList);
  return (
    <LessonFrame title={lesson.title} onBack={onList}>
      <LessonSteps
        done={done}
        entender={
          <>
            <p data-testid="learn-explanation">{lesson.explanation}</p>
            {lesson.note !== undefined && <p className="muted">{lesson.note}</p>}
            <ul className="vim-lesson-commands" data-testid="learn-commands">
              {lesson.commands.map((command) => {
                const baseKey = command.split(" ")[0] ?? command;
                const desc = shellCommandDescription(baseKey);
                return (
                  <li key={command}>
                    <code>{command}</code>
                    {desc !== undefined && <span className="muted">{` — ${desc}`}</span>}
                  </li>
                );
              })}
            </ul>
          </>
        }
        ver={<ShellExample lesson={lesson} />}
        praticar={
          <ShellExercise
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

/** Animated real-bash session transcript verified by `npm run shell:oracle` (AC-6). */
function ShellExample({ lesson }: { readonly lesson: ShellLesson }): ReactNode {
  const frames: readonly ShellTranscriptFrame[] = (
    SHELL_TRANSCRIPTS[lesson.id] as { readonly frames: readonly ShellTranscriptFrame[] }
  ).frames;

  const last = frames.length - 1;
  const { index, running, next, prev, toggle, restart } = useExampleStepper(last, STEP_MS);

  const frame = frames[index] as ShellTranscriptFrame;
  const stepNote = index > 0 ? lesson.example.steps[index - 1]?.note : undefined;

  const terminalLines = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i <= index; i++) {
      const f = frames[i] as ShellTranscriptFrame;
      if (f.cmd !== null) out.push(`$ ${f.cmd}`);
      for (const line of f.output) out.push(line);
    }
    return out.slice(-12);
  }, [frames, index]);

  return (
    <div className="vim-example">
      <h3>Exemplo</h3>
      {lesson.example.scripts?.map((script) => (
        <figure
          key={script.file}
          className="shell-script"
          data-testid="shell-script"
          data-file={script.file}
        >
          <figcaption className="shell-script-file">{script.file}</figcaption>
          <ol className="shell-script-lines">
            {script.lines.map((line, i) => (
              <li key={i} className="shell-script-line">
                <code className="shell-script-code" data-testid="shell-script-code">
                  {line.code}
                </code>
                <span className="shell-script-note" data-testid="shell-script-note">
                  {line.note}
                </span>
              </li>
            ))}
          </ol>
        </figure>
      ))}
      <TerminalView
        cwd={frame.cwd}
        files={frame.files}
        terminalLines={terminalLines}
        terminalTestId="shell-example-terminal"
      />
      {stepNote !== undefined && (
        <p className="muted gdb-example-note" data-testid="shell-example-note">
          {stepNote}
        </p>
      )}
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

/** Three exercises with adaptive fading (ADR-T20-1, ADR-T39-1): full command -> lesson commands -> no help. */
function ShellExercise({
  lesson,
  done,
  onFinish,
  onPractice,
  onNext,
  onBack,
}: {
  readonly lesson: ShellLesson;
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
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const exercise = lesson.exercises[step];

  useEffect(() => {
    if (!finished) inputRef.current?.focus();
  }, [step, finished]);

  const resetStep = (nextStep: ExerciseStep) => {
    setStep(nextStep);
    setWrongCount(0);
    setText("");
    setFeedback(null);
    setFinished(false);
  };

  const submit = () => {
    const trimmed = text.trim();
    if (trimmed.length === 0) return;
    const res = checkShellCommand(trimmed, exercise.expected);
    if (!res.ok) {
      setWrongCount((c) => c + 1);
      setTally((t) => ({ ...t, errors: t.errors + 1 }));
      setFeedback(res.reason);
      return;
    }
    const next = nextFadingStep(step, wrongCount === 0);
    setTally((t) => ({ ...t, exercises: t.exercises + 1 }));
    if (next === "done") {
      setText("");
      setFeedback(null);
      setFinished(true);
      onFinish();
    } else {
      resetStep(next);
    }
  };

  if (finished) {
    return (
      <>
        <LessonResult
          exercises={tally.exercises}
          errors={tally.errors}
          onNext={onNext}
          onRetry={() => {
            setTally({ errors: 0, exercises: 0 });
            resetStep(0);
          }}
          onPractice={lesson.practiceKinds.length > 0 ? onPractice : undefined}
          onBack={onBack}
        />
      </>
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
      <TerminalView
        cwd={exercise.cwd}
        files={exercise.files}
        terminalLines={exercise.terminalLines}
      />

      {step === 0 && (
        <p className="vim-reference" data-testid="learn-reference">
          Comando: <code>{exercise.canonical}</code>
        </p>
      )}
      {step === 1 && (
        <p className="vim-reference" data-testid="learn-exercise-commands">
          Comandos:{" "}
          {lesson.commands.map((cmd, i) => (
            <Fragment key={cmd}>
              {i > 0 ? " · " : null}
              <code>{cmd}</code>
            </Fragment>
          ))}
        </p>
      )}

      {!finished && (
        <form
          className="gdb-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <span className="gdb-prompt-prefix" aria-hidden="true">
            $
          </span>
          <input
            ref={inputRef}
            type="text"
            className="gdb-input"
            aria-label="Comando bash"
            value={text}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="send"
            onChange={(e) => {
              setText(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.altKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <Button type="submit" variant="primary" className="gdb-send">
            Enviar
          </Button>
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
        {done && lesson.practiceKinds.length > 0 && <Button onClick={onPractice}>Treinar</Button>}
      </div>
    </div>
  );
}
