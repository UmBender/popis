import type { Problem } from "../core/problem";
import { modeOfSkill, type ReviewItem } from "../gen/review";
import { isMode, MODES } from "../modes";
import type { Attempt } from "../session/engine";
import { mainCommand } from "../stats/derive";
import { kcTargetTimeMs } from "../stats/elo";
import type { TrainingEvent } from "../stats/event";
import {
  gradeAttempt,
  isDue,
  newCard,
  reviewCard,
  type FsrsCard,
  type Rating,
} from "../stats/fsrs";
import { sessionKc, type SessionItem } from "../gdb/bugs";
import type { GdbCommandItem } from "../gdb/cmd-drill";
import type { GdbOutputItem } from "../gdb/out-drill";
import type { GdbOutItemResult } from "../gdb/out-round";
import type { GdbItemResult } from "../gdb/round";
import { generateTarget } from "../vim/drills/target";
import { LEVELS, type Level } from "../vim/levels";
import type { Round } from "../vim/round";
import type { Pos } from "../vim/state";
import type { KeyValueStore, SessionRecord } from "./history";

export const REVIEW_CARDS_KEY = "popis.review-cards.v1";

/** At most this many legacy items, the most recent first. */
export const MAX_REVIEW_ITEMS = 50;

/** A right answer slower than this many times its skill's mean is reviewed (legacy T06). */
export const SLOW_FACTOR = 1.5;

const MAX_REVIEW_CARDS = 200;

export type CalcReviewCard = {
  readonly id: string;
  readonly kind: "calc";
  readonly item: ReviewItem;
  readonly skill: string;
  readonly prompt: string;
  readonly card: FsrsCard;
};

export type VimReviewCard = {
  readonly id: string;
  readonly kind: "vim-motion";
  readonly kc: string;
  readonly level: Level;
  readonly snippetId: string;
  readonly lines: readonly string[];
  readonly start: Pos;
  readonly target: Pos;
  readonly minimum: number;
  readonly solution: string;
  readonly label: string;
  readonly card: FsrsCard;
};

export type GdbCmdReviewCard = {
  readonly id: string;
  readonly kind: "gdb-cmd";
  readonly kc: string;
  readonly item: GdbCommandItem;
  readonly label: string;
  readonly card: FsrsCard;
};

export type GdbOutReviewCard = {
  readonly id: string;
  readonly kind: "gdb-out";
  readonly kc: string;
  readonly item: GdbOutputItem;
  readonly label: string;
  readonly card: FsrsCard;
};

export type GdbSessionReviewCard = {
  readonly id: string;
  readonly kind: "gdb-session";
  readonly kc: string;
  readonly item: SessionItem;
  readonly label: string;
  readonly card: FsrsCard;
};

/** One finished GDB item with the literal item that produced it (T28 AC-1). */
export type GdbReviewEntry<R, I> = { readonly result: R; readonly item: I };

export type GdbReviewCard = GdbCmdReviewCard | GdbOutReviewCard | GdbSessionReviewCard;

export type ReviewCard = CalcReviewCard | VimReviewCard | GdbReviewCard;

/** Mean time of the right answers of each skill in one session's log. */
function meanTimes(log: readonly Attempt[]): Map<string, number> {
  const totals = new Map<string, { sum: number; count: number }>();
  for (const { problem, outcome, timeMs } of log) {
    if (outcome !== "correct") continue;
    const total = totals.get(problem.skill) ?? { sum: 0, count: 0 };
    totals.set(problem.skill, { sum: total.sum + timeMs, count: total.count + 1 });
  }
  return new Map([...totals].map(([skill, { sum, count }]) => [skill, sum / count]));
}

/** Skipped, corrected or slow; the end-of-session timeout never counts. */
function needsReview(attempt: Attempt, means: ReadonlyMap<string, number>): boolean {
  switch (attempt.outcome) {
    case "timeout":
      return false;
    case "skipped":
      return true;
    case "correct": {
      const mean = means.get(attempt.problem.skill) as number;
      return attempt.corrections > 0 || attempt.timeMs > SLOW_FACTOR * mean;
    }
  }
}

