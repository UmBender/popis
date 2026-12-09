import type { Problem } from "../core/problem";
import { DAY_MS, dayOf } from "../stats/summary";
import { ADAPTIVE_KEY } from "./adaptive";
import { COMPILE_KEY, COMPILE_RESULTS_KEY } from "./compile";
import { DAILY_KEY, QUOTA_NOTICE_KEY } from "./daily";
import { EVENTS_KEY } from "./events";
import { GDB_KEY, GDB_OUT_KEY, GDB_OUT_RESULTS_KEY, GDB_RESULTS_KEY } from "./gdb";
import { GDB_LEARN_KEY } from "./gdb-learn";
import { GOALS_KEY } from "./goals";
import { GUIDE_KEY } from "./guide";
import {
  HISTORY_KEY,
  isSessionRecord,
  memoryStore,
  SETTINGS_KEY,
  type SessionRecord,
} from "./history";
import { ICPC_KEY, ICPC_RESULTS_KEY } from "./icpc";
import type { KeyValueStore } from "./kv";
import { MIGRATED_KEY } from "./migrate";
import { NOTEBOOK_KEY } from "./notebook";
import { REGEX_KEY, REGEX_RESULTS_KEY } from "./regex";
import { REGEX_LEARN_KEY } from "./regex-learn";
import { REVIEW_CARDS_KEY } from "./review";
import { SHELL_KEY, SHELL_RESULTS_KEY } from "./shell";
import { SHELL_LEARN_KEY } from "./shell-learn";
import { STL_KEY, STL_RESULTS_KEY } from "./stl";
import { TEXT_TYPING_KEY, TEXT_TYPING_SETTINGS_KEY } from "./text-typing";
import { TYPING_KEY, TYPING_SETTINGS_KEY } from "./typing";
import { TYPING_PACE_KEY } from "./typing-pace";
import { VIM_EDIT_SETTINGS_KEY, VIM_KEY, VIM_SETTINGS_KEY } from "./vim";
import { TYPING_LEARN_KEY } from "./typing-learn";
import { VIM_LEARN_KEY } from "./vim-learn";
import { WA_KEY, WA_RESULTS_KEY } from "./wa";

export const PROFILE_PREFIX = "v1.";
export const PROFILE_FRAGMENT = "#perfil=";
export const PROFILE_SITE = "https://umbender.github.io/popis/";
export const PROFILE_URL_BUDGET = 6000;
export const DAILY_KEEP_DAYS = 60;

/** Same value as `SHELL_KEY` of `src/ui/shell/prefs.ts`; storage does not import the UI. */
const SHELL_PREFS_KEY = "popis.shell.v1";
/** Same value as `CONTESTS_KEY` of `src/contests/prefs.ts`. */
const CONTESTS_PREFS_KEY = "popis.contests";

/** The practice metrics a link carries (ADR-T58-1). */
export type Profile = {
  readonly app: "popis";
  readonly kind: "profile";
  readonly version: 1;
  readonly takenAt: number;
  /** One entry per storage key, with the value already read as JSON. */
  readonly data: Readonly<Record<string, unknown>>;
};

export interface DeflateCodec {
  /** `deflate-raw`. */
  deflate(bytes: Uint8Array): Promise<Uint8Array>;
  /** Rejects corrupt input. */
  inflate(bytes: Uint8Array): Promise<Uint8Array>;
}

/**
 * Reading the piped blob turns a corrupt input into a rejected promise, with
 * no writer left to reject on its own.
 */
async function pipe(bytes: Uint8Array, through: DecompressionStream): Promise<Uint8Array> {
  const piped = new Blob([bytes as Uint8Array<ArrayBuffer>]).stream().pipeThrough(through);
  return new Uint8Array(await new Response(piped).arrayBuffer());
}

/** The browser's compression streams. */
export const streamCodec: DeflateCodec = {
  deflate: (bytes) => pipe(bytes, new CompressionStream("deflate-raw")),
  inflate: (bytes) => pipe(bytes, new DecompressionStream("deflate-raw")),
};

/** Never cut by the slimming. */
export const KEPT_KEYS: readonly string[] = [
  SETTINGS_KEY,
  VIM_SETTINGS_KEY,
  VIM_EDIT_SETTINGS_KEY,
  TYPING_SETTINGS_KEY,
  TEXT_TYPING_SETTINGS_KEY,
  STL_KEY,
  REGEX_KEY,
  COMPILE_KEY,
  GDB_KEY,
  GDB_OUT_KEY,
  WA_KEY,
  ICPC_KEY,
  SHELL_KEY,
  SHELL_PREFS_KEY,
  GOALS_KEY,
  TYPING_PACE_KEY,
  ADAPTIVE_KEY,
];

