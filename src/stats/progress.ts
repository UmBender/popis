import type { JsonValue } from "../core/problem";
import { MODE_IDS, MODES } from "../modes";
import { REGEX_DIALECT_LABELS } from "../regex/compile";
import { REGEX_ROUND_LENGTH } from "../regex/round";
import type { GdbCmdResult, GdbOutResult } from "../storage/gdb";
import type { SessionRecord } from "../storage/history";
import type { RegexRoundResult } from "../storage/regex";
import type { ShellCmdResult } from "../storage/shell";
import type { TextResult } from "../storage/text-typing";
import type { TypingResult } from "../storage/typing";
import type { VimEditResult, VimResult } from "../storage/vim";
import { LANGUAGE_LABELS } from "../typing/corpus";
import { sessionEvents } from "./derive";
import type { TrainingEvent } from "./event";
import { kcCurve, kcStats, type KcStat, type OpportunityPoint } from "./kc";
import {
  detectPlateau,
  fitPowerLaw,
  WEEK_MS,
  weeklyRate,
  type Plateau,
  type PowerLawFit,
  type RoundPoint,
} from "./learning";
import {
  errorChars,
  isCodeSymbol,
  slowestBigrams,
  type BigramStat,
  type CharErrorStat,
} from "./typing-stats";

export type ConfigSeries = {
  readonly key: string;
  readonly label: string;
  readonly unit: string;
  readonly rounds: readonly RoundPoint[];
  readonly unassistedCount: number;
  readonly fit: PowerLawFit | null;
  readonly plateau: Plateau | null;
  readonly weeklyRate: number | null;
  readonly firstScore: number;
  readonly lastScore: number;
  readonly spanWeeks: number;
};

export type DrillProgress = {
  readonly id: string;
  readonly label: string;
  readonly configs: readonly ConfigSeries[];
  readonly kcs: readonly KcStat[];
  readonly kcCurve: readonly OpportunityPoint[];
  readonly bigrams: readonly BigramStat[];
  readonly charErrors: readonly CharErrorStat[];
};

export type ProgressInput = {
  readonly sessions: readonly SessionRecord[];
  readonly typing: readonly TypingResult[];
  readonly text: readonly TextResult[];
  readonly vimMotion: readonly VimResult[];
  readonly vimEdit: readonly VimEditResult[];
  readonly gdbCmd?: readonly GdbCmdResult[];
  readonly gdbOut?: readonly GdbOutResult[];
  readonly shellCmd?: readonly ShellCmdResult[];
  readonly regexPractice?: readonly RegexRoundResult[];
  readonly events: readonly TrainingEvent[];
};

