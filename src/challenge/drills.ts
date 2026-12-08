// Per-drill adapters of the challenge (ADR-T93-1): pure, no DOM.
import { generateCompileItem } from "../compile/drill";
import { deriveSeed } from "../core/rng";
import type { JsonValue } from "../core/problem";
import { DURATIONS_S } from "../session/engine";
import { MODES, type Mode } from "../modes";
import { generateCommandItemForLevel } from "../gdb/cmd-levels";
import { generateOutputItemForLevel } from "../gdb/out-levels";
import { generateShellItemForLevel } from "../shell/levels";
import { generateRegexItemForLevel } from "../regex/levels";
import { generateEditForLevel } from "../vim/drills/edit";
import { generateTarget } from "../vim/drills/target";
import { generateCodeSnippet } from "../typing/codegen";
import { initialWords, parseTextSettings, textConfigLabel, timeLimitMs } from "../typing/text";
import { LANGUAGES } from "../typing/corpus";
import { generateStlItem } from "../stl/drill";
import { generateIcpcItem } from "../icpc/drill";
import { generateWaItem } from "../wa/drill";
import {
  DEFAULT_GDB_OUT_SETTINGS,
  DEFAULT_GDB_SETTINGS,
  GDB_KEY,
  GDB_OUT_KEY,
  GDB_OUT_RESULTS_KEY,
  GDB_RESULTS_KEY,
  parseGdbOutSettings,
  parseGdbSettings,
} from "../storage/gdb";
import {
  DEFAULT_SHELL_SETTINGS,
  parseShellSettings,
  SHELL_KEY,
  SHELL_RESULTS_KEY,
} from "../storage/shell";
import {
  DEFAULT_REGEX_SETTINGS,
  parseRegexSettings,
  REGEX_KEY,
  REGEX_RESULTS_KEY,
} from "../storage/regex";
import {
  DEFAULT_VIM_EDIT_SETTINGS,
  DEFAULT_VIM_SETTINGS,
  parseVimEditSettings,
  parseVimSettings,
  VIM_EDIT_SETTINGS_KEY,
  VIM_KEY,
  VIM_SETTINGS_KEY,
} from "../storage/vim";
import {
  COMPILE_KEY,
  COMPILE_RESULTS_KEY,
  DEFAULT_COMPILE_SETTINGS,
  parseCompileSettings,
} from "../storage/compile";
import { DEFAULT_WA_SETTINGS, parseWaSettings, WA_KEY, WA_RESULTS_KEY } from "../storage/wa";
import { DEFAULT_STL_SETTINGS, parseStlSettings, STL_KEY, STL_RESULTS_KEY } from "../storage/stl";
import {
  DEFAULT_ICPC_SETTINGS,
  ICPC_KEY,
  ICPC_RESULTS_KEY,
  parseIcpcSettings,
} from "../storage/icpc";
import { TYPING_KEY, TYPING_SETTINGS_KEY } from "../storage/typing";
import { TEXT_TYPING_KEY, TEXT_TYPING_SETTINGS_KEY } from "../storage/text-typing";
import { DEFAULT_TEXT_SETTINGS } from "../typing/text";
import { CHALLENGE_DRILLS, type ChallengeDrillId } from "./types";

type Record_ = Record<string, unknown>;

function asRecord(raw: unknown): Record_ | null {
  return typeof raw === "object" && raw !== null && !Array.isArray(raw) ? (raw as Record_) : null;
}

const json = (value: unknown): JsonValue => value as JsonValue;

const secondsLabel = (s: number): string =>
  s % 60 === 0 ? `${String(s / 60)} min` : `${String(s)} s`;
const levelLabel = (level: unknown): string => (level === "all" ? "Todos" : `N${String(level)}`);

/** The saved record of a finished round, summarized as a score. */
export type RoundScore = { readonly score: number; readonly detail: string };

type Adapter = {
  readonly defaults: JsonValue;
  /** Normalized config from a plain object, or null. */
  readonly parse: (raw: Record_) => JsonValue | null;
  readonly prompts: (config: JsonValue, seed: number, k: number) => readonly string[];
  readonly durationMs: (config: JsonValue) => number;
  readonly label: (config: JsonValue) => string;
};

