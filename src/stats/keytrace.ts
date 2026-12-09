import { expectedStep, type LessonState } from "../typing/learn/lesson-engine";
import type { TypingState } from "../typing/engine";
import { codeLineLengths, isUnitOnPace, type PaceRoundUnit } from "../typing/pace";
import type { WordsState } from "../typing/words-engine";
import type { EventExtra, TrainingEvent } from "./event";

/** One key that inserted something, as the typing run saw it. */
export type Stamp = {
  readonly at: number;
  /** Line (code) or word (text) the key belongs to. */
  readonly unit: number;
  readonly expected: string;
  readonly typed: string;
  readonly ok: boolean;
};

export type KeyTrace = readonly Stamp[];

/** The line of the target that holds position `pos`. */
function lineAt(target: string, pos: number): number {
  return target.slice(0, pos).split("\n").length - 1;
}

/** `trace` plus the keys that took a code run from `before` to `after`. */
export function traceCode(
  trace: KeyTrace,
  before: TypingState,
  after: TypingState,
  now: number,
): KeyTrace {
  const keys = after.keystrokes - before.keystrokes;
  if (keys <= 0) return trace;
  const pos = before.typed.length;
  const inserted = after.typed.slice(pos);
  if (keys === 1) {
    // One key, even when Enter also inserted the indentation.
    const expected = after.target.slice(pos, pos + inserted.length);
    const ok = after.correct - before.correct === 1;
    return [...trace, { at: now, unit: lineAt(after.target, pos), expected, typed: inserted, ok }];
  }
  const stamps = [...inserted].map((typed, k): Stamp => {
    const expected = after.target[pos + k] as string;
    return {
      at: now,
      unit: lineAt(after.target, pos + k),
      expected,
      typed,
      ok: typed === expected,
    };
  });
  return [...trace, ...stamps];
}

/** `trace` plus the keys that took a text run from `before` to `after`. */
export function traceText(
  trace: KeyTrace,
  before: WordsState,
  after: WordsState,
  now: number,
): KeyTrace {
  const keys = after.keystrokes - before.keystrokes;
  if (keys <= 0) return trace;
  const unit = before.current;
  const allRight = after.correctKeystrokes - before.correctKeystrokes === keys;
  if (after.current !== unit) {
    return [...trace, { at: now, unit, expected: " ", typed: " ", ok: allRight }];
  }
  const target = [...(before.words[unit] as string)];
  const done = [...(before.inputs[unit] ?? "")].length;
  const stamps = [...(after.inputs[unit] as string)].slice(done).map((typed, k): Stamp => {
    const expected = target[done + k] ?? "";
    return { at: now, unit, expected, typed, ok: allRight || typed === expected };
  });
  return [...trace, ...stamps];
}

/** `trace` plus the key that took a path lesson from `before` to `after` (ADR-T118-1). */
export function traceLesson(
  trace: KeyTrace,
  before: LessonState,
  after: LessonState,
  now: number,
): KeyTrace {
  if (after.keystrokes <= before.keystrokes) return trace;
  const pos = before.cursor;
  const expected = expectedStep(before);
  const unit = [...before.target.slice(0, pos)].filter((c) => c === " ").length;
  const ok = after.errors === before.errors;
  const typed = ok ? expected : (after.lastError as string);
  return [...trace, { at: now, unit, expected, typed, ok }];
}

type UnitSummary = {
  readonly unit: number;
  readonly ok: boolean;
  readonly timeMs: number;
  /** Number of stamps recorded for this unit. */
  readonly keys: number;
  /** Whether the unit ended with a space stamp (text mode). */
  readonly endedWithSpace: boolean;
  /** Gaps between a key and the one before it. */
  readonly iv: number[];
  /** `[expected, typed]` of every key that typed the wrong character. */
  readonly bad: string[][];
};

/** One summary per unit that has keys, by unit. */
function summarizeUnits(trace: KeyTrace): UnitSummary[] {
  const groups = new Map<number, number[]>();
  trace.forEach((stamp, index) => {
    const group = groups.get(stamp.unit);
    if (group === undefined) groups.set(stamp.unit, [index]);
    else group.push(index);
  });
  const units = [...groups.keys()].sort((a, b) => a - b);
  let previousEnd: number | null = null;
  return units.map((unit): UnitSummary => {
    const indexes = groups.get(unit) as number[];
    const stamps = indexes.map((i) => trace[i] as Stamp);
    const last = stamps[stamps.length - 1] as Stamp;
    const start = previousEnd ?? (stamps[0] as Stamp).at;
    previousEnd = last.at;
    return {
      unit,
      ok: stamps.every((s) => s.ok),
      timeMs: last.at - start,
      keys: stamps.length,
      endedWithSpace: last.typed === " ",
      iv: indexes
        .filter((i) => i > 0)
        .map((i) => (trace[i] as Stamp).at - (trace[i - 1] as Stamp).at),
      bad: stamps.filter((s) => !s.ok && s.expected !== s.typed).map((s) => [s.expected, s.typed]),
    };
  });
}

