import { createRng, type Rng } from "../../core/rng";
import { wordList } from "../words";
import { STAGE_LENGTHS, type LessonSpec, type LessonStage } from "./curriculum";
import { fingerFor, type KeyboardLayout } from "./layouts";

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

const HOMING_RETURN_PATTERNS = [
  "fgf",
  "jhj",
  "fgfg",
  "jhjh",
  "frf",
  "ftf",
  "jyj",
  "juj",
  "kik",
  "lol",
  "sws",
  "ded",
  "aqa",
  "fvf",
  "fbf",
  "jnj",
  "jmj",
] as const;

const FINGER_ISOLATION_PATTERNS = [
  "aqaza",
  "swsx",
  "dedc",
  "frfv",
  "ftgb",
  "jujm",
  "jyhn",
  "kik,",
  "lol.",
  "pçp",
  "p;p",
  "pçp/",
  "p;p/",
] as const;

const CENTER_SPLIT_PATTERNS = [
  "gh",
  "hg",
  "fghj",
  "jhgf",
  "ty",
  "yt",
  "bn",
  "nb",
  "fytj",
  "jgtf",
  "tygh",
  "bnhg",
] as const;

const SAME_FINGER_BIGRAM_PATTERNS = [
  "de",
  "ed",
  "ju",
  "uj",
  "my",
  "ym",
  "ki",
  "ik",
  "lo",
  "ol",
  "sw",
  "ws",
  "un",
  "nu",
  "fv",
  "vf",
  "fb",
  "bf",
  "jn",
  "nj",
  "jm",
  "mj",
  "dc",
  "cd",
  "sx",
  "xs",
  "az",
  "za",
  "k,",
  ",k",
  "l.",
  ".l",
  "rf",
  "fr",
  "tg",
  "gt",
] as const;

function patternDrill(
  rng: Rng,
  patterns: readonly string[],
  focusKeys: readonly string[],
  keys: readonly string[],
  targetLength: number,
): string {
  const seen = new Set(keys);
  const valid = patterns.filter((p) => [...p].every((ch) => seen.has(ch)));
  const uncovered = new Set(focusKeys);
  const cover: string[] = [];
  for (const p of shuffled(rng, valid)) {
    if ([...p].some((ch) => uncovered.has(ch))) {
      cover.push(p);
      for (const ch of p) uncovered.delete(ch);
    }
  }

  const queue = shuffled(rng, cover);
  let deck: string[] = [];
  return build(() => {
    if (queue.length > 0) return queue.pop()!;
    if (deck.length === 0) deck = shuffled(rng, valid);
    return deck.pop()!;
  }, targetLength);
}

function anchorHoldDrill(
  rng: Rng,
  layout: KeyboardLayout,
  lesson: LessonSpec,
  targetLength: number,
): string {
  const anchor = lesson.anchorKey!;
  const expectedSide = fingerFor(layout, anchor)!.startsWith("left-") ? "right-" : "left-";
  const pool = lesson.keys.filter(
    (ch) => ch !== anchor && fingerFor(layout, ch)!.startsWith(expectedSide),
  );
  const focus = lesson.focusKeys.filter(
    (ch) => ch !== anchor && fingerFor(layout, ch)!.startsWith(expectedSide),
  );
  return groups(rng, focus, pool, true, targetLength);
}

function blindHomingResetDrill(
  rng: Rng,
  layout: KeyboardLayout,
  lesson: LessonSpec,
  targetLength: number,
): string {
  const seen = new Set(lesson.keys);
  const homePool = (layout === "abnt2" ? [..."fjdkslaç"] : [..."fjdksla;"]).filter((ch) =>
    seen.has(ch),
  );
  const focus = lesson.focusKeys;
  const focusRef = { deck: shuffled(rng, focus) };
  const homeRef = { deck: shuffled(rng, homePool) };
  let index = 0;

  const nextChar = (source: readonly string[], deckRef: { deck: string[] }): string => {
    if (deckRef.deck.length === 0) deckRef.deck = shuffled(rng, source);
    return deckRef.deck.pop()!;
  };

  return build(() => {
    const isReach = index++ % 2 === 0;
    const len = isReach ? 3 : rng.int(2, 3);
    const chars: string[] = [];
    for (let i = 0; i < len; i++) {
      chars.push(isReach ? nextChar(focus, focusRef) : nextChar(homePool, homeRef));
    }
    return chars.join("");
  }, targetLength);
}

function oppositeShiftDrill(
  rng: Rng,
  layout: KeyboardLayout,
  lesson: LessonSpec,
  targetLength: number,
): string {
  const leftShifted = lesson.focusKeys.filter((ch) => fingerFor(layout, ch)!.startsWith("left-"));
  const rightShifted = lesson.focusKeys.filter((ch) => fingerFor(layout, ch)!.startsWith("right-"));
  const lowerPool = lesson.keys.filter(isLowerLetter);
  let leftDeck = shuffled(rng, leftShifted);
  let rightDeck = shuffled(rng, rightShifted);

  const draw = (isLeft: boolean): string => {
    if (isLeft) {
      if (leftDeck.length === 0) leftDeck = shuffled(rng, leftShifted);
      return leftDeck.pop()!;
    }
    if (rightDeck.length === 0) rightDeck = shuffled(rng, rightShifted);
    return rightDeck.pop()!;
  };

  return build(() => `${draw(true)}${rng.pick(lowerPool)}${draw(false)}`, targetLength);
}

/** Deterministic lesson text from the seeded RNG (see the T116, T131 & T134 specs). */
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
  if (lesson.kind === "anchor-hold") {
    return anchorHoldDrill(rng, layout, lesson, targetLength);
  }
  if (lesson.kind === "homing-return") {
    return patternDrill(rng, HOMING_RETURN_PATTERNS, lesson.focusKeys, lesson.keys, targetLength);
  }
  if (lesson.kind === "finger-isolation") {
    return patternDrill(
      rng,
      FINGER_ISOLATION_PATTERNS,
      lesson.focusKeys,
      lesson.keys,
      targetLength,
    );
  }
  if (lesson.kind === "center-split") {
    return patternDrill(rng, CENTER_SPLIT_PATTERNS, lesson.focusKeys, lesson.keys, targetLength);
  }
  if (lesson.kind === "same-finger-bigram") {
    return patternDrill(
      rng,
      SAME_FINGER_BIGRAM_PATTERNS,
      lesson.focusKeys,
      lesson.keys,
      targetLength,
    );
  }
  if (lesson.kind === "blind-homing-reset") {
    return blindHomingResetDrill(rng, layout, lesson, targetLength);
  }
  if (lesson.kind === "opposite-shift") {
    return oppositeShiftDrill(rng, layout, lesson, targetLength);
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
