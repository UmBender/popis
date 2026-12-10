import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LESSON_TRANSCRIPTS, type TranscriptFrame } from "../../gdb/cases/transcripts";
import { checkCommand } from "../../gdb/check";
import { checkOutput } from "../../gdb/check-output";
import {
  GDB_LESSONS,
  GDB_UNITS,
  gdbCommandDescription,
  gdbLessonById,
  isOutputLesson,
  type GdbLesson,
} from "../../gdb/curriculum";
import { programById } from "../../gdb/programs";
import { executeLessonCommand, isExecutableExercise } from "../../gdb/session";
import { nextFadingStep, nextUncompleted, type ExerciseStep } from "../../learn/curriculum";
import { completeGdbLesson, loadGdbCompleted } from "../../storage/gdb-learn";
import type { KeyValueStore } from "../../storage/history";
import { GroupTabs } from "../common/GroupTabs";
import { GDB_TABS, type GdbDrill } from "../GdbScreen";
import { LessonSteps } from "../learn/LessonSteps";
import { useExampleStepper } from "../learn/useExampleStepper";
import { UnitList, useOpenNextLessonOnEnter } from "../shell/UnitList";
import { CodeView } from "./CodeView";
import type { GdbCmdPracticeFocus } from "./CommandDrill";
import type { GdbOutPracticeFocus } from "./OutputDrill";

/** One gdb command step every 1200 ms in the animated session. */
const STEP_MS = 1200;

type Props = {
  readonly store: KeyValueStore;
  readonly onBack: () => void;
  readonly onPractice?: (focus?: GdbCmdPracticeFocus) => void;
  readonly onPracticeOutput?: (focus?: GdbOutPracticeFocus) => void;
  readonly initialLesson?: string | null;
  readonly onSelectTab?: (tab: GdbDrill) => void;
  readonly autoFocusTab?: boolean;
};

