import type { LessonId } from "../../learn/curriculum";
import type { CheckOptions, ShellExpected } from "../check";
import type { ShellDrillKind } from "../drill";

export type ShellExampleStep = {
  readonly cmd: string;
  readonly note: string;
};

/** One line of an annotated script with its short explanation (T54 AC-3). */
export type ShellScriptLine = {
  readonly code: string;
  readonly note: string;
};

/** A `.sh` file shown line by line in the lesson and written to disk by the oracle. */
export type ShellScriptFile = {
  readonly file: string;
  readonly lines: readonly ShellScriptLine[];
};

export type ShellLessonExample = {
  readonly fixture: string;
  readonly setup?: readonly string[];
  /** Annotated scripts written to the fixture folder before the steps run (T54 AC-3). */
  readonly scripts?: readonly ShellScriptFile[];
  readonly steps: readonly ShellExampleStep[];
};

export type ShellLessonExercise = {
  readonly cwd: string;
  readonly files: readonly string[];
  readonly terminalLines: readonly string[];
  readonly prompt: string;
  readonly canonical: string;
  readonly expected: ShellExpected;
};

export type ShellLesson = {
  readonly id: LessonId;
  readonly unitId: string;
  readonly title: string;
  readonly explanation: string;
  readonly note?: string;
  readonly helpKeys: readonly string[];
  readonly commands: readonly string[];
  readonly example: ShellLessonExample;
  readonly exercises: readonly [ShellLessonExercise, ShellLessonExercise, ShellLessonExercise];
  readonly unlocksKind?: ShellDrillKind;
  readonly practiceKinds: readonly ShellDrillKind[];
};

export type ShellUnit = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly lessons: readonly ShellLesson[];
};

export function ex(
  cwd: string,
  files: readonly string[],
  terminalLines: readonly string[],
  prompt: string,
  canonical: string,
  extraAccepted?: readonly string[],
  options?: CheckOptions,
): ShellLessonExercise {
  return {
    cwd,
    files,
    terminalLines,
    prompt,
    canonical,
    expected: {
      accepted: [canonical, ...(extraAccepted ?? [])],
      ...(options !== undefined ? { options } : {}),
    },
  };
}

/** One annotated script line (T54 AC-3). */
export function ln(code: string, note: string): ShellScriptLine {
  return { code, note };
}

export const SHEBANG = ln("#!/usr/bin/env bash", "Shebang: diz que o arquivo é lido pelo bash.");
export const SCRIPT_FILES = ["a.cpp", "a", "in1", "in2", "out1", "out2"] as const;
export const SCRIPT_LS = ["$ ls", "a  a.cpp  in1  in2  out1  out2"] as const;
