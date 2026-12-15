import { ACCENTED_CHARS } from "./accents";
import type { KeyboardLayout } from "./layouts";

/** Every target of the path lives here (owner decisions of T116 & T131). */
export const LESSON_ACCURACY_TARGET = 0.95;
export const UNIT_TEST_ACCURACY_TARGET = 0.97;

export type LessonStage = 1 | 2 | 3;

export const LESSON_STAGES: readonly LessonStage[] = [1, 2, 3];

export const STAGE_LABELS: Readonly<Record<LessonStage, string>> = {
  1: "Curta",
  2: "Longa",
  3: "Ritmo",
};

export const STAGE_LENGTHS: Readonly<Record<LessonStage, number>> = {
  1: 65,
  2: 200,
  3: 150,
};

export const UNIT_WPM_TARGETS: Readonly<Record<UnitId, number>> = {
  "home-row": 12,
  index: 15,
  "top-1": 15,
  "top-2": 18,
  bottom: 18,
  shift: 20,
  numbers: 20,
  punctuation: 24,
  accents: 24,
  "cp-1": 25,
  "cp-2": 25,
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

export type DrillKind =
  | "new-keys"
  | "practice"
  | "unit-test"
  | "anchor-hold"
  | "homing-return"
  | "finger-isolation"
  | "center-split"
  | "blind-homing-reset"
  | "same-finger-bigram"
  | "opposite-shift";

export type LessonKind = DrillKind;

export type DrillConstraint = {
  readonly anchorKey?: string;
  readonly oppositeShift?: boolean;
};

export type StageSpec = {
  readonly stage: LessonStage;
  readonly label: string;
  readonly length: number;
  readonly accuracyTarget: number;
  readonly wpmTarget: number | null;
  readonly maxSeconds: number | null;
};

export type LessonSpec = {
  readonly id: string;
  readonly title: string;
  readonly kind: DrillKind;
  /** New keys of this lesson (new-keys) or of the unit (practice, unit-test, or drill). */
  readonly focusKeys: readonly string[];
  /** Every key seen up to and including this lesson, without the space. */
  readonly keys: readonly string[];
  readonly accuracyTarget: number;
  readonly wpmTarget: number | null;
  readonly maxSeconds: number | null;
  readonly stages: readonly [StageSpec, StageSpec, StageSpec];
  readonly anchorKey?: string;
  readonly oppositeShift?: boolean;
};

export type UnitSpec = {
  readonly id: UnitId;
  readonly title: string;
  readonly lessons: readonly LessonSpec[];
};

export type LessonResult = { readonly accuracy: number; readonly wpm: number };

export type StageResult = {
  readonly accuracy: number;
  readonly wpm: number;
  readonly elapsedMs: number;
};

export type StageOutcome = {
  readonly passed: boolean;
  readonly accuracyOk: boolean;
  readonly paceOk: boolean;
};

export type StageProgress = Readonly<Record<string, readonly LessonStage[]>>;

export type NextStage = {
  readonly unit: UnitSpec;
  readonly lesson: LessonSpec;
  readonly stage: StageSpec;
};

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

function maxSecondsForWpm(length: number, wpmTarget: number): number {
  return Math.ceil((length / 5 / wpmTarget) * 60);
}

function buildStages(
  accuracyTarget: number,
  wpmTarget: number,
): readonly [StageSpec, StageSpec, StageSpec] {
  return [
    {
      stage: 1,
      label: STAGE_LABELS[1],
      length: STAGE_LENGTHS[1],
      accuracyTarget,
      wpmTarget: null,
      maxSeconds: null,
    },
    {
      stage: 2,
      label: STAGE_LABELS[2],
      length: STAGE_LENGTHS[2],
      accuracyTarget,
      wpmTarget: null,
      maxSeconds: null,
    },
    {
      stage: 3,
      label: STAGE_LABELS[3],
      length: STAGE_LENGTHS[3],
      accuracyTarget,
      wpmTarget,
      maxSeconds: maxSecondsForWpm(STAGE_LENGTHS[3], wpmTarget),
    },
  ];
}

type TechniqueDef = {
  readonly id: string;
  readonly kind: DrillKind;
  readonly title: string;
  readonly focusKeys: readonly string[] | ((defKeys: readonly string[]) => readonly string[]);
  readonly anchorKey?: string;
  readonly oppositeShift?: boolean;
};

const UNIT_TECHNIQUES: Readonly<Partial<Record<UnitId, readonly TechniqueDef[]>>> = {
  index: [
    {
      id: "index-homing",
      kind: "homing-return",
      title: "Retorno à base",
      focusKeys: ["g", "h", "f", "j"],
    },
    {
      id: "index-split",
      kind: "center-split",
      title: "Divisão central",
      focusKeys: ["g", "h", "f", "j"],
    },
  ],
  "top-1": [
    {
      id: "top-1-homing",
      kind: "homing-return",
      title: "Retorno à base",
      focusKeys: ["e", "i", "r", "u"],
    },
    {
      id: "top-1-anchor-f",
      kind: "anchor-hold",
      title: "Âncora em F",
      focusKeys: ["i", "u", "h"],
      anchorKey: "f",
    },
    {
      id: "top-1-anchor-j",
      kind: "anchor-hold",
      title: "Âncora em J",
      focusKeys: ["e", "r", "g"],
      anchorKey: "j",
    },
  ],
  "top-2": [
    {
      id: "top-2-anchor-f",
      kind: "anchor-hold",
      title: "Âncora em F",
      focusKeys: ["y", "p", "o"],
      anchorKey: "f",
    },
    {
      id: "top-2-anchor-j",
      kind: "anchor-hold",
      title: "Âncora em J",
      focusKeys: ["t", "q", "w"],
      anchorKey: "j",
    },
    {
      id: "top-2-split",
      kind: "center-split",
      title: "Divisão central",
      focusKeys: ["t", "y", "g", "h"],
    },
  ],
  bottom: [
    {
      id: "bottom-isolation",
      kind: "finger-isolation",
      title: "Isolamento de dedos",
      focusKeys: (keys) => keys,
    },
    {
      id: "bottom-sfb",
      kind: "same-finger-bigram",
      title: "Mesmo dedo",
      focusKeys: (keys) => keys,
    },
  ],
  shift: [
    {
      id: "shift-opposite",
      kind: "opposite-shift",
      title: "Shift cruzado",
      focusKeys: UPPER,
      oppositeShift: true,
    },
  ],
  numbers: [
    {
      id: "numbers-homing-reset",
      kind: "blind-homing-reset",
      title: "Retorno às cegas",
      focusKeys: (keys) => keys,
    },
  ],
  punctuation: [
    {
      id: "punctuation-homing-reset",
      kind: "blind-homing-reset",
      title: "Retorno às cegas",
      focusKeys: (keys) => keys,
    },
  ],
};

function buildUnit(def: UnitDef, seenBefore: readonly string[]): UnitSpec {
  const wpmTarget = UNIT_WPM_TARGETS[def.id];
  const unitKeys = [...seenBefore, ...def.keys];
  const lesson = (
    id: string,
    kind: LessonKind,
    title: string,
    focusKeys: readonly string[],
    keys: readonly string[],
    constraint?: DrillConstraint,
  ): LessonSpec => {
    const accuracyTarget =
      kind === "unit-test" ? UNIT_TEST_ACCURACY_TARGET : LESSON_ACCURACY_TARGET;
    const stages = buildStages(accuracyTarget, wpmTarget);
    return {
      id,
      title,
      kind,
      focusKeys,
      keys,
      accuracyTarget,
      wpmTarget,
      maxSeconds: stages[2].maxSeconds,
      stages,
      ...(constraint?.anchorKey !== undefined ? { anchorKey: constraint.anchorKey } : {}),
      ...(constraint?.oppositeShift !== undefined
        ? { oppositeShift: constraint.oppositeShift }
        : {}),
    };
  };
  const lessons: LessonSpec[] = [];
  let coreIndex = 0;
  const size = Math.ceil(def.keys.length / 4);
  for (let from = 0; from < def.keys.length; from += size) {
    const block = def.keys.slice(from, from + size);
    const keys = [...seenBefore, ...def.keys.slice(0, from + size)];
    lessons.push(lesson(`${def.id}-${++coreIndex}`, "new-keys", block.join(" "), block, keys));
  }
  const practices = def.keys.length === 0 ? 2 : 1;
  for (let i = 0; i < practices; i++) {
    lessons.push(lesson(`${def.id}-${++coreIndex}`, "practice", "Prática", def.keys, unitKeys));
  }
  for (const tech of UNIT_TECHNIQUES[def.id] ?? []) {
    const focus = typeof tech.focusKeys === "function" ? tech.focusKeys(def.keys) : tech.focusKeys;
    lessons.push(
      lesson(tech.id, tech.kind, tech.title, focus, unitKeys, {
        anchorKey: tech.anchorKey,
        oppositeShift: tech.oppositeShift,
      }),
    );
  }
  lessons.push(
    lesson(`${def.id}-${coreIndex + 1}`, "unit-test", "Teste da unidade", def.keys, unitKeys),
  );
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

export function evaluateStage(stage: StageSpec, result: StageResult): StageOutcome {
  const accuracyOk = result.accuracy >= stage.accuracyTarget;
  const wpmOk = stage.wpmTarget === null || result.wpm >= stage.wpmTarget;
  const timeOk = stage.maxSeconds === null || result.elapsedMs <= stage.maxSeconds * 1000;
  const paceOk = wpmOk && timeOk;
  return { passed: accuracyOk && paceOk, accuracyOk, paceOk };
}

export function stagePassed(stage: StageSpec, result: StageResult): boolean {
  return evaluateStage(stage, result).passed;
}

export function isStageUnlocked(
  units: readonly UnitSpec[],
  lessonId: string,
  stage: LessonStage,
  passed: ReadonlySet<string>,
  stages: StageProgress,
): boolean {
  if (!isLessonUnlocked(units, lessonId, passed)) return false;
  if (stage === 1 || passed.has(lessonId)) return true;
  const done = stages[lessonId] ?? [];
  return done.includes(stage) || done.includes((stage - 1) as LessonStage);
}

export function nextStage(
  units: readonly UnitSpec[],
  passed: ReadonlySet<string>,
  stages: StageProgress,
): NextStage | null {
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (passed.has(lesson.id)) continue;
      const done = stages[lesson.id] ?? [];
      const stage = lesson.stages.find((s) => !done.includes(s.stage)) ?? lesson.stages[0];
      return { unit, lesson, stage };
    }
  }
  return null;
}