/** Where a drill's screen keeps its settings and results (for the challenge round). */
export type ChallengeStorage = {
  /** Key of the settings the screen reads when it opens. */
  readonly settingsKey: string;
  /** The value stored at `settingsKey` for the config. */
  readonly stored: (config: JsonValue) => JsonValue;
  /** Key whose appended array holds the finished round. */
  readonly resultKey: string;
  /** The round's score from its saved record, or null when not a result. */
  readonly scoreOf: (record: unknown) => RoundScore | null;
};

const num = (record: Record_, key: string): number => {
  const value = record[key];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
};

/** `correct/(correct+wrong+skipped)`. */
function correctScore(record: unknown): RoundScore | null {
  const r = asRecord(record);
  if (r === null) return null;
  const correct = num(r, "correct");
  const total = correct + num(r, "wrong") + num(r, "skipped");
  return { score: correct, detail: `${String(correct)}/${String(total)}` };
}

function reachedScore(record: unknown): RoundScore | null {
  const r = asRecord(record);
  if (r === null) return null;
  const reached = num(r, "reached");
  return { score: reached, detail: `${String(reached)}/${String(reached + num(r, "skipped"))}` };
}

function wpmScore(record: unknown): RoundScore | null {
  const r = asRecord(record);
  if (r === null) return null;
  return {
    score: Math.round(num(r, "wpm")),
    detail: `${String(Math.round(num(r, "accuracy") * 100))}%`,
  };
}

const items = <T>(k: number, make: (index: number) => T): readonly string[] =>
  Array.from({ length: k }, (_, i) =>
    JSON.stringify(make(i), (_key, v: unknown) => (typeof v === "bigint" ? v.toString() : v)),
  );

const field = (config: JsonValue, key: string): unknown => asRecord(config)?.[key];

// --- Calculation modes: the config is the mode's settings plus `durationS`.

function calcAdapter(mode: Mode): Adapter {
  const spec = MODES[mode] as unknown as {
    defaults: JsonValue;
    parseSettings: (value: unknown) => JsonValue | null;
    generator: { generate: (seed: number, params: unknown) => { prompt: string } };
  };
  const paramsOf = (config: JsonValue): JsonValue => {
    const { durationS: _durationS, ...params } = asRecord(config) ?? {};
    void _durationS;
    return json(params);
  };
  return {
    defaults: json({ ...(asRecord(spec.defaults) ?? {}), durationS: 120 }),
    parse: (raw) => {
      const durationS = raw["durationS"];
      if (typeof durationS !== "number" || !DURATIONS_S.includes(durationS)) return null;
      const params = spec.parseSettings(raw);
      return params === null ? null : json({ ...(asRecord(params) ?? {}), durationS });
    },
    prompts: (config, seed, k) =>
      Array.from(
        { length: k },
        (_, i) => spec.generator.generate(deriveSeed(seed, i), paramsOf(config)).prompt,
      ),
    durationMs: (config) => (Number(field(config, "durationS")) || 120) * 1000,
    label: (config) => secondsLabel(Number(field(config, "durationS")) || 120),
  };
}

const levelDuration = (config: JsonValue): number =>
  (Number(field(config, "durationS")) || 60) * 1000;

const levelCfgLabel = (config: JsonValue): string =>
  `${secondsLabel(Number(field(config, "durationS")) || 60)} · ${levelLabel(field(config, "level"))}`;

type Selection = Parameters<typeof generateTarget>[2];
type EditSel = Parameters<typeof generateEditForLevel>[2];
type GdbSel = Parameters<typeof generateCommandItemForLevel>[2];
type GdbOutSel = Parameters<typeof generateOutputItemForLevel>[2];
type ShellSel = Parameters<typeof generateShellItemForLevel>[2];
type RegexSel = Parameters<typeof generateRegexItemForLevel>[3];
type StlSel = Parameters<typeof generateStlItem>[2];

const TYPING_MS = 60_000;
const WA_MS = 120_000;

