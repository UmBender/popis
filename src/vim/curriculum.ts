import {
  nextFadingStep,
  nextUncompleted,
  unitStatus,
  type ExerciseStep,
  type LessonId,
  type UnitStatus,
} from "../learn/curriculum";
import type { CurriculumLesson, Unit } from "./curriculum/shared";
import { U1_MODES_HJKL } from "./curriculum/u1-modes-hjkl";
import { U10_REPEAT_UNDO } from "./curriculum/u10-repeat-undo";
import { U11_INSERT } from "./curriculum/u11-insert";
import { U12_VISUAL } from "./curriculum/u12-visual";
import { U13_LINES } from "./curriculum/u13-lines";
import { U14_REGISTERS } from "./curriculum/u14-registers";
import { U15_MACROS } from "./curriculum/u15-macros";
import { U2_WORDS } from "./curriculum/u2-words";
import { U3_LINE } from "./curriculum/u3-line";
import { U4_FIND } from "./curriculum/u4-find";
import { U5_COUNTS } from "./curriculum/u5-counts";
import { U6_FILE } from "./curriculum/u6-file";
import { U7_SEARCH } from "./curriculum/u7-search";
import { U8_OPERATORS } from "./curriculum/u8-operators";
import { U9_TEXTOBJECTS } from "./curriculum/u9-textobjects";
import { pressEditKey } from "./edit";
import { EDIT_HELP } from "./edit-help";
import { pressKey } from "./engine";
import { parseKeys } from "./keys";
import { LESSONS, type Frame } from "./lessons";
import { levelHelp } from "./levels";
import { createState } from "./state";

export type { ExerciseStep, LessonId, UnitStatus };
export { unitStatus };
export type {
  CurriculumLesson,
  EditExample,
  EditExercise,
  LessonExercise,
  MotionExample,
  MotionExercise,
  PracticeLink,
  Unit,
} from "./curriculum/shared";

export const UNITS: readonly Unit[] = [
  U1_MODES_HJKL,
  U2_WORDS,
  U3_LINE,
  U4_FIND,
  U5_COUNTS,
  U6_FILE,
  U7_SEARCH,
  U8_OPERATORS,
  U9_TEXTOBJECTS,
  U10_REPEAT_UNDO,
  U11_INSERT,
  U12_VISUAL,
  U13_LINES,
  U14_REGISTERS,
  U15_MACROS,
];

export const ALL_LESSONS: readonly CurriculumLesson[] = UNITS.flatMap((u) => u.lessons);

const LESSON_BY_ID: ReadonlyMap<string, CurriculumLesson> = new Map(
  ALL_LESSONS.map((lesson) => [lesson.id, lesson]),
);

const LESSON_BY_HELP_KEY: ReadonlyMap<string, CurriculumLesson> = new Map(
  ALL_LESSONS.flatMap((lesson) => lesson.helpKeys.map((key) => [key, lesson] as const)),
);

const HELP_DESCRIPTIONS: ReadonlyMap<string, string> = new Map([
  ...levelHelp(7).map((h) => [h.keys, h.text] as const),
  ...EDIT_HELP.map((h) => [h.keys, h.text] as const),
]);

export function curriculumLessonById(id: string): CurriculumLesson | undefined {
  return LESSON_BY_ID.get(id);
}

export function lessonForHelpKey(key: string): CurriculumLesson | undefined {
  return LESSON_BY_HELP_KEY.get(key);
}

/** One-line description from levels.ts or edit-help.ts, without duplicating text. */
export function commandDescription(key: string): string | undefined {
  return HELP_DESCRIPTIONS.get(key);
}

/** Animated frames for any curriculum lesson (motion engine or edit engine). */
export function curriculumExampleFrames(lesson: CurriculumLesson): readonly Frame[] {
  const { example } = lesson;
  let state = createState(example.lines, example.start);
  const frames: Frame[] = [
    { key: null, lines: state.lines, cursor: state.cursor, mode: state.mode },
  ];
  for (const key of parseKeys(example.keys)) {
    state =
      example.kind === "motion"
        ? pressKey(state, key, example.level).state
        : pressEditKey(state, key);
    frames.push({ key, lines: state.lines, cursor: state.cursor, mode: state.mode });
  }
  return frames;
}

export function nextUncompletedLesson(completed: ReadonlySet<string>): CurriculumLesson | null {
  return nextUncompleted(ALL_LESSONS, completed);
}

/**
 * Adaptive fading (AC-3): finishing exercise 1 or 2 with at most `minKeys` skips
 * the next help level; finishing exercise 3 always completes the lesson.
 */
export function nextExerciseStep(
  step: ExerciseStep,
  typedKeys: number,
  minKeys: number,
): ExerciseStep | "done" {
  return nextFadingStep(step, typedKeys <= minKeys);
}

// Keep LESSONS referenced so T16 exports stay aligned with units 14 and 15.
export { LESSONS };