/** The item that replays `problem`, or null when it no longer regenerates exactly. */
function itemOf(problem: Problem): ReviewItem | null {
  const mode = modeOfSkill(problem.skill);
  if (!isMode(mode) || mode === "review") return null;
  const spec = MODES[mode];
  const params = spec.parseSettings(problem.params);
  if (params === null || spec.validate(params as never).length > 0) return null;
  const again = spec.generator.generate(problem.seed, params as never);
  const same =
    again.skill === problem.skill &&
    again.prompt === problem.prompt &&
    again.answer === problem.answer;
  return same ? { mode, seed: problem.seed, params } : null;
}

function isAttempt(value: unknown): value is Attempt {
  const problem = (value as { problem?: Partial<Problem> } | null)?.problem;
  return (
    typeof problem === "object" &&
    problem !== null &&
    typeof problem.skill === "string" &&
    typeof problem.seed === "number"
  );
}

/**
 * Legacy T06 review selector, kept for compatibility and migration of existing
 * history into new FSRS cards (ADR-T24-1).
 */
export function reviewItems(history: readonly SessionRecord[]): ReviewItem[] {
  const items: ReviewItem[] = [];
  const seen = new Set<string>();
  for (const session of [...history].reverse()) {
    const log = session.log.filter(isAttempt);
    const means = meanTimes(log);
    for (const attempt of [...log].reverse()) {
      if (items.length === MAX_REVIEW_ITEMS) return items;
      const key = `${attempt.problem.skill}#${String(attempt.problem.seed)}`;
      if (seen.has(key) || !needsReview(attempt, means)) continue;
      seen.add(key);
      const item = itemOf(attempt.problem);
      if (item !== null) items.push(item);
    }
  }
  return items;
}