/** Canonical JSON string with sorted object keys for fair config grouping. */
function canonicalJson(value: JsonValue): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const entries = Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(",")}}`;
}

function buildSeries(
  key: string,
  label: string,
  unit: string,
  rawRounds: readonly RoundPoint[],
  now: number,
): ConfigSeries {
  const rounds = [...rawRounds].sort((a, b) => a.at - b.at);
  const unassisted = rounds.filter((r) => r.assisted !== true);
  const ref = unassisted.length > 0 ? unassisted : rounds;
  const first = ref[0] as RoundPoint;
  const last = ref[ref.length - 1] as RoundPoint;
  const spanWeeks = Math.max(0, (last.at - first.at) / WEEK_MS);
  return {
    key,
    label,
    unit,
    rounds,
    unassistedCount: unassisted.length,
    fit: fitPowerLaw(rounds),
    plateau: detectPlateau(rounds),
    weeklyRate: weeklyRate(rounds, now),
    firstScore: first.score,
    lastScore: last.score,
    spanWeeks,
  };
}

function groupByConfig<T>(
  items: readonly T[],
  keyOf: (item: T) => string,
  labelOf: (item: T) => string,
  unit: string,
  pointOf: (item: T) => RoundPoint,
  now: number,
): ConfigSeries[] {
  const groups = new Map<string, { label: string; points: RoundPoint[] }>();
  for (const item of items) {
    const key = keyOf(item);
    const entry = groups.get(key);
    if (entry === undefined) {
      groups.set(key, { label: labelOf(item), points: [pointOf(item)] });
    } else {
      entry.points.push(pointOf(item));
    }
  }
  return [...groups.entries()]
    .map(([key, g]) => buildSeries(key, g.label, unit, g.points, now))
    .sort((a, b) => b.rounds.length - a.rounds.length || a.key.localeCompare(b.key));
}

/** Computes progress sections for every drill that has recorded data. */
export function computeProgress(input: ProgressInput, now: number): DrillProgress[] {
  const result: DrillProgress[] = [];

  for (const mode of MODE_IDS) {
    const modeSessions = input.sessions.filter((s) => s.mode === mode);
    if (modeSessions.length === 0) continue;
    const configs = groupByConfig(
      modeSessions,
      (s) =>
        mode === "review"
          ? `${mode}|${String(Math.round(s.durationMs / 1000))}s`
          : `${mode}|${String(Math.round(s.durationMs / 1000))}s|${canonicalJson(s.params)}`,
      (s) => `${String(Math.round(s.durationMs / 1000))} s`,
      "acertos/min",
      (s) => {
        const correct = s.log.filter((a) => a.outcome === "correct").length;
        const minutes = s.durationMs / 60_000;
        return { at: s.finishedAt, score: minutes > 0 ? correct / minutes : correct };
      },
      now,
    );
    const modeEvents = modeSessions.flatMap(sessionEvents);
    result.push({
      id: mode,
      label: MODES[mode].label,
      configs,
      kcs: kcStats(modeEvents),
      kcCurve: kcCurve(modeEvents),
      bigrams: [],
      charErrors: [],
    });
  }

  const weakEvents = input.events.filter((e) => e.drill === "typing.weak");
  const codeWeak = weakEvents.filter((e) => isCodeSymbol(e.kc.replace(/^typing\.ngram\./, "")));
  const textWeak = weakEvents.filter((e) => !isCodeSymbol(e.kc.replace(/^typing\.ngram\./, "")));

  const codeEvents = [...input.events.filter((e) => e.drill === "typing.code"), ...codeWeak];
  if (input.typing.length > 0 || codeEvents.length > 0) {
    result.push({
      id: "typing",
      label: "Digitação: Código",
      configs: groupByConfig(
        input.typing,
        (r) => `typing|${r.language}`,
        (r) => LANGUAGE_LABELS[r.language],
        "WPM",
        (r) => ({ at: r.finishedAt, score: r.wpm }),
        now,
      ),
      kcs: [],
      kcCurve: [],
      bigrams: slowestBigrams(codeEvents),
      charErrors: errorChars(codeEvents),
    });
  }

  const textEvents = [
    ...input.events.filter((e) => e.drill === "typing.text" || e.drill === "typing.learn"),
    ...textWeak,
  ];
  if (input.text.length > 0 || textEvents.length > 0) {
    result.push({
      id: "text",
      label: "Digitação: Texto",
      configs: groupByConfig(
        input.text,
        (r) => `text|${r.config}`,
        (r) => r.config,
        "WPM",
        (r) => ({ at: r.finishedAt, score: r.wpm }),
        now,
      ),
      kcs: [],
      kcCurve: [],
      bigrams: slowestBigrams(textEvents),
      charErrors: errorChars(textEvents),
    });
  }

  const motionEvents = input.events.filter((e) => e.drill === "vim.motion");
  if (input.vimMotion.length > 0 || motionEvents.length > 0) {
    result.push({
      id: "vim-motion",
      label: "Vim: Movimento",
      configs: groupByConfig(
        input.vimMotion,
        (r) =>
          `vim-motion|${r.level === "all" ? "all" : `L${String(r.level)}`}|${String(r.durationS)}s`,
        (r) =>
          `${r.level === "all" ? "Todos" : `Nível ${String(r.level)}`} · ${String(r.durationS)} s`,
        "alvos/min",
        (r) => ({
          at: r.finishedAt,
          score: (r.reached / r.durationS) * 60,
          assisted: r.assisted === true,
        }),
        now,
      ),
      kcs: kcStats(motionEvents),
      kcCurve: kcCurve(motionEvents),
      bigrams: [],
      charErrors: [],
    });
  }

  const editEvents = input.events.filter((e) => e.drill === "vim.edit");
  if (input.vimEdit.length > 0 || editEvents.length > 0) {
    result.push({
      id: "vim-edit",
      label: "Vim: Edição",
      configs: groupByConfig(
        input.vimEdit,
        (r) =>
          `vim-edit|${r.level === undefined ? "none" : r.level === "all" ? "all" : `L${String(r.level)}`}|${String(r.durationS)}s`,
        (r) => {
          const prefix =
            r.level === undefined
              ? "sem nível"
              : r.level === "all"
                ? "Todos"
                : `Nível ${String(r.level)}`;
          return `${prefix} · ${String(r.durationS)} s`;
        },
        "edições/min",
        (r) => ({
          at: r.finishedAt,
          score: (r.reached / r.durationS) * 60,
          assisted: r.assisted === true,
        }),
        now,
      ),
      kcs: kcStats(editEvents),
      kcCurve: kcCurve(editEvents),
      bigrams: [],
      charErrors: [],
    });
  }

  pushLeveledSection(
    result,
    "gdb-commands",
    "GDB: Comandos",
    input.gdbCmd ?? [],
    input.events.filter((e) => e.drill === "gdb.cmd"),
    now,
  );
  pushLeveledSection(
    result,
    "gdb-output",
    "GDB: Saída",
    input.gdbOut ?? [],
    input.events.filter((e) => e.drill === "gdb.out"),
    now,
  );
  pushSessionSection(
    result,
    input.events.filter((e) => e.drill === "gdb.session"),
  );
  pushLeveledSection(
    result,
    "shell-commands",
    "Shell: Comandos",
    input.shellCmd ?? [],
    input.events.filter((e) => e.drill === "shell.cmd"),
    now,
  );
  pushRegexPracticeSection(
    result,
    input.regexPractice ?? [],
    input.events.filter((e) => e.drill === "regex.practice"),
    now,
  );

  return result;
}

/** GDB sessions have no timed rounds: the section lists only their skills (T28 AC-6). */
function pushSessionSection(result: DrillProgress[], events: readonly TrainingEvent[]): void {
  if (events.length === 0) return;
  result.push({
    id: "gdb-session",
    label: "GDB: Sessão",
    configs: [],
    kcs: kcStats(events),
    kcCurve: kcCurve(events),
    bigrams: [],
    charErrors: [],
  });
}

function pushRegexPracticeSection(
  result: DrillProgress[],
  results: readonly RegexRoundResult[],
  events: readonly TrainingEvent[],
  now: number,
): void {
  const complete = results.filter((r) => r.correct === REGEX_ROUND_LENGTH);
  if (complete.length === 0 && events.length === 0) return;
  result.push({
    id: "regex-practice",
    label: "Regex: Prática",
    configs: groupByConfig(
      complete,
      (r) => `regex-practice|${r.level === "all" ? "all" : `L${String(r.level)}`}|${r.dialect}`,
      (r) =>
        `${r.level === "all" ? "Todos" : `Nível ${String(r.level)}`} · ${REGEX_DIALECT_LABELS[r.dialect]}`,
      "s",
      (r) => ({
        at: r.finishedAt,
        score: r.timeMs / 1000,
      }),
      now,
    ),
    kcs: kcStats(events),
    kcCurve: kcCurve(events),
    bigrams: [],
    charErrors: [],
  });
}

function pushLeveledSection(
  result: DrillProgress[],
  id: "gdb-commands" | "gdb-output" | "shell-commands",
  label: string,
  results: readonly (GdbCmdResult | GdbOutResult | ShellCmdResult)[],
  events: readonly TrainingEvent[],
  now: number,
): void {
  if (results.length === 0 && events.length === 0) return;
  result.push({
    id,
    label,
    configs: groupByConfig(
      results,
      (r) => `${id}|${r.level === "all" ? "all" : `L${String(r.level)}`}|${String(r.durationS)}s`,
      (r) =>
        `${r.level === "all" ? "Todos" : `Nível ${String(r.level)}`} · ${String(r.durationS)} s`,
      "acertos/min",
      (r) => ({
        at: r.finishedAt,
        score: (r.correct / r.durationS) * 60,
      }),
      now,
    ),
    kcs: kcStats(events),
    kcCurve: kcCurve(events),
    bigrams: [],
    charErrors: [],
  });
}

/** Formats a signed weekly rate with decimal comma: "+1,3" or "-0,4". */
export function formatSignedRate(rate: number): string {
  const rounded = Math.round(rate * 10) / 10;
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded.toFixed(1).replace(".", ",")}`;
}

/** Headline summary for one drill configuration (AC-2). */
export function seriesSummaryLine(label: string, series: ConfigSeries): string {
  const from = Math.round(series.firstScore);
  const to = Math.round(series.lastScore);
  const weeks = Math.max(1, Math.round(series.spanWeeks));
  const span =
    series.rounds.length > 1
      ? `${String(from)} → ${String(to)} ${series.unit} em ${String(weeks)} ${weeks === 1 ? "semana" : "semanas"}`
      : `${String(to)} ${series.unit} (1 rodada)`;
  const rate =
    series.weeklyRate !== null ? `, ${formatSignedRate(series.weeklyRate)} por semana` : "";
  return `${label} ${series.label}: ${span}${rate}`;
}
