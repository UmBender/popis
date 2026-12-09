import { ACCENTED_CHARS } from "./accents";
import type { KeyboardLayout } from "./layouts";

/** Every target of the path lives here (owner decisions of T116). */
export const LESSON_ACCURACY_TARGET = 0.95;
export const UNIT_TEST_ACCURACY_TARGET = 0.97;
export const LESSON_LENGTH = 40;
export const UNIT_WPM_TARGETS: Readonly<Partial<Record<UnitId, number>>> = {
  "cp-1": 15,
  "cp-2": 20,
  final: 30,
};

export type UnitId =
  | "home-row"
  | "index"
  | "top-1"
  | "top-2"
  | "bottom"
  | "shift"
  | "numbers"
  | "punctuation"
  | "accents"
  | "cp-1"
  | "cp-2"
  | "final";

export type LessonKind = "new-keys" | "practice" | "unit-test";

export type LessonSpec = {
  readonly id: string;
  readonly title: string;
  readonly kind: LessonKind;
  /** New keys of this lesson (new-keys) or of the unit (practice, unit-test). */
  readonly focusKeys: readonly string[];
  /** Every key seen up to and including this lesson, without the space. */
  readonly keys: readonly string[];
  readonly accuracyTarget: number;
  readonly wpmTarget: number | null;
};

export type UnitSpec = {
  readonly id: UnitId;
  readonly title: string;
  readonly lessons: readonly LessonSpec[];
};

export type LessonResult = { readonly accuracy: number; readonly wpm: number };

type UnitDef = { readonly id: UnitId; readonly title: string; readonly keys: readonly string[] };

const chars = (text: string): string[] => [...text];
const UPPER = chars("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

/** The units in teaching order, with the new keys of each (layout aware). */
function unitDefs(layout: KeyboardLayout): readonly UnitDef[] {
  const abnt2 = layout === "abnt2";
  const seen = new Set<string>();
  const fresh = (keys: readonly string[]): string[] => {
    const out = keys.filter((k) => !seen.has(k));
    for (const k of out) seen.add(k);
    return out;
  };
  const def = (id: UnitId, title: string, keys: readonly string[]): UnitDef => ({
    id,
    title,
    keys: fresh(keys),
  });
  return [
    def("home-row", "Fileira base", chars(abnt2 ? "fjdkslaç" : "fjdksla;")),
    def("index", "Indicadores", chars("gh")),
    def("top-1", "Fileira superior I", chars("eiru")),
    def("top-2", "Fileira superior II", chars("typoqw")),
    def("bottom", "Fileira inferior", chars("zxcvbnm,.")),
    def("shift", "Shift e maiúsculas", UPPER),
    def("numbers", "Números", chars("1234567890")),
    def("punctuation", "Pontuação", chars(";:'\"?!")),
    ...(abnt2 ? [def("accents", "Acentos", chars(ACCENTED_CHARS))] : []),
    def("cp-1", "Símbolos de CP I", chars("()[]{}")),
    def("cp-2", "Símbolos de CP II", chars("<>=+-*/%&|_")),
    def("final", "Treino final", []),
  ];
}

function buildUnit(def: UnitDef, seenBefore: readonly string[]): UnitSpec {
  const wpmTarget = UNIT_WPM_TARGETS[def.id] ?? null;
  const unitKeys = [...seenBefore, ...def.keys];
  const lesson = (
    n: number,
    kind: LessonKind,
    title: string,
    focusKeys: readonly string[],
    keys: readonly string[],
  ): LessonSpec => ({
    id: `${def.id}-${n}`,
    title,
    kind,
    focusKeys,
    keys,
    accuracyTarget: kind === "unit-test" ? UNIT_TEST_ACCURACY_TARGET : LESSON_ACCURACY_TARGET,
    wpmTarget,
  });
  const lessons: LessonSpec[] = [];
  const size = Math.ceil(def.keys.length / 4);
  for (let from = 0; from < def.keys.length; from += size) {
    const block = def.keys.slice(from, from + size);
    const keys = [...seenBefore, ...def.keys.slice(0, from + size)];
    lessons.push(lesson(lessons.length + 1, "new-keys", block.join(" "), block, keys));
  }
  const practices = def.keys.length === 0 ? 2 : 1;
  for (let i = 0; i < practices; i++) {
    lessons.push(lesson(lessons.length + 1, "practice", "Prática", def.keys, unitKeys));
  }
  lessons.push(lesson(lessons.length + 1, "unit-test", "Teste da unidade", def.keys, unitKeys));
  return { id: def.id, title: def.title, lessons };
}

export function curriculum(layout: KeyboardLayout): readonly UnitSpec[] {
  const units: UnitSpec[] = [];
  let seen: string[] = [];
  for (const def of unitDefs(layout)) {
    units.push(buildUnit(def, seen));
    seen = [...seen, ...def.keys];
  }
  return units;
}

export function lessonPassed(lesson: LessonSpec, result: LessonResult): boolean {
  return (
    result.accuracy >= lesson.accuracyTarget &&
    (lesson.wpmTarget === null || result.wpm >= lesson.wpmTarget)
  );
}

const flatten = (units: readonly UnitSpec[]): LessonSpec[] => units.flatMap((u) => u.lessons);

/** Hard lock: a lesson opens only after the previous one (flat order) passed. */
export function isLessonUnlocked(
  units: readonly UnitSpec[],
  lessonId: string,
  passed: ReadonlySet<string>,
): boolean {
  const lessons = flatten(units);
  const at = lessons.findIndex((l) => l.id === lessonId);
  if (at < 0) return false;
  return at === 0 || passed.has(lessons[at - 1]!.id);
}

export function nextLesson(
  units: readonly UnitSpec[],
  passed: ReadonlySet<string>,
): LessonSpec | null {
  return flatten(units).find((l) => !passed.has(l.id)) ?? null;
}