/** Human-readable description for a Vim motion card (e.g. 'chegar ao `(` com 2 teclas'). */
export function formatVimCardLabel(
  lines: readonly string[],
  target: Pos,
  solution: string,
  minimum: number,
): string {
  const ch = lines[target.line]?.[target.col] ?? "";
  const unit = minimum === 1 ? "tecla" : "teclas";
  if (ch.trim().length > 0) {
    return `chegar ao \`${ch}\` com ${String(minimum)} ${unit}`;
  }
  return `usar \`${solution}\` com ${String(minimum)} ${unit}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPos(value: unknown): value is Pos {
  return isRecord(value) && typeof value["line"] === "number" && typeof value["col"] === "number";
}

function isFsrsCard(value: unknown): value is FsrsCard {
  if (!isRecord(value)) return false;
  return (
    typeof value["stability"] === "number" &&
    typeof value["difficulty"] === "number" &&
    typeof value["dueAt"] === "number" &&
    (value["lastReviewAt"] === null || typeof value["lastReviewAt"] === "number") &&
    typeof value["reps"] === "number" &&
    typeof value["lapses"] === "number"
  );
}

function isReviewCard(value: unknown): value is ReviewCard {
  if (!isRecord(value) || typeof value["id"] !== "string" || !isFsrsCard(value["card"])) {
    return false;
  }
  if (value["kind"] === "calc") {
    const item = value["item"];
    return (
      isRecord(item) &&
      typeof item["mode"] === "string" &&
      typeof item["seed"] === "number" &&
      typeof value["skill"] === "string" &&
      typeof value["prompt"] === "string"
    );
  }
  if (value["kind"] === "vim-motion") {
    return (
      typeof value["kc"] === "string" &&
      LEVELS.includes(value["level"] as Level) &&
      typeof value["snippetId"] === "string" &&
      Array.isArray(value["lines"]) &&
      isPos(value["start"]) &&
      isPos(value["target"]) &&
      typeof value["minimum"] === "number" &&
      typeof value["solution"] === "string" &&
      typeof value["label"] === "string"
    );
  }
  if (
    value["kind"] === "gdb-cmd" ||
    value["kind"] === "gdb-out" ||
    value["kind"] === "gdb-session"
  ) {
    return (
      typeof value["kc"] === "string" &&
      typeof value["label"] === "string" &&
      isRecord(value["item"])
    );
  }
  return false;
}

function isByte(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= 255;
}

function isMapEntry(value: unknown): value is [unknown, unknown] {
  return Array.isArray(value) && value.length === 2;
}

function isRefId(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/** Finds objects referenced multiple times (including cycles like self-referential StructType). */
function collectShared(root: unknown): Map<object, number> {
  const seen = new Set<object>();
  const shared = new Map<object, number>();
  let nextId = 0;

  function visit(value: unknown): void {
    if (typeof value !== "object" || value === null || value instanceof Uint8Array) return;
    if (seen.has(value)) {
      if (!shared.has(value)) shared.set(value, nextId++);
      return;
    }
    seen.add(value);
    if (value instanceof Map) {
      for (const [k, v] of value.entries()) {
        visit(k);
        visit(v);
      }
      return;
    }
    if (Array.isArray(value)) {
      for (const elem of value) visit(elem);
      return;
    }
    for (const v of Object.values(value)) visit(v);
  }

  visit(root);
  return shared;
}

function encodeTaggedValue(root: unknown): unknown {
  const shared = collectShared(root);
  const emitted = new Set<number>();

  function encode(value: unknown): unknown {
    if (
      value === null ||
      typeof value === "boolean" ||
      typeof value === "number" ||
      typeof value === "string"
    ) {
      return value;
    }
    if (typeof value === "bigint") {
      return { __t: "bigint", v: value.toString() };
    }
    if (value instanceof Uint8Array) {
      return { __t: "u8", v: Array.from(value) };
    }
    if (typeof value !== "object") {
      return undefined;
    }

    const id = shared.get(value);
    if (id !== undefined) {
      if (emitted.has(id)) return { __t: "ref", v: id };
      emitted.add(id);
    }

    if (value instanceof Map) {
      const entries = [...value.entries()].map(([k, v]) => [encode(k), encode(v)]);
      return id === undefined ? { __t: "map", v: entries } : { __t: "map", id, v: entries };
    }
    if (Array.isArray(value)) {
      const items = value.map((elem) => {
        const encoded = encode(elem);
        return encoded === undefined ? null : encoded;
      });
      return id === undefined ? items : { __t: "arr", id, v: items };
    }
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      const encoded = encode(v);
      if (encoded !== undefined) obj[k] = encoded;
    }
    return id === undefined ? obj : { __t: "obj", id, v: obj };
  }

  return encode(root);
}

function decodeTaggedValue(raw: unknown): unknown {
  const refs = new Map<number, unknown>();

  function decode(value: unknown): unknown {
    if (Array.isArray(value)) {
      return value.map(decode);
    }
    if (!isRecord(value)) return value;

    const tag = value["__t"];
    if (typeof tag === "string") {
      const payload = value["v"];
      const id = value["id"];
      const keyCount = Object.keys(value).length;

      if (
        tag === "bigint" &&
        keyCount === 2 &&
        typeof payload === "string" &&
        /^-?\d+$/.test(payload)
      ) {
        return BigInt(payload);
      }
      if (tag === "u8" && keyCount === 2 && Array.isArray(payload) && payload.every(isByte)) {
        return Uint8Array.from(payload);
      }
      if (tag === "ref" && keyCount === 2 && isRefId(payload) && refs.has(payload)) {
        return refs.get(payload);
      }
      if (
        tag === "map" &&
        ((keyCount === 2 && id === undefined) || (keyCount === 3 && isRefId(id))) &&
        Array.isArray(payload) &&
        payload.every(isMapEntry)
      ) {
        const map = new Map<unknown, unknown>();
        if (typeof id === "number") refs.set(id, map);
        for (const [k, v] of payload) {
          map.set(decode(k), decode(v));
        }
        return map;
      }
      if (tag === "arr" && keyCount === 3 && isRefId(id) && Array.isArray(payload)) {
        const arr: unknown[] = [];
        refs.set(id, arr);
        for (const elem of payload) arr.push(decode(elem));
        return arr;
      }
      if (tag === "obj" && keyCount === 3 && isRefId(id) && isRecord(payload)) {
        const obj: Record<string, unknown> = {};
        refs.set(id, obj);
        for (const [k, v] of Object.entries(payload)) {
          obj[k] = decode(v);
        }
        return obj;
      }
    }

    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = decode(v);
    }
    return out;
  }

  return decode(raw);
}

function readReviewJson(store: KeyValueStore): unknown {
  try {
    const raw = store.getItem(REVIEW_CARDS_KEY);
    return raw === null ? undefined : decodeTaggedValue(JSON.parse(raw) as unknown);
  } catch {
    return undefined;
  }
}

function writeReviewJson(store: KeyValueStore, cards: readonly ReviewCard[]): void {
  try {
    store.setItem(REVIEW_CARDS_KEY, JSON.stringify(encodeTaggedValue(cards)));
  } catch {
    // Ignore storage quota or serialization errors just like tryWriteJson.
  }
}

/** An output card's label is only its command: older ones carried the answer (T127 AC-2). */
function withCommandLabel(card: ReviewCard): ReviewCard {
  if (card.kind !== "gdb-out") return card;
  const command: unknown = card.item.command;
  if (typeof command !== "string" || card.label === command) return card;
  return { ...card, label: command };
}

/** Loads the deck, storing it again when a card had to be migrated. */
export function loadReviewCards(store: KeyValueStore): ReviewCard[] {
  const raw = readReviewJson(store);
  const stored = Array.isArray(raw) ? raw.filter(isReviewCard) : [];
  const cards = stored.map(withCommandLabel);
  if (cards.some((card, idx) => card !== stored[idx])) saveReviewCards(store, cards);
  return cards;
}

export function saveReviewCards(store: KeyValueStore, cards: readonly ReviewCard[]): void {
  writeReviewJson(store, cards.slice(-MAX_REVIEW_CARDS));
}

export function dueReviewCards(cards: readonly ReviewCard[], now: number): ReviewCard[] {
  return cards.filter((c) => isDue(c.card, now)).sort((a, b) => a.card.dueAt - b.card.dueAt);
}

/**
 * Loads the FSRS deck and migrates any legacy review items from `history` that
 * are not yet in the deck into new due cards (AC-3).
 */
export function syncReviewDeck(
  store: KeyValueStore,
  history: readonly SessionRecord[],
  now: number,
): ReviewCard[] {
  const cards = loadReviewCards(store);
  const seen = new Set(cards.map((c) => c.id));
  let changed = false;

  for (const item of reviewItems(history)) {
    const problem = MODES[item.mode as Exclude<keyof typeof MODES, "review">].generator.generate(
      item.seed,
      item.params as never,
    );
    const id = `${problem.skill}#${String(problem.seed)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    cards.push({
      id,
      kind: "calc",
      item,
      skill: problem.skill,
      prompt: problem.prompt,
      card: newCard(now),
    });
    changed = true;
  }

  if (changed) saveReviewCards(store, cards);
  return cards;
}

