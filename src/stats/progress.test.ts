import { describe, expect, it } from "vitest";
import type { JsonValue } from "../core/problem";
import { ALL_ARITHMETIC, DEFAULT_ARITHMETIC } from "../gen/arithmetic";
import type { GdbCmdResult, GdbOutResult } from "../storage/gdb";
import type { SessionRecord } from "../storage/history";
import type { RegexRoundResult } from "../storage/regex";
import type { ShellCmdResult } from "../storage/shell";
import type { VimEditResult, VimResult } from "../storage/vim";
import { DAY_MS } from "./summary";
import { parseDay, WEEK_MS } from "./learning";
import { computeProgress, seriesSummaryLine } from "./progress";

const BASE = parseDay("2026-01-01") ?? 0;

function calcSession(
  mode: "arithmetic" | "algebra",
  durationMs: number,
  correct: number,
  at: number,
  params: JsonValue = { k: 1 },
): SessionRecord {
  return {
    version: 1,
    mode,
    finishedAt: at,
    durationMs,
    seed: at,
    params,
    log: Array.from({ length: correct }, (_, i) => ({
      problem: {
        prompt: "1+1",
        answer: "2",
        skill: `${mode}.add`,
        seed: i,
        params: {},
      },
      outcome: "correct" as const,
      timeMs: 1200,
      corrections: 0,
    })),
  };
}

