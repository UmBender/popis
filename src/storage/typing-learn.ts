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

function parsePassed(layout: KeyboardLayout, value: unknown): string[] {
  const list = Array.isArray(value) ? (value as unknown[]) : [];
  const wanted = new Set(list.filter((id): id is string => typeof id === "string"));
  return ORDER[layout].filter((id) => wanted.has(id));
}

/** Progress from parsed JSON; bad layouts, unknown ids and duplicates are dropped. */
export function parseTypingLearn(value: unknown): TypingLearnProgress {
  const raw = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  const passed =
    typeof raw["passed"] === "object" && raw["passed"] !== null
      ? (raw["passed"] as Record<string, unknown>)
      : {};
  return {
    layout: isLayout(raw["layout"]) ? raw["layout"] : DEFAULT_KEYBOARD_LAYOUT,
    passed: {
      abnt2: parsePassed("abnt2", passed["abnt2"]),
      us: parsePassed("us", passed["us"]),
    },
    stages: { abnt2: {}, us: {} },
  };
}

export function loadTypingLearn(store: KeyValueStore): TypingLearnProgress {
  return parseTypingLearn(readJson(store, TYPING_LEARN_KEY));
}

export function saveTypingLearn(store: KeyValueStore, progress: TypingLearnProgressInput): void {
  tryWriteJson(store, TYPING_LEARN_KEY, { version: 1, ...progress });
}

export function passTypingStage(
  _store: KeyValueStore,
  _layout: KeyboardLayout,
  _lessonId: string,
  _stage: LessonStage,
): TypingLearnProgress {
  throw new Error("todo");
}

export function passTypingLesson(
  store: KeyValueStore,
  layout: KeyboardLayout,
  lessonId: string,
): TypingLearnProgress {
  const current = loadTypingLearn(store);
  const next = parseTypingLearn({
    ...current,
    passed: { ...current.passed, [layout]: [...current.passed[layout], lessonId] },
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