/**
 * Updates the FSRS deck after a calculation/review session:
 * - in a review session, every answered/skipped card is graded 1–4 and rescheduled;
 * - in a normal session, skipped/corrected/slow problems become new due cards (or
 *   update an existing card).
 */
export function recordSessionReview(
  store: KeyValueStore,
  session: SessionRecord,
  allEvents: readonly TrainingEvent[],
  now: number,
): ReviewCard[] {
  const cards = loadReviewCards(store);
  const byId = new Map(cards.map((c, idx) => [c.id, idx] as const));
  const means = meanTimes(session.log.filter(isAttempt));
  let changed = false;

  for (const attempt of session.log.filter(isAttempt)) {
    if (attempt.outcome === "timeout") continue;
    const id = `${attempt.problem.skill}#${String(attempt.problem.seed)}`;
    const medianMs = kcTargetTimeMs(allEvents, attempt.problem.skill, now);
    const rating = gradeAttempt({
      ok: attempt.outcome === "correct",
      corrections: attempt.corrections,
      timeMs: attempt.timeMs,
      medianMs,
    });
    const existingIdx = byId.get(id);

    if (session.mode === "review" && existingIdx !== undefined) {
      const existing = cards[existingIdx]!;
      cards[existingIdx] = { ...existing, card: reviewCard(existing.card, rating, now) };
      changed = true;
      continue;
    }

    const slow =
      medianMs !== null ? attempt.timeMs > medianMs * SLOW_FACTOR : needsReview(attempt, means);
    const shouldAdd = attempt.outcome === "skipped" || attempt.corrections > 0 || slow;
    if (!shouldAdd) continue;

    if (existingIdx !== undefined) {
      const existing = cards[existingIdx]!;
      cards[existingIdx] = { ...existing, card: reviewCard(existing.card, rating, now) };
      changed = true;
    } else {
      const item = itemOf(attempt.problem);
      if (item === null) continue;
      byId.set(id, cards.length);
      cards.push({
        id,
        kind: "calc",
        item,
        skill: attempt.problem.skill,
        prompt: attempt.problem.prompt,
        card: newCard(now),
      });
      changed = true;
    }
  }

  if (changed) saveReviewCards(store, cards);
  return cards;
}