function textPaceUnit(u: UnitSummary, word: string): PaceRoundUnit {
  const wordLen = [...word].length;
  return {
    ok: u.ok,
    complete: u.endedWithSpace || u.keys >= wordLen,
    chars: wordLen + (u.endedWithSpace ? 1 : 0),
    timeMs: u.timeMs,
  };
}

function codePaceUnit(u: UnitSummary, lengths: readonly number[] | null): PaceRoundUnit {
  return { ok: u.ok, complete: true, chars: lengths?.[u.unit] ?? u.keys, timeMs: u.timeMs };
}

export type CodeMeta = {
  readonly at: number;
  /** The language. */
  readonly config: string;
  /** Knowledge component for the emitted events; defaults to `"line"` (T31 AC-5). */
  readonly kc?: string;
  readonly seed: number;
  readonly snippetId: string;
  /** Full snippet text, used to count typeable characters per line without auto-indent. */
  readonly text?: string;
  /** Target WPM active during the round (T29 AC-4). */
  readonly target?: number;
};

/** One event per typed line. */
export function codeEvents(trace: KeyTrace, meta: CodeMeta): TrainingEvent[] {
  const lengths = meta.text !== undefined ? codeLineLengths(meta.text) : null;
  return summarizeUnits(trace).map((u) => {
    const base: EventExtra = {
      seed: meta.seed,
      i: u.unit,
      snippet: meta.snippetId,
      iv: u.iv,
      bad: u.bad,
    };
    const extra: EventExtra =
      meta.target === undefined
        ? base
        : {
            ...base,
            target: meta.target,
            onPace: isUnitOnPace(codePaceUnit(u, lengths), meta.target),
          };
    return {
      at: meta.at,
      drill: "typing.code",
      config: meta.config,
      kc: meta.kc ?? "line",
      ok: u.ok,
      timeMs: u.timeMs,
      extra,
    };
  });
}

export type TextMeta = {
  readonly at: number;
  /** The `textConfigKey` of the options. */
  readonly config: string;
  readonly seed: number;
  readonly words: readonly string[];
  /** Target WPM active during the round (T29 AC-4). */
  readonly target?: number;
};

/** One event per typed word. */
export function textEvents(trace: KeyTrace, meta: TextMeta): TrainingEvent[] {
  return summarizeUnits(trace).map((u) => {
    const word = meta.words[u.unit] as string;
    const base: EventExtra = { seed: meta.seed, i: u.unit, w: word, iv: u.iv, bad: u.bad };
    let extra: EventExtra = base;
    if (meta.target !== undefined) {
      const unit = textPaceUnit(u, word);
      extra = {
        ...base,
        target: meta.target,
        onPace: unit.complete && isUnitOnPace(unit, meta.target),
      };
    }
    return {
      at: meta.at,
      drill: "typing.text",
      config: meta.config,
      kc: "word",
      ok: u.ok,
      timeMs: u.timeMs,
      extra,
    };
  });
}

/** One pace unit per typed word: right, complete, characters and time (ADR-T52-1). */
export function textPaceUnits(trace: KeyTrace, words: readonly string[]): PaceRoundUnit[] {
  return summarizeUnits(trace).map((u) => textPaceUnit(u, words[u.unit] as string));
}

/** One pace unit per typed line, counting typeable characters of `text` (ADR-T52-1). */
export function codePaceUnits(trace: KeyTrace, text: string): PaceRoundUnit[] {
  const lengths = codeLineLengths(text);
  return summarizeUnits(trace).map((u) => codePaceUnit(u, lengths));
}

export type LearnMeta = {
  readonly at: number;
  /** `<layout>|<lessonId>`. */
  readonly config: string;
  /** `typing.learn.<unit>`. */
  readonly kc: string;
  readonly seed: number;
  /** The lesson text: gives the whole word to a word left half typed. */
  readonly target?: string;
};

/** One event per typed word of a path lesson (ADR-T118-1). */
export function learnEvents(trace: KeyTrace, meta: LearnMeta): TrainingEvent[] {
  const groups = new Map<number, Stamp[]>();
  for (const stamp of trace) {
    const group = groups.get(stamp.unit);
    if (group === undefined) groups.set(stamp.unit, [stamp]);
    else group.push(stamp);
  }
  const last = trace[trace.length - 1];
  return summarizeUnits(trace).map((u): TrainingEvent => {
    const stamps = groups.get(u.unit) as Stamp[];
    // The word is what the right keys typed; a wrong last key adds its target.
    const chars = stamps.filter((s) => s.ok || s === last).map((s) => s.expected);
    const word = meta.target?.split(" ")[u.unit] ?? chars.join("").replace(/ $/, "");
    // Gaps inside the word only: the first key waits on the previous word.
    const iv = stamps.slice(1).map((s, k) => s.at - (stamps[k] as Stamp).at);
    return {
      at: meta.at,
      drill: "typing.learn",
      config: meta.config,
      kc: meta.kc,
      ok: u.ok,
      timeMs: u.timeMs,
      extra: { seed: meta.seed, i: u.unit, w: word, iv, bad: u.bad },
    };
  });
}
