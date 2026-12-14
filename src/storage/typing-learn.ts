import { curriculum, type LessonStage, type UnitSpec } from "../typing/learn/curriculum";
import {
  DEFAULT_KEYBOARD_LAYOUT,
  KEYBOARD_LAYOUTS,
  type KeyboardLayout,
} from "../typing/learn/layouts";
import type { KeyValueStore } from "./history";
import { readJson, tryWriteJson } from "./kv";

export const TYPING_LEARN_KEY = "popis.typing-learn";
export const TYPING_LEARN_VERSION = 2;

export type TypingLearnStages = Readonly<Record<string, readonly LessonStage[]>>;

/** Passed lesson ids and per-stage progress per keyboard layout, plus chosen layout (T117, T131). */
export type TypingLearnProgress = {
  readonly layout: KeyboardLayout;
  readonly passed: Readonly<Record<KeyboardLayout, readonly string[]>>;
  readonly stages: Readonly<Record<KeyboardLayout, TypingLearnStages>>;
};

export type TypingLearnProgressInput = {
  readonly layout: KeyboardLayout;
  readonly passed: Readonly<Record<KeyboardLayout, readonly string[]>>;
  readonly stages?: Readonly<Record<KeyboardLayout, TypingLearnStages>>;
};

const lessonIds = (units: readonly UnitSpec[]): string[] =>
  units.flatMap((u) => u.lessons.map((l) => l.id));

const ORDER: Readonly<Record<KeyboardLayout, readonly string[]>> = {
  abnt2: lessonIds(curriculum("abnt2")),
  us: lessonIds(curriculum("us")),
};

const isLayout = (value: unknown): value is KeyboardLayout =>
  typeof value === "string" && (KEYBOARD_LAYOUTS as readonly string[]).includes(value);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isStage = (value: unknown): value is LessonStage => value === 1 || value === 2 || value === 3;

function parsePassed(layout: KeyboardLayout, value: unknown): string[] {
  const list = Array.isArray(value) ? (value as unknown[]) : [];
  const wanted = new Set(list.filter((id): id is string => typeof id === "string"));
  return ORDER[layout].filter((id) => wanted.has(id));
}

function parseLayoutStages(layout: KeyboardLayout, value: unknown): Record<string, LessonStage[]> {
  const raw = isRecord(value) ? value : {};
  const out: Record<string, LessonStage[]> = {};
  for (const id of ORDER[layout]) {
    const entry = raw[id];
    if (!Array.isArray(entry)) continue;
    const stages = Array.from(new Set(entry.filter(isStage))).sort((a, b) => a - b);
    if (stages.length > 0) out[id] = stages;
  }
  return out;
}

function stagesForIds(ids: readonly string[], stages: readonly LessonStage[]): TypingLearnStages {
  const out: Record<string, readonly LessonStage[]> = {};
  for (const id of ids) out[id] = [...stages];
  return out;
}

/** Progress from parsed JSON; migrates v1 passed lessons as stage 1 only (T131). */
export function parseTypingLearn(value: unknown): TypingLearnProgress {
  const raw = isRecord(value) ? value : {};
  const layout = isLayout(raw["layout"]) ? raw["layout"] : DEFAULT_KEYBOARD_LAYOUT;
  const passedRaw = isRecord(raw["passed"]) ? raw["passed"] : {};
  const stagesRaw = isRecord(raw["stages"]) ? raw["stages"] : null;

  if (raw["version"] === 1 && stagesRaw === null) {
    return {
      layout,
      passed: { abnt2: [], us: [] },
      stages: {
        abnt2: stagesForIds(parsePassed("abnt2", passedRaw["abnt2"]), [1]),
        us: stagesForIds(parsePassed("us", passedRaw["us"]), [1]),
      },
    };
  }

  if (stagesRaw === null) {
    const abnt2 = parsePassed("abnt2", passedRaw["abnt2"]);
    const us = parsePassed("us", passedRaw["us"]);
    return {
      layout,
      passed: { abnt2, us },
      stages: {
        abnt2: stagesForIds(abnt2, [1, 2, 3]),
        us: stagesForIds(us, [1, 2, 3]),
      },
    };
  }

  const abnt2Stages = parseLayoutStages("abnt2", stagesRaw["abnt2"]);
  const usStages = parseLayoutStages("us", stagesRaw["us"]);
  return {
    layout,
    passed: {
      abnt2: ORDER.abnt2.filter((id) => abnt2Stages[id]?.length === 3),
      us: ORDER.us.filter((id) => usStages[id]?.length === 3),
    },
    stages: { abnt2: abnt2Stages, us: usStages },
  };
}

export function loadTypingLearn(store: KeyValueStore): TypingLearnProgress {
  return parseTypingLearn(readJson(store, TYPING_LEARN_KEY));
}

function mergePassedIntoStages(
  layout: KeyboardLayout,
  passedIds: readonly string[],
  existing: TypingLearnStages | undefined,
): TypingLearnStages {
  const out: Record<string, readonly LessonStage[]> = { ...existing };
  for (const id of ORDER[layout]) {
    if (passedIds.includes(id) && out[id] === undefined) {
      out[id] = [1, 2, 3];
    }
  }
  return out;
}

export function saveTypingLearn(store: KeyValueStore, progress: TypingLearnProgressInput): void {
  const normalized = parseTypingLearn({
    version: TYPING_LEARN_VERSION,
    layout: progress.layout,
    passed: progress.passed,
    stages: {
      abnt2: mergePassedIntoStages("abnt2", progress.passed.abnt2, progress.stages?.abnt2),
      us: mergePassedIntoStages("us", progress.passed.us, progress.stages?.us),
    },
  });
  tryWriteJson(store, TYPING_LEARN_KEY, { version: TYPING_LEARN_VERSION, ...normalized });
}

export function passTypingStage(
  store: KeyValueStore,
  layout: KeyboardLayout,
  lessonId: string,
  stage: LessonStage,
): TypingLearnProgress {
  const current = loadTypingLearn(store);
  const existing = current.stages[layout][lessonId] ?? [];
  const next = parseTypingLearn({
    version: TYPING_LEARN_VERSION,
    layout: current.layout,
    passed: current.passed,
    stages: {
      ...current.stages,
      [layout]: {
        ...current.stages[layout],
        [lessonId]: [...existing, stage],
      },
    },
  });
  saveTypingLearn(store, next);
  return next;
}

export function passTypingLesson(
  store: KeyValueStore,
  layout: KeyboardLayout,
  lessonId: string,
): TypingLearnProgress {
  const current = loadTypingLearn(store);
  const next = parseTypingLearn({
    version: TYPING_LEARN_VERSION,
    layout: current.layout,
    passed: current.passed,
    stages: {
      ...current.stages,
      [layout]: {
        ...current.stages[layout],
        [lessonId]: [1, 2, 3],
      },
    },
  });
  saveTypingLearn(store, next);
  return next;
}

export function setTypingLearnLayout(
  store: KeyValueStore,
  layout: KeyboardLayout,
): TypingLearnProgress {
  const next = { ...loadTypingLearn(store), layout };
  saveTypingLearn(store, next);
  return next;
}