/**
 * Adds or updates FSRS cards for failed or inefficient Vim motion commands (AC-3).
 */
export function recordVimMotionReview(
  store: KeyValueStore,
  round: Pick<Round, "config" | "results">,
  allEvents: readonly TrainingEvent[],
  now: number,
): ReviewCard[] {
  const cards = loadReviewCards(store);
  const byId = new Map(cards.map((c, idx) => [c.id, idx] as const));
  let changed = false;

  for (const r of round.results) {
    const kc = mainCommand(r.solution);
    const medianMs = kcTargetTimeMs(allEvents, kc, now);
    const inefficient = r.keys > Math.max(r.minimum + 2, Math.ceil(r.minimum * 1.5));
    const slow = medianMs !== null && r.timeMs > medianMs * SLOW_FACTOR;
    if (!r.skipped && !inefficient && !slow) continue;

    const id = `vim.motion#${r.snippetId}#${String(r.seed)}`;
    const existingIdx = byId.get(id);
    if (existingIdx !== undefined) {
      const rating = gradeAttempt({
        ok: !r.skipped,
        corrections: inefficient ? 1 : 0,
        timeMs: r.timeMs,
        medianMs,
      });
      const existing = cards[existingIdx]!;
      cards[existingIdx] = { ...existing, card: reviewCard(existing.card, rating, now) };
      changed = true;
    } else {
      const t = generateTarget(round.config.seed, r.index, round.config.level);
      byId.set(id, cards.length);
      cards.push({
        id,
        kind: "vim-motion",
        kc,
        level: t.level,
        snippetId: t.snippetId,
        lines: t.lines,
        start: t.start,
        target: t.target,
        minimum: t.minimum,
        solution: t.solution,
        label: formatVimCardLabel(t.lines, t.target, t.solution, t.minimum),
        card: newCard(now),
      });
      changed = true;
    }
  }

  if (changed) saveReviewCards(store, cards);
  return cards;
}

/** Grades one reviewed Vim card and reschedules it with FSRS. */
export function reviewVimCardAttempt(
  store: KeyValueStore,
  cardId: string,
  rating: Rating,
  now: number,
): ReviewCard[] {
  const cards = loadReviewCards(store);
  const idx = cards.findIndex((c) => c.id === cardId);
  if (idx < 0) return cards;
  const target = cards[idx]!;
  cards[idx] = { ...target, card: reviewCard(target.card, rating, now) };
  saveReviewCards(store, cards);
  return cards;
}