/** GDB Aprender curriculum screen (T25 AC-6, AC-7; T26 AC-8; T90 AC-4, AC-5): ordered units with oracle transcripts and adaptive fading. */
export function LearnDrill({
  store,
  onBack,
  onPractice,
  onPracticeOutput,
  initialLesson = null,
  onSelectTab,
  autoFocusTab,
}: Props): ReactNode {
  void onBack;
  const [open, setOpen] = useState<string | null>(() =>
    initialLesson !== null && gdbLessonById(initialLesson) !== undefined ? initialLesson : null,
  );
  const [completed, setCompleted] = useState(() => loadGdbCompleted(store));
  const completedSet = useMemo(() => new Set(completed), [completed]);

  // AC-7: Enter on the list opens the next uncompleted lesson (reusing Vim's convention).
  useOpenNextLessonOnEnter(
    open !== null,
    () => nextUncompleted(GDB_LESSONS, completedSet)?.id ?? null,
    setOpen,
  );

  const finish = (lesson: GdbLesson) => {
    setCompleted(completeGdbLesson(store, lesson.id));
  };

  const practice = (lesson: GdbLesson) => {
    if (isOutputLesson(lesson)) {
      onPracticeOutput?.({ title: lesson.title, kinds: lesson.practiceOutputKinds! });
      return;
    }
    onPractice?.({ title: lesson.title, kinds: lesson.practiceKinds });
  };

  const activeLesson = open !== null ? gdbLessonById(open) : undefined;

  if (activeLesson !== undefined) {
    return (
      <div className="screen gdb">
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
          onList={() => {
            setOpen(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="screen config gdb">
      <GroupTabs
        title="GDB"
        tabs={GDB_TABS}
        active="learn"
        onSelect={onSelectTab}
        autoFocusActive={autoFocusTab}
      />
      <p className="muted lead">
        Currículo de GDB em ordem. Cada lição traz explicação, sessão gravada do gdb real e
        exercícios com retirada gradual da ajuda.
      </p>

      <UnitList
        units={GDB_UNITS}
        completedSet={completedSet}
        openLessonId={open}
        onSelectLesson={setOpen}
      />
    </div>
  );
}

function LessonView({
  lesson,
  done,
  onFinish,
  onPractice,
  onList,
}: {
  readonly lesson: GdbLesson;
  readonly done: boolean;
  readonly onFinish: () => void;
  readonly onPractice: () => void;
  readonly onList: () => void;
}): ReactNode {
  return (
    <section className="vim-lesson" data-panel="area">
      <h2>{lesson.title}</h2>
      <LessonSteps
        done={done}
        entender={
          <>
            <p data-testid="learn-explanation">{lesson.explanation}</p>
            <ul className="vim-lesson-commands" data-testid="learn-commands">
              {lesson.commands.map((command) => {
                const desc = gdbCommandDescription(command);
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
        ver={<GdbExample lesson={lesson} />}
        praticar={
          <GdbExercise lesson={lesson} done={done} onFinish={onFinish} onPractice={onPractice} />
        }
      />
      <div className="actions">
        <button type="button" onClick={onList}>
          Lições
        </button>
      </div>
    </section>
  );
}

/** Animated real-gdb session transcript: steps command by command with arrow moving on the code. */
function GdbExample({ lesson }: { readonly lesson: GdbLesson }): ReactNode {
  const prog = useMemo(() => programById(lesson.example.programId), [lesson.example.programId]);
  const frames: readonly TranscriptFrame[] = (
    LESSON_TRANSCRIPTS[lesson.id] as { readonly frames: readonly TranscriptFrame[] }
  ).frames;

  const last = frames.length - 1;
  const { index, running, next, prev, toggle, restart } = useExampleStepper(last, STEP_MS);

  const frame = frames[index] as TranscriptFrame;
  const stepNote = index > 0 ? lesson.example.steps[index - 1]?.note : undefined;

  const sessionLines = useMemo(() => {
    const out: string[] = [];
    for (let i = 0; i <= index; i++) {
      const f = frames[i] as TranscriptFrame;
      if (f.cmd !== null) out.push(`(gdb) ${f.cmd}`);
      for (const line of f.output) out.push(line);
    }
    return out.slice(-10);
  }, [frames, index]);

  const bpMarks = useMemo(
    () => frame.breakpoints.map((line, i) => ({ id: i + 1, line, enabled: true })),
    [frame.breakpoints],
  );

  return (
    <div className="vim-example">
      <h3>Exemplo</h3>
      <CodeView
        file={prog.file}
        lines={prog.lines}
        currentLine={frame.line}
        breakpoints={bpMarks}
        sessionLines={sessionLines}
        codeTestId="gdb-example-code"
        sessionTestId="gdb-example-session"
      />
      {stepNote !== undefined && (
        <p className="muted gdb-example-note" data-testid="gdb-example-note">
          {stepNote}
        </p>
      )}
      <p data-testid="learn-example-step">{`Passo ${String(index)} de ${String(last)}`}</p>
      <div className="actions">
        <button type="button" onClick={prev}>
          Passo anterior
        </button>
        <button type="button" onClick={next}>
          Próximo passo
        </button>
        <button type="button" onClick={toggle}>
          {running ? "Pausar" : "Tocar"}
        </button>
        <button type="button" onClick={restart}>
          Recomeçar
        </button>
      </div>
    </div>
  );
}

/** Three exercises with adaptive fading (ADR-T20-1, ADR-T25-1): full command -> lesson commands -> no help. */
function GdbExercise({
  lesson,
  done,
  onFinish,
  onPractice,
}: {
  readonly lesson: GdbLesson;
  readonly done: boolean;
  readonly onFinish: () => void;
  readonly onPractice: () => void;
}): ReactNode {
  const [step, setStep] = useState<ExerciseStep>(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  // T121: transcript of the last command run; it outlives the step that produced it.
  const [runOutput, setRunOutput] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const exercise = lesson.exercises[step];
  const prog = useMemo(() => programById(exercise.programId), [exercise.programId]);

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

  const isOut = exercise.mode === "output";
  const executable = isExecutableExercise(exercise);

  const submit = () => {
    const trimmed = text.trim();
    if (trimmed.length === 0) return;
    setRunOutput(
      exercise.mode !== "output" && isExecutableExercise(exercise)
        ? executeLessonCommand(exercise, trimmed)
        : null,
    );
    const res =
      exercise.mode === "output"
        ? checkOutput(trimmed, exercise.canonical, {
            command: exercise.command,
            kind: exercise.commandKind,
            fallbackReason: exercise.reason,
          })
        : checkCommand(trimmed, exercise.expected, exercise.context);
    if (!res.ok) {
      setWrongCount((c) => c + 1);
      setFeedback(res.reason);
      return;
    }
    const next = nextFadingStep(step, wrongCount === 0);
    if (next === "done") {
      setText("");
      setFeedback(null);
      setFinished(true);
      onFinish();
    } else {
      resetStep(next);
    }
  };

  return (
    <div className="vim-exercise">
      <h3 data-testid="learn-step">{`Exercício ${String(step + 1)} de 3`}</h3>
      <p className="gdb-prompt" data-testid="learn-exercise-prompt">
        {exercise.prompt}
      </p>
      <CodeView
        file={prog.file}
        lines={prog.lines}
        currentLine={exercise.stop.line}
        breakpoints={exercise.stop.breakpoints}
        sessionLines={exercise.stop.sessionLines}
      />

      {executable && (
        <p className="muted" data-testid="learn-executable">
          Executar: o comando roda no programa da lição.
        </p>
      )}

      {step === 0 && (
        <p className="vim-reference" data-testid="learn-reference">
          {isOut ? "Saída: " : "Comando: "}
          <code>{exercise.canonical}</code>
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
            {exercise.mode === "output"
              ? exercise.commandKind === "print"
                ? "$1 ="
                : ">"
              : "(gdb)"}
          </span>
          <input
            ref={inputRef}
            type="text"
            className="gdb-input"
            aria-label={isOut ? "Saída do gdb" : "Comando gdb"}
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
          <button type="submit" className="primary gdb-send">
            Enviar
          </button>
        </form>
      )}

      {feedback !== null && (
        <p className="gdb-feedback gdb-feedback-wrong" data-testid="learn-feedback">
          {feedback}
        </p>
      )}

      {runOutput !== null && (
        <pre className="gdb-session" data-testid="learn-run-output">
          {runOutput}
        </pre>
      )}

      {(finished || done) && (
        <p className="vim-better" data-testid={finished ? "learn-done" : "learn-was-done"}>
          {finished
            ? "Lição concluída! Pronto para o treino livre."
            : "Esta lição já foi concluída."}
        </p>
      )}

      <div className="actions">
        <button
          type="button"
          onClick={() => {
            setRunOutput(null);
            resetStep(step);
            inputRef.current?.focus();
          }}
        >
          Recomeçar exercício
        </button>
        {(finished || done) && (
          <button type="button" onClick={onPractice}>
            Treinar
          </button>
        )}
      </div>
    </div>
  );
}
