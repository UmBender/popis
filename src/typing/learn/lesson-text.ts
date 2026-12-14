import { createRng, type Rng } from "../../core/rng";
import { wordList } from "../words";
import { STAGE_LENGTHS, type LessonSpec, type LessonStage } from "./curriculum";
import type { KeyboardLayout } from "./layouts";

const MIN_WORD_LETTERS = 15;
const MAX_WORD_LENGTH = 10;
const MIN_GROUP = 3;
const MAX_GROUP = 5;

const isLowerLetter = (ch: string): boolean => ch !== ch.toUpperCase();

/** Appends tokens separated by spaces until the text reaches the length. */
function build(next: () => string, targetLength: number): string {
  const tokens: string[] = [];
  let length = -1;
  while (length < targetLength) {
    const token = next();
    tokens.push(token);
    length += token.length + 1;
  }
  return tokens.join(" ");
}

function shuffled<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/**
 * Groups of keys. `focus` keys come from a shuffled deck, so every one of
 * them shows up; with `spare` keys, every fourth char is one of those.
 */
function groups(
  rng: Rng,
  focus: readonly string[],
  keys: readonly string[],
  limitFocus: boolean,
  targetLength: number,
): string {
  const spare = keys.filter((k) => !focus.includes(k));
  let deck: string[] = [];
  let typed = 0;
  const char = (): string => {
    const index = typed++;
    if (focus.length === 0) return rng.pick(keys);
    if (limitFocus) {
      if (spare.length > 0 && index % 4 === 3) return rng.pick(spare);
      if (deck.length === 0) deck = shuffled(rng, focus);
      return deck.pop()!;
    }
    if (deck.length === 0 && index < focus.length) deck = shuffled(rng, focus);
    return deck.pop() ?? rng.pick(keys);
  };
  return build(
    () => Array.from({ length: rng.int(MIN_GROUP, MAX_GROUP) }, char).join(""),
    targetLength,
  );
}

/** Deterministic lesson text from the seeded RNG (see the T116 & T131 specs). */
export function generateLesson(
  layout: KeyboardLayout,
  lesson: LessonSpec,
  seed: number,
  stage: LessonStage = 1,
): string {
  const rng = createRng(seed);
  const targetLength = STAGE_LENGTHS[stage];
  if (lesson.kind === "new-keys") {
    return groups(rng, lesson.focusKeys, lesson.keys, true, targetLength);
  }
  if (lesson.kind === "unit-test") {
    return groups(rng, lesson.focusKeys, lesson.keys, false, targetLength);
  }
  const seen = new Set(lesson.keys);
  if (lesson.keys.filter(isLowerLetter).length >= MIN_WORD_LETTERS) {
    const language = layout === "abnt2" ? "pt" : "en";
    const words = wordList(language, 1000).filter(
      (w) => w.length <= MAX_WORD_LENGTH && [...w].every((ch) => seen.has(ch)),
    );
    return build(() => rng.pick(words), targetLength);
  }
  return groups(rng, [], lesson.keys, false, targetLength);
}
