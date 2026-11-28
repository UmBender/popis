import type { RegexLesson, RegexUnit } from "./curriculum/shared";
import { U1_LITERAIS } from "./curriculum/u1-literais";
import { U2_CLASSES } from "./curriculum/u2-classes";
import { U3_REPETICAO } from "./curriculum/u3-repeticao";
import { U4_ANCORAS } from "./curriculum/u4-ancoras";
import { U5_GRUPOS } from "./curriculum/u5-grupos";
import { U6_TROCAR } from "./curriculum/u6-trocar";
import { U7_TERMINAL } from "./curriculum/u7-terminal";
import { U8_DIALETOS } from "./curriculum/u8-dialetos";
import { U9_LOOKAHEAD } from "./curriculum/u9-lookahead";

export type {
  RegexExample,
  RegexExampleStep,
  RegexLesson,
  RegexToken,
  RegexUnit,
} from "./curriculum/shared";

export const REGEX_UNITS: readonly RegexUnit[] = [
  U1_LITERAIS,
  U2_CLASSES,
  U3_REPETICAO,
  U4_ANCORAS,
  U5_GRUPOS,
  U6_TROCAR,
  U7_TERMINAL,
  U8_DIALETOS,
  U9_LOOKAHEAD,
];

export const REGEX_LESSONS: readonly RegexLesson[] = REGEX_UNITS.flatMap((u) => u.lessons);

const LESSON_BY_ID: ReadonlyMap<string, RegexLesson> = new Map(
  REGEX_LESSONS.map((lesson) => [lesson.id, lesson]),
);

const LESSON_BY_TOKEN: ReadonlyMap<string, RegexLesson> = new Map(
  REGEX_LESSONS.flatMap((lesson) => lesson.tokens.map((t) => [t.syntax, lesson] as const)),
);

export function regexLessonById(id: string): RegexLesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function regexLessonForToken(syntax: string): RegexLesson | undefined {
  return LESSON_BY_TOKEN.get(syntax);
}