/** One GDB item that finished, ready to reschedule its card or to create it. */
type GdbAttempt = {
  readonly card: Omit<GdbReviewCard, "card">;
  readonly create: boolean;
  readonly ok: boolean;
  readonly timeMs: number;
  readonly medianMs: number | null;
};

/** Reschedules the cards that already exist and creates the ones that need review. */
function applyGdbAttempts(
  store: KeyValueStore,
  attempts: readonly GdbAttempt[],
  now: number,
): ReviewCard[] {
  const cards = loadReviewCards(store);
  const byId = new Map(cards.map((c, idx) => [c.id, idx] as const));
  let changed = false;

  for (const { card, create, ok, timeMs, medianMs } of attempts) {
    const existingIdx = byId.get(card.id);
    if (existingIdx !== undefined) {
      const rating = gradeAttempt({ ok, corrections: 0, timeMs, medianMs });
      const existing = cards[existingIdx]!;
      cards[existingIdx] = { ...existing, card: reviewCard(existing.card, rating, now) };
    } else if (create) {
      byId.set(card.id, cards.length);
      cards.push({ ...card, card: newCard(now) } as ReviewCard);
    } else {
      continue;
    }
    changed = true;
  }

  if (changed) saveReviewCards(store, cards);
  return cards;
}

/** Adds or reschedules cards for wrong, skipped or slow GDB commands (T28 AC-1). */
export function recordGdbCommandReview(
  store: KeyValueStore,
  entries: readonly GdbReviewEntry<GdbItemResult, GdbCommandItem>[],
  allEvents: readonly TrainingEvent[],
  now: number,
): ReviewCard[] {
  const attempts = entries.map(({ result, item }): GdbAttempt => {
    const medianMs = kcTargetTimeMs(allEvents, item.kc, now);
    const ok = result.ok && !result.skipped;
    const slow = medianMs !== null && result.timeMs > medianMs * SLOW_FACTOR;
    return {
      card: {
        id: `gdb.cmd#${String(item.seed)}#${String(item.index)}`,
        kind: "gdb-cmd",
        kc: item.kc,
        item,
        label: item.prompt,
      },
      create: !ok || slow,
      ok,
      timeMs: result.timeMs,
      medianMs,
    };
  });
  return applyGdbAttempts(store, attempts, now);
}

/** Adds or reschedules cards for wrong or skipped GDB output values (T28 AC-1). */
export function recordGdbOutputReview(
  store: KeyValueStore,
  entries: readonly GdbReviewEntry<GdbOutItemResult, GdbOutputItem>[],
  now: number,
): ReviewCard[] {
  const attempts = entries.map(({ result, item }): GdbAttempt => {
    const ok = result.ok && !result.skipped;
    return {
      card: {
        id: `gdb.out#${String(item.seed)}#${String(item.index)}`,
        kind: "gdb-out",
        kc: item.kc,
        item,
        label: item.command,
      },
      create: !ok,
      ok,
      timeMs: result.timeMs,
      medianMs: null,
    };
  });
  return applyGdbAttempts(store, attempts, now);
}

/** Adds a card for a failed GDB session, or reschedules its existing card (T28 AC-1). */
export function recordGdbSessionReview(
  store: KeyValueStore,
  item: SessionItem,
  correct: boolean,
  timeMs: number,
  now: number,
): ReviewCard[] {
  const attempt: GdbAttempt = {
    card: {
      id: `gdb.session#${item.id}`,
      kind: "gdb-session",
      kc: sessionKc(item.bug),
      item,
      label: item.title,
    },
    create: !correct,
    ok: correct,
    timeMs,
    medianMs: null,
  };
  return applyGdbAttempts(store, [attempt], now);
}