/** Lists of rounds: items with a `finishedAt`. */
export const ROUND_KEYS: readonly string[] = [
  VIM_KEY,
  TYPING_KEY,
  TEXT_TYPING_KEY,
  STL_RESULTS_KEY,
  REGEX_RESULTS_KEY,
  COMPILE_RESULTS_KEY,
  GDB_RESULTS_KEY,
  GDB_OUT_RESULTS_KEY,
  WA_RESULTS_KEY,
  ICPC_RESULTS_KEY,
  SHELL_RESULTS_KEY,
  NOTEBOOK_KEY,
];

/** Every key a profile may carry. */
export const PROFILE_KEYS: readonly string[] = [
  ...KEPT_KEYS,
  HISTORY_KEY,
  DAILY_KEY,
  REVIEW_CARDS_KEY,
  ...ROUND_KEYS,
];

/** Known keys that stay out of a profile. */
export const EXCLUDED_KEYS: readonly string[] = [
  VIM_LEARN_KEY,
  SHELL_LEARN_KEY,
  GDB_LEARN_KEY,
  REGEX_LEARN_KEY,
  TYPING_LEARN_KEY,
  EVENTS_KEY,
  MIGRATED_KEY,
  QUOTA_NOTICE_KEY,
  GUIDE_KEY,
  CONTESTS_PREFS_KEY,
];

export type SlimResult =
  | { readonly ok: true; readonly profile: Profile; readonly url: string }
  | { readonly ok: false; readonly length: number; readonly budget: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function pickProfileData(
  values: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([key, value]) => value !== undefined && PROFILE_KEYS.includes(key),
    ),
  );
}

/** The envelope, with its fields in a fixed order; `data` goes as it is. */
function envelope(takenAt: number, data: Profile["data"]): Profile {
  return { app: "popis", kind: "profile", version: 1, takenAt, data };
}

export function makeProfile(values: Readonly<Record<string, unknown>>, takenAt: number): Profile {
  return envelope(takenAt, pickProfileData(values));
}

/** Bytes per `String.fromCharCode` call, well below the limit of arguments. */
const CHUNK = 0x8000;

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let at = 0; at < bytes.length; at += CHUNK) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(at, at + CHUNK)));
  }
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
}

/** Null when the text is not unpadded base64url. */
function fromBase64Url(text: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
  const binary = atob(text.replaceAll("-", "+").replaceAll("_", "/"));
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

export async function encodeProfile(profile: Profile, codec: DeflateCodec): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(profile));
  return PROFILE_PREFIX + toBase64Url(await codec.deflate(bytes));
}

/** The JSON of the packed bytes, or undefined when any layer is broken. */
async function unpack(packed: Uint8Array, codec: DeflateCodec): Promise<unknown> {
  try {
    const bytes = await codec.inflate(packed);
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    return undefined;
  }
}

export async function decodeProfile(text: string, codec: DeflateCodec): Promise<Profile | null> {
  if (!text.startsWith(PROFILE_PREFIX)) return null;
  const packed = fromBase64Url(text.slice(PROFILE_PREFIX.length));
  if (packed === null) return null;
  const value = await unpack(packed, codec);
  if (!isRecord(value)) return null;
  const { app, kind, version, takenAt, data } = value;
  if (app !== "popis" || kind !== "profile" || version !== 1) return null;
  if (!Number.isFinite(takenAt) || !isRecord(data)) return null;
  return makeProfile(data, takenAt as number);
}

export function profileUrl(encoded: string): string {
  return PROFILE_SITE + PROFILE_FRAGMENT + encoded;
}

/** The text after `#perfil=`, or null when the hash is something else. */
export function fragmentPayload(hash: string): string | null {
  return hash.startsWith(PROFILE_FRAGMENT) ? hash.slice(PROFILE_FRAGMENT.length) : null;
}

export function profileStore(profile: Profile): KeyValueStore {
  return memoryStore(
    Object.fromEntries(
      Object.entries(profile.data).map(([key, value]) => [key, JSON.stringify(value)]),
    ),
  );
}

export function sessionConfigId(session: SessionRecord): string {
  return `${session.mode}|${JSON.stringify(session.params)}|${String(session.durationMs)}`;
}

/**
 * The session with each attempt cut down to what the scores, the dashboard
 * and the Elo replay read. The cut problem is no longer a whole `Problem`:
 * it cannot be shown or replayed (ADR-T58-1).
 */
export function slimSession(session: SessionRecord): SessionRecord {
  const log = session.log.map(({ problem, outcome, timeMs, corrections }) => ({
    problem: { skill: problem.skill, seed: problem.seed } as Problem,
    outcome,
    timeMs,
    corrections,
  }));
  return { ...session, log };
}

type Data = Record<string, unknown>;

/** What the cuts need to know about a session or a round. */
type Dated = { readonly finishedAt: number };

const isRound = (value: unknown): boolean =>
  isRecord(value) && Number.isFinite(value["finishedAt"]);