const ADAPTERS: Readonly<Record<ChallengeDrillId, Adapter>> = {
  arithmetic: calcAdapter("arithmetic"),
  factoring: calcAdapter("factoring"),
  division: calcAdapter("division"),
  algebra: calcAdapter("algebra"),
  estimation: calcAdapter("estimation"),
  sums: calcAdapter("sums"),
  primes: calcAdapter("primes"),
  "vim-motion": {
    defaults: json(DEFAULT_VIM_SETTINGS),
    parse: (raw) => json(parseVimSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) => generateTarget(seed, i, field(c, "level") as Selection)),
    durationMs: levelDuration,
    label: levelCfgLabel,
  },
  "vim-edit": {
    defaults: json(DEFAULT_VIM_EDIT_SETTINGS),
    parse: (raw) => json(parseVimEditSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) => generateEditForLevel(seed, i, field(c, "level") as EditSel)),
    durationMs: levelDuration,
    label: levelCfgLabel,
  },
  "gdb-commands": {
    defaults: json(DEFAULT_GDB_SETTINGS),
    parse: (raw) => json(parseGdbSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) => generateCommandItemForLevel(seed, i, field(c, "level") as GdbSel)),
    durationMs: levelDuration,
    label: levelCfgLabel,
  },
  "gdb-output": {
    defaults: json(DEFAULT_GDB_OUT_SETTINGS),
    parse: (raw) => json(parseGdbOutSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) => generateOutputItemForLevel(seed, i, field(c, "level") as GdbOutSel)),
    durationMs: levelDuration,
    label: levelCfgLabel,
  },
  "shell-commands": {
    defaults: json(DEFAULT_SHELL_SETTINGS),
    parse: (raw) => json(parseShellSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) => generateShellItemForLevel(seed, i, field(c, "level") as ShellSel)),
    durationMs: levelDuration,
    label: levelCfgLabel,
  },
  "regex-practice": {
    defaults: json(DEFAULT_REGEX_SETTINGS),
    parse: (raw) => json(parseRegexSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) =>
        generateRegexItemForLevel(
          seed,
          i,
          field(c, "dialect") as Parameters<typeof generateRegexItemForLevel>[2],
          field(c, "level") as RegexSel,
        ),
      ),
    // A regex round has five items and no clock: the delay window is generous.
    durationMs: () => 5 * 60_000,
    label: (c) => `${String(field(c, "dialect"))} · ${levelLabel(field(c, "level"))}`,
  },
  "compile-read": {
    defaults: json(DEFAULT_COMPILE_SETTINGS),
    parse: (raw) => json(parseCompileSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) =>
        generateCompileItem(
          seed,
          i,
          field(c, "groups") as Parameters<typeof generateCompileItem>[2],
        ),
      ),
    durationMs: (c) => (Number(field(c, "durationS")) || 90) * 1000,
    label: (c) => secondsLabel(Number(field(c, "durationS")) || 90),
  },
  "wa-hunt": {
    defaults: json(DEFAULT_WA_SETTINGS),
    parse: (raw) => json(parseWaSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) =>
        generateWaItem(seed, i, field(c, "classes") as Parameters<typeof generateWaItem>[2]),
      ),
    durationMs: () => WA_MS,
    label: () => "10 casos",
  },
  stl: {
    defaults: json(DEFAULT_STL_SETTINGS),
    parse: (raw) => json(parseStlSettings(raw)),
    prompts: (c, seed, k) => items(k, (i) => generateStlItem(seed, i, field(c, "level") as StlSel)),
    durationMs: (c) => (Number(field(c, "durationS")) || 120) * 1000,
    label: (c) =>
      `${secondsLabel(Number(field(c, "durationS")) || 120)} · ${levelLabel(field(c, "level"))}`,
  },
  icpc: {
    defaults: json(DEFAULT_ICPC_SETTINGS),
    parse: (raw) => json(parseIcpcSettings(raw)),
    prompts: (c, seed, k) =>
      items(k, (i) =>
        generateIcpcItem(seed, i, {
          kind: field(c, "kind") as never,
          compileErrorCounts: field(c, "compileErrorCounts") === true,
        }),
      ),
    durationMs: (c) => (Number(field(c, "durationS")) || 90) * 1000,
    label: (c) => secondsLabel(Number(field(c, "durationS")) || 90),
  },
  typing: {
    defaults: json({ languages: [...LANGUAGES] }),
    parse: (raw) => {
      const languages = raw["languages"];
      if (
        !Array.isArray(languages) ||
        languages.length === 0 ||
        !languages.every((l) => LANGUAGES.includes(l as (typeof LANGUAGES)[number]))
      ) {
        return null;
      }
      return json({ languages: LANGUAGES.filter((l) => languages.includes(l)) });
    },
    prompts: (c, seed, k) => {
      const languages = (field(c, "languages") as (typeof LANGUAGES)[number][]) ?? [...LANGUAGES];
      return items(k, (i) => generateCodeSnippet(i === 0 ? seed : deriveSeed(seed, i), languages));
    },
    durationMs: () => TYPING_MS,
    label: (c) => ((field(c, "languages") as string[] | undefined) ?? []).join(" + "),
  },
  text: {
    defaults: json(DEFAULT_TEXT_SETTINGS),
    parse: (raw) => json(parseTextSettings(raw)),
    prompts: (c, seed, k) => {
      const settings = parseTextSettings(c);
      return Array.from({ length: k }, (_, i) =>
        initialWords(i === 0 ? seed : deriveSeed(seed, i), settings)
          .slice(0, 12)
          .join(" "),
      );
    },
    durationMs: (c) => timeLimitMs(parseTextSettings(c)) ?? TYPING_MS,
    label: (c) => textConfigLabel(parseTextSettings(c)),
  },
};

