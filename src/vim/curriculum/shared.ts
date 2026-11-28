import type { LessonId } from "../../learn/curriculum";
import { generateEdit, type EditKind } from "../drills/edit";
import type { RegisterKind } from "../drills/register-edit";
import { lessonFor } from "../lessons";
import type { Level } from "../levels";
import type { Pos } from "../state";

export type MotionExample = {
  readonly kind: "motion";
  readonly level: Level;
  readonly lines: readonly string[];
  readonly start: Pos;
  readonly keys: string;
  readonly target: Pos;
};

export type EditExample = {
  readonly kind: "edit";
  readonly lines: readonly string[];
  readonly start: Pos;
  readonly keys: string;
  readonly after: readonly string[];
};

export type MotionExercise = {
  readonly kind: "motion";
  readonly level: Level;
  readonly lines: readonly string[];
  readonly start: Pos;
  readonly target: Pos;
  readonly reference: string;
};

export type EditExercise = {
  readonly kind: "edit";
  readonly lines: readonly string[];
  readonly start: Pos;
  readonly after: readonly string[];
  readonly reference: string;
};

export type LessonExercise = MotionExercise | EditExercise;

export type PracticeLink =
  | { readonly drill: "motion"; readonly level: Level }
  | { readonly drill: "edit"; readonly kinds: readonly EditKind[] };

export type CurriculumLesson = {
  readonly id: LessonId;
  readonly unitId: string;
  readonly title: string;
  readonly explanation: string;
  readonly helpKeys: readonly string[];
  readonly commands: readonly string[];
  readonly example: MotionExample | EditExample;
  readonly exercises: readonly [LessonExercise, LessonExercise, LessonExercise];
  readonly practice: PracticeLink;
  readonly registerKind?: RegisterKind;
};

export type Unit = {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly level?: Level;
  readonly lessons: readonly CurriculumLesson[];
};

export const p = (line: number, col: number): Pos => ({ line, col });

export const mEx = (
  level: Level,
  lines: readonly string[],
  start: Pos,
  target: Pos,
  reference: string,
): MotionExercise => ({ kind: "motion", level, lines, start, target, reference });

export const eEx = (
  lines: readonly string[],
  start: Pos,
  after: readonly string[],
  reference: string,
): EditExercise => ({ kind: "edit", lines, start, after, reference });

export function t16Lesson(
  unitId: string,
  kind: RegisterKind,
  helpKeys: readonly string[],
): CurriculumLesson {
  const base = lessonFor(kind);
  let cachedExercises: readonly [LessonExercise, LessonExercise, LessonExercise] | null = null;
  const ex = (index: number): EditExercise => {
    const generated = generateEdit(base.exercise.seed, index, [kind]);
    return {
      kind: "edit",
      lines: generated.lines,
      start: generated.start,
      after: generated.after,
      reference: generated.reference,
    };
  };
  return {
    id: kind,
    unitId,
    title: base.title,
    explanation: base.explanation,
    helpKeys,
    commands: base.commands,
    example: {
      kind: "edit",
      lines: base.example.lines,
      start: base.example.start,
      keys: base.example.keys,
      after: base.example.after,
    },
    get exercises() {
      return (cachedExercises ??= [ex(0), ex(1), ex(2)]);
    },
    practice: { drill: "edit", kinds: [kind] },
    registerKind: kind,
  };
}

export const SNIP_BS = [
  "int lo = 0, hi = n - 1;",
  "while (lo <= hi) {",
  "    int mid = (lo + hi) / 2;",
  "    if (a[mid] >= x) hi = mid - 1;",
  "}",
];

export const SNIP_BFS = ["vector<int> dist(n, -1);", "queue<int> q;", "dist[s] = 0;", "q.push(s);"];

export const SNIP_PARA = [
  "int gcd(int a, int b) {",
  "    return b ? gcd(b, a % b) : a;",
  "}",
  "",
  "int main() {",
  "    cout << gcd(12, 8);",
  "}",
];
