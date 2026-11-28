import { SHELL_COMMAND_TABLE } from "./check";
import type { ShellLesson, ShellUnit } from "./curriculum/shared";
import { U1_ARQUIVOS } from "./curriculum/u1-arquivos";
import { U10_SCRIPTS } from "./curriculum/u10-scripts";
import { U11_CONTROLE } from "./curriculum/u11-controle";
import { U2_COMPILAR } from "./curriculum/u2-compilar";
import { U3_RODAR } from "./curriculum/u3-rodar";
import { U4_COMPARAR } from "./curriculum/u4-comparar";
import { U5_STRESS } from "./curriculum/u5-stress";
import { U6_LIMITES } from "./curriculum/u6-limites";
import { U7_TEXTO } from "./curriculum/u7-texto";
import { U8_SETUP } from "./curriculum/u8-setup";
import { U9_ATALHOS } from "./curriculum/u9-atalhos";

export type {
  ShellExampleStep,
  ShellLesson,
  ShellLessonExample,
  ShellLessonExercise,
  ShellScriptFile,
  ShellScriptLine,
  ShellUnit,
} from "./curriculum/shared";

/** 11-unit Shell curriculum: contest commands (ADR-T39-1) and bash scripts (ADR-T54-1). */
export const SHELL_UNITS: readonly ShellUnit[] = [
  U1_ARQUIVOS,
  U2_COMPILAR,
  U3_RODAR,
  U4_COMPARAR,
  U5_STRESS,
  U6_LIMITES,
  U7_TEXTO,
  U8_SETUP,
  U9_ATALHOS,
  U10_SCRIPTS,
  U11_CONTROLE,
];

export const SHELL_LESSONS: readonly ShellLesson[] = SHELL_UNITS.flatMap((u) => u.lessons);

const LESSON_BY_ID = new Map<string, ShellLesson>(SHELL_LESSONS.map((l) => [l.id, l]));

const LESSON_BY_COMMAND = new Map<string, ShellLesson>();
for (const lesson of SHELL_LESSONS) {
  for (const key of lesson.helpKeys) {
    LESSON_BY_COMMAND.set(key, lesson);
  }
}

const DESC_BY_COMMAND = new Map<string, string>(
  SHELL_COMMAND_TABLE.map((entry) => [entry.key, entry.text]),
);

export function shellLessonById(id: string): ShellLesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function shellLessonForCommand(command: string): ShellLesson | undefined {
  return LESSON_BY_COMMAND.get(command);
}

export function shellCommandDescription(command: string): string | undefined {
  return DESC_BY_COMMAND.get(command);
}