export function isChallengeDrill(value: unknown): value is ChallengeDrillId {
  return (CHALLENGE_DRILLS as readonly unknown[]).includes(value);
}

/** The drill's default settings in its stored format, auto level off. */
export function defaultChallengeConfig(drill: ChallengeDrillId): JsonValue {
  return ADAPTERS[drill].defaults;
}

/** Settings from untrusted JSON, or null when not an object or invalid. */
export function parseChallengeConfig(drill: ChallengeDrillId, raw: unknown): JsonValue | null {
  const record = asRecord(raw);
  return record === null ? null : ADAPTERS[drill].parse(record);
}

/** Texts of the first `k` questions the drill shows for `(config, seed)`. */
export function challengePrompts(
  drill: ChallengeDrillId,
  config: JsonValue,
  seed: number,
  k: number,
): readonly string[] {
  return ADAPTERS[drill].prompts(config, seed, k);
}

/** Round length in milliseconds. */
export function challengeDurationMs(drill: ChallengeDrillId, config: JsonValue): number {
  return ADAPTERS[drill].durationMs(config);
}

/** Short description of the settings, e.g. "2 min · +−×÷". */
export function challengeConfigLabel(drill: ChallengeDrillId, config: JsonValue): string {
  return ADAPTERS[drill].label(config);
}

/** The calculation modes' drill ids; every other drill has a screen with its own storage. */
export function calcMode(drill: ChallengeDrillId): Mode | null {
  return drill in MODES ? (drill as Mode) : null;
}

const same = (settingsKey: string, resultKey: string, scoreOf: ChallengeStorage["scoreOf"]) => ({
  settingsKey,
  stored: (config: JsonValue) => config,
  resultKey,
  scoreOf,
});

const WPM_SCORE = wpmScore;

/** Storage of the non-calculation drills; null for the calculation modes (ADR-T93-1). */
export function challengeStorage(drill: ChallengeDrillId): ChallengeStorage | null {
  switch (drill) {
    case "vim-motion":
      return same(VIM_SETTINGS_KEY, VIM_KEY, reachedScore);
    case "vim-edit":
      // The Vim screen reads which drill to show from the edit settings.
      return {
        ...same(VIM_EDIT_SETTINGS_KEY, VIM_KEY, reachedScore),
        stored: (config) => json({ ...asRecord(config), drill: "edit" }),
      };
    case "gdb-commands":
      return same(GDB_KEY, GDB_RESULTS_KEY, correctScore);
    case "gdb-output":
      return same(GDB_OUT_KEY, GDB_OUT_RESULTS_KEY, correctScore);
    case "shell-commands":
      return same(SHELL_KEY, SHELL_RESULTS_KEY, correctScore);
    case "regex-practice":
      return same(REGEX_KEY, REGEX_RESULTS_KEY, (record) => {
        const r = asRecord(record);
        if (r === null) return null;
        const correct = num(r, "correct");
        return {
          score: correct,
          detail: `${String(correct)}/${String(correct + num(r, "skipped"))}`,
        };
      });
    case "compile-read":
      return same(COMPILE_KEY, COMPILE_RESULTS_KEY, correctScore);
    case "wa-hunt":
      return same(WA_KEY, WA_RESULTS_KEY, correctScore);
    case "stl":
      return same(STL_KEY, STL_RESULTS_KEY, correctScore);
    case "icpc":
      return same(ICPC_KEY, ICPC_RESULTS_KEY, correctScore);
    case "typing":
      return {
        settingsKey: TYPING_SETTINGS_KEY,
        stored: (config) => json(field(config, "languages")),
        resultKey: TYPING_KEY,
        scoreOf: WPM_SCORE,
      };
    case "text":
      return same(TEXT_TYPING_SETTINGS_KEY, TEXT_TYPING_KEY, WPM_SCORE);
    default:
      return null;
  }
}