const isDailyRow = (value: unknown): boolean => isRecord(value) && typeof value["day"] === "string";

/** The list of `key` after `prepare`, which only leaves lists behind. */
function listOf<T>(data: Data, key: string): readonly T[] {
  return (data[key] ?? []) as readonly T[];
}

/** Rewrites the list of `key`; a stored value that is not a list goes away. */
function mapList(data: Data, key: string, map: (items: unknown[]) => unknown[]): void {
  const value = data[key];
  if (value === undefined) return;
  if (Array.isArray(value)) data[key] = map(value);
  else delete data[key];
}

/** The profile data with the session logs slimmed and only well-formed list items. */
function prepare(values: Profile["data"]): Data {
  const data = pickProfileData(values);
  mapList(data, HISTORY_KEY, (items) => items.filter(isSessionRecord).map(slimSession));
  mapList(data, DAILY_KEY, (items) => items.filter(isDailyRow));
  for (const key of ROUND_KEYS) mapList(data, key, (items) => items.filter(isRound));
  return data;
}

/** An item that a cut may drop. */
type Slot = Dated & { readonly key: string; readonly index: number };

/**
 * The items of the lists of `keys` that may go, oldest first: all but the
 * newest of each group of each list. On equal times the later one in the
 * list counts as newer.
 */
function removable<T extends Dated>(
  data: Data,
  keys: readonly string[],
  groupOf: (item: T) => string,
): Slot[] {
  const slots = keys.flatMap((key) => {
    const items = listOf<T>(data, key);
    const newest = new Map<string, T>();
    for (const item of items) {
      const group = groupOf(item);
      if (item.finishedAt >= (newest.get(group)?.finishedAt ?? -Infinity)) newest.set(group, item);
    }
    const kept = new Set(newest.values());
    return items.flatMap((item, index) =>
      kept.has(item) ? [] : [{ key, index, finishedAt: item.finishedAt }],
    );
  });
  return slots.sort((a, b) => a.finishedAt - b.finishedAt);
}

/** `data` without the items of `slots`. */
function without(data: Data, slots: readonly Slot[]): Data {
  const next = { ...data };
  for (const key of new Set(slots.map((slot) => slot.key))) {
    const gone = new Set(slots.filter((slot) => slot.key === key).map((slot) => slot.index));
    next[key] = listOf(data, key).filter((_, index) => !gone.has(index));
  }
  return next;
}

/** One candidate profile with the link it makes. */
type Candidate = { readonly data: Data; readonly profile: Profile; readonly url: string };

export async function slimProfile(
  profile: Profile,
  codec: DeflateCodec,
  budget: number = PROFILE_URL_BUDGET,
): Promise<SlimResult> {
  const build = async (data: Data): Promise<Candidate> => {
    const slimmed = envelope(profile.takenAt, data);
    return { data, profile: slimmed, url: profileUrl(await encodeProfile(slimmed, codec)) };
  };
  const fits = (candidate: Candidate): boolean => candidate.url.length <= budget;
  const done = ({ profile: slimmed, url }: Candidate): SlimResult => ({
    ok: true,
    profile: slimmed,
    url,
  });

  /**
   * Drops as few of `slots` as it takes to fit, searching by halves. When
   * dropping all of them is not enough, returns that candidate.
   */
  const cut = async (from: Candidate, slots: readonly Slot[]): Promise<Candidate> => {
    let best = await build(without(from.data, slots));
    if (!fits(best)) return best;
    let tooFew = 0;
    let enough = slots.length;
    while (enough - tooFew > 1) {
      const middle = Math.floor((tooFew + enough) / 2);
      const candidate = await build(without(from.data, slots.slice(0, middle)));
      if (fits(candidate)) {
        best = candidate;
        enough = middle;
      } else tooFew = middle;
    }
    return best;
  };

  const oldestDay = dayOf(profile.takenAt - DAILY_KEEP_DAYS * DAY_MS);
  /** The cuts, in the order of ADR-T58-1. */
  const steps: readonly ((from: Candidate) => Promise<Candidate>)[] = [
    (from) => {
      const data = { ...from.data };
      delete data[REVIEW_CARDS_KEY];
      return build(data);
    },
    (from) => {
      const data = { ...from.data };
      mapList(data, DAILY_KEY, (rows) =>
        (rows as { day: string }[]).filter((row) => row.day >= oldestDay),
      );
      return build(data);
    },
    (from) => cut(from, removable(from.data, [HISTORY_KEY], sessionConfigId)),
    // One group per list: the newest round of each one stays.
    (from) =>
      cut(
        from,
        removable(from.data, ROUND_KEYS, () => ""),
      ),
  ];

  let current = await build(prepare(profile.data));
  for (const step of steps) {
    if (fits(current)) break;
    current = await step(current);
  }
  return fits(current) ? done(current) : { ok: false, length: current.url.length, budget };
}
