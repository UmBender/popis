import type { KeyboardLayout } from "../typing/learn/layouts";
import type { KeyValueStore } from "./history";

export const TYPING_LEARN_KEY = "popis.typing-learn";

/** Passed lesson ids per keyboard layout, plus the chosen layout (T117). */
export type TypingLearnProgress = {
  readonly layout: KeyboardLayout;
  readonly passed: Readonly<Record<KeyboardLayout, readonly string[]>>;
};

export function parseTypingLearn(_value: unknown): TypingLearnProgress {
  throw new Error("todo");
}

export function loadTypingLearn(_store: KeyValueStore): TypingLearnProgress {
  throw new Error("todo");
}

export function saveTypingLearn(_store: KeyValueStore, _progress: TypingLearnProgress): void {
  throw new Error("todo");
}

export function passTypingLesson(
  _store: KeyValueStore,
  _layout: KeyboardLayout,
  _lessonId: string,
): TypingLearnProgress {
  throw new Error("todo");
}

export function setTypingLearnLayout(
  _store: KeyValueStore,
  _layout: KeyboardLayout,
): TypingLearnProgress {
  throw new Error("todo");
}
