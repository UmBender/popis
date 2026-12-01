import { ADAPTIVE_KEY } from "./adaptive";
import { COMPILE_KEY, COMPILE_RESULTS_KEY } from "./compile";
import { DAILY_KEY, QUOTA_NOTICE_KEY } from "./daily";
import { EVENTS_KEY } from "./events";
import { GDB_KEY, GDB_OUT_KEY, GDB_OUT_RESULTS_KEY, GDB_RESULTS_KEY } from "./gdb";
import { GDB_LEARN_KEY } from "./gdb-learn";
import { GOALS_KEY } from "./goals";
import { GUIDE_KEY } from "./guide";
import { HISTORY_KEY, SETTINGS_KEY, type SessionRecord } from "./history";
import { ICPC_KEY, ICPC_RESULTS_KEY } from "./icpc";
import type { KeyValueStore } from "./kv";
import { MIGRATED_KEY } from "./migrate";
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

/** The browser's compression streams. */
export const streamCodec: DeflateCodec = {
  deflate: () => {
    throw new Error("todo");
  },
  inflate: () => {
    throw new Error("todo");
  },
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
  EVENTS_KEY,
  MIGRATED_KEY,
  QUOTA_NOTICE_KEY,
  GUIDE_KEY,
  CONTESTS_PREFS_KEY,
];

export type SlimResult =
  | { readonly ok: true; readonly profile: Profile; readonly url: string }
  | { readonly ok: false; readonly length: number; readonly budget: number };

export function pickProfileData(
  _values: Readonly<Record<string, unknown>>,
): Record<string, unknown> {
  throw new Error("todo");
}

export function makeProfile(
  _values: Readonly<Record<string, unknown>>,
  _takenAt: number,
): Profile {
  throw new Error("todo");
}

export function encodeProfile(_profile: Profile, _codec: DeflateCodec): Promise<string> {
  throw new Error("todo");
}

export function decodeProfile(_text: string, _codec: DeflateCodec): Promise<Profile | null> {
  throw new Error("todo");
}

export function profileUrl(_encoded: string): string {
  throw new Error("todo");
}

/** The text after `#perfil=`, or null when the hash is something else. */
export function fragmentPayload(_hash: string): string | null {
  throw new Error("todo");
}

export function profileStore(_profile: Profile): KeyValueStore {
  throw new Error("todo");
}

export function sessionConfigId(_session: SessionRecord): string {
  throw new Error("todo");
}

export function slimSession(_session: SessionRecord): SessionRecord {
  throw new Error("todo");
}

export function slimProfile(
  _profile: Profile,
  _codec: DeflateCodec,
  _budget: number = PROFILE_URL_BUDGET,
): Promise<SlimResult> {
  throw new Error("todo");
}