describe("computeProgress", () => {
  it("groupDrillConfigs separates configurations and ranks most played first", () => {
    const now = BASE + 6 * WEEK_MS;
    const sessions: SessionRecord[] = [
      // 3 rounds of 60s
      ...Array.from({ length: 3 }, (_, i) =>
        calcSession("arithmetic", 60_000, 30 + i, BASE + i * DAY_MS),
      ),
      // 10 rounds of 120s (most played)
      ...Array.from({ length: 10 }, (_, i) =>
        calcSession("arithmetic", 120_000, 76 + i * 2, BASE + i * 4 * DAY_MS),
      ),
    ];
    const progress = computeProgress(
      { sessions, typing: [], text: [], vimMotion: [], vimEdit: [], events: [] },
      now,
    );
    const arith = progress.find((d) => d.id === "arithmetic");
    expect(arith).toBeDefined();
    expect(arith?.configs).toHaveLength(2);
    expect(arith?.configs[0]?.label).toContain("120 s");
    expect(arith?.configs[0]?.rounds).toHaveLength(10);
    expect(arith?.configs[1]?.label).toContain("60 s");
    const line = seriesSummaryLine("Aritmética", arith!.configs[0]!);
    expect(line).toContain("Aritmética");
    expect(line).toContain("acertos/min");
  });

  it("assisted rounds stay visible but are excluded from power-law fit and plateau", () => {
    const now = BASE + 20 * DAY_MS;
    const vimMotion: VimResult[] = [
      ...Array.from({ length: 7 }, (_, i) => ({
        version: 1 as const,
        kind: "motion" as const,
        level: 1 as const,
        durationS: 60,
        seed: i + 1,
        reached: 10 + i,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE + i * DAY_MS,
        assisted: false,
      })),
      // 3 assisted rounds should appear in rounds (total 10), but fit needs 8 unassisted and plateau needs 10 unassisted.
      ...Array.from({ length: 3 }, (_, i) => ({
        version: 1 as const,
        kind: "motion" as const,
        level: 1 as const,
        durationS: 60,
        seed: 100 + i,
        reached: 25,
        skipped: 0,
        efficiency: 1,
        finishedAt: BASE + (7 + i) * DAY_MS,
        assisted: true,
      })),
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion, vimEdit: [], events: [] },
      now,
    );
    const motion = progress.find((d) => d.id === "vim-motion");
    expect(motion?.configs[0]?.rounds).toHaveLength(10);
    expect(motion?.configs[0]?.unassistedCount).toBe(7);
    expect(motion?.configs[0]?.fit).toBeNull();
    expect(motion?.configs[0]?.plateau).toBeNull();
  });

  it("computeProgress covers review, typing, text, vim-edit, assisted-only series and 1-round summaries", () => {
    const now = BASE + 10 * DAY_MS;
    const progress = computeProgress(
      {
        sessions: [
          {
            ...calcSession("arithmetic", 0, 5, BASE, { list: [1, 2], nested: { b: 2, a: 1 } }),
            mode: "review",
          },
          calcSession("algebra", 60_000, 10, BASE, { list: [1, 2], z: 1, a: 2 }),
          calcSession("algebra", 120_000, 20, BASE + DAY_MS, { list: [3, 4], a: 1, z: 2 }),
        ],
        typing: [
          {
            version: 1,
            snippetId: "cpp-bfs",
            language: "cpp",
            seed: 1,
            wpm: 55,
            accuracy: 0.95,
            errors: 1,
            timeMs: 20_000,
            finishedAt: BASE,
          },
        ],
        text: [
          {
            version: 1,
            config: "pt-60s",
            seed: 1,
            wpm: 60,
            raw: 62,
            accuracy: 0.97,
            chars: { correct: 100, incorrect: 2, extra: 0, missed: 0 },
            timeMs: 60_000,
            finishedAt: BASE,
          },
        ],
        vimMotion: [
          {
            version: 1,
            kind: "motion",
            level: 1,
            durationS: 60,
            seed: 1,
            reached: 12,
            skipped: 0,
            efficiency: 0.9,
            finishedAt: BASE,
            assisted: true,
          },
        ],
        vimEdit: [
          {
            version: 1,
            kind: "edit",
            durationS: 60,
            seed: 1,
            reached: 8,
            skipped: 0,
            efficiency: 0.9,
            finishedAt: BASE,
            assisted: false,
          },
          {
            version: 1,
            kind: "edit",
            durationS: 60,
            seed: 2,
            reached: 6,
            skipped: 0,
            efficiency: 0.9,
            finishedAt: BASE + 3 * DAY_MS,
            assisted: false,
          },
        ],
        events: [],
      },
      now,
    );
    expect(progress.map((d) => d.id)).toEqual([
      "algebra",
      "review",
      "typing",
      "text",
      "vim-motion",
      "vim-edit",
    ]);
    const reviewSeries = progress[1]!.configs[0]!;
    expect(seriesSummaryLine("Revisar", reviewSeries)).toContain("1 rodada");
    const editSeries = progress[5]!.configs[0]!;
    expect(editSeries.label).toBe("sem nível · 60 s");
    expect(seriesSummaryLine("Vim: Edição", editSeries)).toContain("1 semana");
    expect(seriesSummaryLine("Vim: Edição", editSeries)).toContain("-");
  });

  it("computeProgress groups vim-edit by level, Todos, and legacy sem nível", () => {
    const now = BASE + 10 * DAY_MS;
    const vimEdit: VimEditResult[] = [
      {
        version: 1,
        kind: "edit",
        durationS: 60,
        seed: 1,
        reached: 8,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE,
      },
      {
        version: 1,
        kind: "edit",
        level: 1,
        durationS: 60,
        seed: 2,
        reached: 10,
        skipped: 0,
        efficiency: 0.95,
        finishedAt: BASE + DAY_MS,
      },
      {
        version: 1,
        kind: "edit",
        level: 4,
        durationS: 30,
        seed: 3,
        reached: 6,
        skipped: 0,
        efficiency: 0.85,
        finishedAt: BASE + 2 * DAY_MS,
      },
      {
        version: 1,
        kind: "edit",
        level: "all",
        durationS: 60,
        seed: 4,
        reached: 12,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE + 3 * DAY_MS,
      },
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion: [], vimEdit, events: [] },
      now,
    );
    const labels = progress.find((d) => d.id === "vim-edit")?.configs.map((c) => c.label) ?? [];
    expect(new Set(labels)).toEqual(
      new Set(["sem nível · 60 s", "Nível 1 · 60 s", "Nível 4 · 30 s", "Todos · 60 s"]),
    );
  });

  it("computeProgress groups Todos separately as Todos · <duration> s", () => {
    const now = BASE + 10 * DAY_MS;
    const vimEdit: VimEditResult[] = [
      {
        version: 1,
        kind: "edit",
        level: "all",
        durationS: 120,
        seed: 1,
        reached: 20,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE,
      },
      {
        version: 1,
        kind: "edit",
        level: 7,
        durationS: 120,
        seed: 2,
        reached: 14,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE + DAY_MS,
      },
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion: [], vimEdit, events: [] },
      now,
    );
    const configs = progress.find((d) => d.id === "vim-edit")?.configs ?? [];
    expect(configs.map((c) => c.label)).toEqual(
      expect.arrayContaining(["Todos · 120 s", "Nível 7 · 120 s"]),
    );
    expect(configs).toHaveLength(2);
  });

  it("computeProgress groups gdb-commands by level, duration, and Todos", () => {
    const now = BASE + 10 * DAY_MS;
    const gdbCmd: GdbCmdResult[] = [
      {
        version: 2,
        level: 1,
        durationS: 60,
        seed: 1,
        correct: 6,
        wrong: 1,
        skipped: 0,
        finishedAt: BASE,
      },
      {
        version: 2,
        level: 4,
        durationS: 30,
        seed: 2,
        correct: 4,
        wrong: 0,
        skipped: 0,
        finishedAt: BASE + DAY_MS,
      },
      {
        version: 2,
        level: "all",
        durationS: 60,
        seed: 3,
        correct: 8,
        wrong: 2,
        skipped: 0,
        finishedAt: BASE + 2 * DAY_MS,
      },
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion: [], vimEdit: [], gdbCmd, events: [] },
      now,
    );
    const section = progress.find((d) => d.id === "gdb-commands");
    expect(section?.label).toBe("GDB: Comandos");
    expect(new Set(section?.configs.map((c) => c.label) ?? [])).toEqual(
      new Set(["Nível 1 · 60 s", "Nível 4 · 30 s", "Todos · 60 s"]),
    );
  });

  it("computeProgress groups gdb-output by level, duration, and Todos", () => {
    const now = BASE + 10 * DAY_MS;
    const gdbOut: GdbOutResult[] = [
      {
        version: 2,
        level: 1,
        durationS: 60,
        seed: 1,
        correct: 5,
        wrong: 1,
        skipped: 0,
        finishedAt: BASE,
      },
      {
        version: 2,
        level: 6,
        durationS: 30,
        seed: 2,
        correct: 3,
        wrong: 0,
        skipped: 0,
        finishedAt: BASE + DAY_MS,
      },
      {
        version: 2,
        level: "all",
        durationS: 60,
        seed: 3,
        correct: 7,
        wrong: 2,
        skipped: 0,
        finishedAt: BASE + 2 * DAY_MS,
      },
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion: [], vimEdit: [], gdbOut, events: [] },
      now,
    );
    const section = progress.find((d) => d.id === "gdb-output");
    expect(section?.label).toBe("GDB: Saída");
    expect(new Set(section?.configs.map((c) => c.label) ?? [])).toEqual(
      new Set(["Nível 1 · 60 s", "Nível 6 · 30 s", "Todos · 60 s"]),
    );
  });

  it("computeProgress groups shell-commands by level, duration, and Todos", () => {
    const now = BASE + 10 * DAY_MS;
    const shellCmd: ShellCmdResult[] = [
      {
        version: 2,
        level: 1,
        durationS: 60,
        seed: 1,
        correct: 5,
        wrong: 1,
        skipped: 0,
        finishedAt: BASE,
      },
      {
        version: 2,
        level: 5,
        durationS: 30,
        seed: 2,
        correct: 3,
        wrong: 0,
        skipped: 0,
        finishedAt: BASE + DAY_MS,
      },
      {
        version: 2,
        level: "all",
        durationS: 60,
        seed: 3,
        correct: 7,
        wrong: 2,
        skipped: 0,
        finishedAt: BASE + 2 * DAY_MS,
      },
    ];
    const progress = computeProgress(
      { sessions: [], typing: [], text: [], vimMotion: [], vimEdit: [], shellCmd, events: [] },
      now,
    );
    const section = progress.find((d) => d.id === "shell-commands");
    expect(section?.label).toBe("Shell: Comandos");
    expect(new Set(section?.configs.map((c) => c.label) ?? [])).toEqual(
      new Set(["Nível 1 · 60 s", "Nível 5 · 30 s", "Todos · 60 s"]),
    );
  });

  it("computeProgress groups regex-practice complete 5/5 rounds by level, dialect, and Todos in seconds", () => {
    const now = BASE + 10 * DAY_MS;
    const regexPractice: RegexRoundResult[] = [
      {
        version: 2,
        dialect: "python",
        level: 1,
        seed: 1,
        correct: 5,
        skipped: 0,
        attempts: 5,
        timeMs: 32_000,
        finishedAt: BASE,
      },
      {
        version: 2,
        dialect: "python",
        level: 1,
        seed: 2,
        correct: 3,
        skipped: 2,
        attempts: 5,
        timeMs: 12_000,
        finishedAt: BASE + DAY_MS,
      },
      {
        version: 2,
        dialect: "ere",
        level: 4,
        seed: 3,
        correct: 5,
        skipped: 0,
        attempts: 6,
        timeMs: 45_000,
        finishedAt: BASE + 2 * DAY_MS,
      },
      {
        version: 2,
        dialect: "python",
        level: "all",
        seed: 4,
        correct: 5,
        skipped: 0,
        attempts: 5,
        timeMs: 50_000,
        finishedAt: BASE + 3 * DAY_MS,
      },
    ];
    const progress = computeProgress(
      {
        sessions: [],
        typing: [],
        text: [],
        vimMotion: [],
        vimEdit: [],
        regexPractice,
        events: [],
      },
      now,
    );
    const section = progress.find((d) => d.id === "regex-practice");
    expect(section?.label).toBe("Regex: Prática");
    expect(new Set(section?.configs.map((c) => c.label) ?? [])).toEqual(
      new Set(["Nível 1 · Python re", "Nível 4 · grep -E", "Todos · Python re"]),
    );
    const level1 = section?.configs.find((c) => c.label === "Nível 1 · Python re");
    expect(level1?.unit).toBe("s");
    expect(level1?.rounds).toEqual([{ at: BASE, score: 32 }]);
  });

  it("computeProgress includes typing.weak events in typing pair statistics", () => {
    const now = BASE + 10 * DAY_MS;
    const progress = computeProgress(
      {
        sessions: [],
        typing: [],
        text: [],
        vimMotion: [],
        vimEdit: [],
        events: [
          ...Array.from({ length: 5 }, (_, k) => ({
            at: BASE + k * DAY_MS,
            drill: "typing.weak" as const,
            config: "weak",
            kc: "typing.ngram.->",
            ok: true,
            timeMs: 300,
            extra: { seed: 1 + k, i: 0, w: "p->x", iv: [120, 310, 140], bad: [] },
          })),
          ...Array.from({ length: 5 }, (_, k) => ({
            at: BASE + k * DAY_MS,
            drill: "typing.weak" as const,
            config: "weak",
            kc: "typing.ngram.qu",
            ok: true,
            timeMs: 280,
            extra: { seed: 20 + k, i: 0, w: "qu", iv: [280], bad: [] },
          })),
        ],
      },
      now,
    );
    const code = progress.find((d) => d.id === "typing");
    const text = progress.find((d) => d.id === "text");
    expect(code?.bigrams.some((b) => b.bigram === "->")).toBe(true);
    expect(text?.bigrams.some((b) => b.bigram === "qu")).toBe(true);
  });

  it("computeProgress isolates vim-motion Todos as Todos · <duration> s and groups identical calc configs", () => {
    const now = BASE + 10 * DAY_MS;
    const vimMotion: VimResult[] = [
      {
        version: 1,
        kind: "motion",
        level: "all",
        durationS: 60,
        seed: 1,
        reached: 15,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE,
      },
      {
        version: 1,
        kind: "motion",
        level: 4,
        durationS: 60,
        seed: 2,
        reached: 12,
        skipped: 0,
        efficiency: 0.9,
        finishedAt: BASE + DAY_MS,
      },
    ];
    const manualAll = { ...DEFAULT_ARITHMETIC, operations: ["add", "sub", "mul", "div"] as const };
    const sessions: SessionRecord[] = [
      calcSession("arithmetic", 120_000, 30, BASE, ALL_ARITHMETIC),
      calcSession("arithmetic", 120_000, 35, BASE + DAY_MS, manualAll),
    ];
    const progress = computeProgress(
      { sessions, typing: [], text: [], vimMotion, vimEdit: [], events: [] },
      now,
    );
    const motionConfigs = progress.find((d) => d.id === "vim-motion")?.configs ?? [];
    expect(new Set(motionConfigs.map((c) => c.label))).toEqual(
      new Set(["Todos · 60 s", "Nível 4 · 60 s"]),
    );
    const arithConfigs = progress.find((d) => d.id === "arithmetic")?.configs ?? [];
    expect(arithConfigs).toHaveLength(1);
    expect(arithConfigs[0]?.rounds).toHaveLength(2);
  });

  it("computeProgress text section includes typing.learn events", () => {
    const now = BASE + 10 * DAY_MS;
    const progress = computeProgress(
      {
        sessions: [],
        typing: [],
        text: [],
        vimMotion: [],
        vimEdit: [],
        events: [
          {
            at: BASE,
            drill: "typing.learn" as const,
            config: "abnt2|home-row-1",
            kc: "typing.learn.home-row",
            ok: false,
            timeMs: 900,
            extra: { seed: 1, i: 0, w: "fad", iv: [], bad: [["f", "g"]] },
          },
        ],
      },
      now,
    );
    const text = progress.find((d) => d.id === "text");
    expect(text?.charErrors.map((c) => c.char)).toEqual(["f"]);
  });
});
