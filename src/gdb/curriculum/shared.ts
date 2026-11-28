import type { LessonId } from "../../learn/curriculum";
import type { CheckContext } from "../check";
import type { OutputCheckKind } from "../check-output";
import type { GdbCmdKind, StopState } from "../cmd-drill";
import { parseCommand, type GdbAction } from "../commands";
import type { GdbOutKind } from "../out-drill";
import { programById } from "../programs";

export type GdbExampleStep = {
  readonly cmd: string;
  readonly note: string;
};

export type GdbLessonExample = {
  readonly programId: string;
  readonly setup?: readonly string[];
  readonly steps: readonly GdbExampleStep[];
};

export type GdbCommandExercise = {
  readonly mode?: "command";
  readonly programId: string;
  readonly stop: StopState;
  readonly prompt: string;
  readonly canonical: string;
  readonly expected: GdbAction;
  readonly context: CheckContext;
};

export type GdbOutputExercise = {
  readonly mode: "output";
  readonly programId: string;
  readonly stop: StopState;
  readonly prompt: string;
  readonly command: string;
  readonly commandKind: OutputCheckKind;
  readonly canonical: string;
  readonly reason: string;
};

export type GdbLessonExercise = GdbCommandExercise | GdbOutputExercise;

export type GdbLesson = {
  readonly id: LessonId;
  readonly unitId: string;
  readonly title: string;
  readonly explanation: string;
  readonly helpKeys: readonly string[];
  readonly outputHelpKeys?: readonly string[];
  readonly commands: readonly string[];
  readonly example: GdbLessonExample;
  readonly exercises: readonly [GdbLessonExercise, GdbLessonExercise, GdbLessonExercise];
  readonly practiceKinds: readonly GdbCmdKind[];
  readonly practiceOutputKinds?: readonly GdbOutKind[];
};

export type OutputRefEntry = {
  readonly key: string;
  readonly syntax: string;
  readonly text: string;
};

export type GdbUnit = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly GdbLesson[];
};

function actionOf(cmd: string): GdbAction {
  const res = parseCommand(cmd);
  if (!res.ok) throw new Error("invalid lesson command: " + cmd + " (" + res.error + ")");
  return res.action;
}

export function emptyStop(sessionLines: readonly string[]): StopState {
  return {
    line: null,
    running: false,
    breakpoints: [],
    displays: [],
    frames: [],
    currentFrame: 0,
    sessionLines,
  };
}

export function stopAt(
  programId: string,
  line: number,
  sessionLines: readonly string[],
  extra?: Partial<StopState>,
): StopState {
  const prog = programById(programId);
  return {
    line,
    running: true,
    breakpoints: extra?.breakpoints ?? [{ id: 1, line, enabled: true }],
    displays: extra?.displays ?? [],
    frames: extra?.frames ?? [{ index: 0, func: "main", file: prog.file, line, isUser: true }],
    currentFrame: extra?.currentFrame ?? 0,
    ...(extra?.signal !== undefined ? { signal: extra.signal } : {}),
    sessionLines,
  };
}

export function ex(
  programId: string,
  stop: StopState,
  prompt: string,
  canonical: string,
): GdbLessonExercise {
  const prog = programById(programId);
  return {
    programId,
    stop,
    prompt,
    canonical,
    expected: actionOf(canonical),
    context: {
      file: prog.file,
      currentFrame: stop.currentFrame,
      frameCount: Math.max(1, stop.frames.length),
    },
  };
}

export function outEx(
  programId: string,
  line: number,
  sessionLines: readonly string[],
  command: string,
  commandKind: OutputCheckKind,
  canonical: string,
  reason: string,
): GdbOutputExercise {
  return {
    mode: "output",
    programId,
    stop: stopAt(programId, line, sessionLines),
    prompt: `O que o gdb imprime ao executar: ${command}`,
    command,
    commandKind,
    canonical,
    reason,
  };
}
