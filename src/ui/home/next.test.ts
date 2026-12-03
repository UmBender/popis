import { describe, expect, it } from "vitest";
import type { DailyBlock, DailyPlan } from "../../stats/recommend";
import type { DailySessionRecord } from "../../storage/adaptive";
import { DAILY_DONE_REASON, durationText, nextTraining } from "./next";

const DAY = 86_400_000;
const NOW = 100 * DAY + 12 * 3_600_000;
const dayKey = (ms: number): string => String(Math.floor(ms / DAY));

function block(title: string, reason: string): DailyBlock {
  return {
    id: title,
    kind: "kc",
    title,
    reason,
    drill: "arithmetic",
    kc: "add",
    level: 1,
    durationS: 120,
  };
}

const PLAN: DailyPlan = {
  mode: "interleaved",
  estimatedMinutes: 12,
  blocks: [
    block("Somas de dois dígitos", "Acerto caiu nesta semana.\nMais detalhes"),
    block("Fatoração", "Pendente"),
  ],
};

function record(finishedAt: number): DailySessionRecord {
  return {
    finishedAt,
    week: "2026-W49",
    mode: "interleaved",
    accuracy: 0.8,
    hitsPerMin: 10,
    itemsCompleted: 20,
  };
}

function next(plan: DailyPlan, dailySessions: readonly DailySessionRecord[], durationS = 120) {
  return nextTraining({
    plan,
    dailySessions,
    lastMode: "factoring",
    lastModeLabel: "Fatoração",
    durationS,
    now: NOW,
    dayKey,
  });
}

describe("nextTraining", () => {
  it("nextTraining without a session today suggests the first daily block", () => {
    expect(next(PLAN, [])).toEqual({
      kind: "daily",
      title: "Somas de dois dígitos",
      reason: "Acerto caiu nesta semana.",
      minutes: 12,
    });
  });

  it("nextTraining keeps a one-line reason whole", () => {
    const plan = { ...PLAN, blocks: [block("Primos", "Revisão pendente")] };
    expect(next(plan, [])).toMatchObject({ reason: "Revisão pendente" });
  });

  it("nextTraining with a session yesterday still suggests the daily plan", () => {
    expect(next(PLAN, [record(NOW - DAY)])).toMatchObject({ kind: "daily" });
  });

  it("nextTraining with a session today suggests the last mode", () => {
    expect(next(PLAN, [record(NOW - DAY), record(NOW - 3_600_000)])).toEqual({
      kind: "last",
      mode: "factoring",
      title: "Fatoração",
      reason: DAILY_DONE_REASON,
      minutes: 2,
    });
  });

  it("nextTraining with an empty plan suggests the last mode", () => {
    const plan = { ...PLAN, blocks: [] };
    expect(next(plan, [])).toMatchObject({ kind: "last", mode: "factoring" });
  });

  it("nextTraining rounds the last mode duration to whole minutes", () => {
    expect(next(PLAN, [record(NOW)], 150)).toMatchObject({ minutes: 3 });
  });

  it("nextTraining never suggests less than one minute", () => {
    expect(next(PLAN, [record(NOW)], 20)).toMatchObject({ minutes: 1 });
  });

  it("DAILY_DONE_REASON is the fixed one-line text", () => {
    expect(DAILY_DONE_REASON).toBe("Treino do dia concluído hoje. Repita o último treino.");
  });
});

describe("durationText", () => {
  it("durationText shows minutes", () => {
    expect(durationText(5)).toBe("5 min");
  });
});
