// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RoundPoint } from "../../stats/learning";
import { DAY_MS } from "../../stats/summary";
import { EMPTY_HISTORY } from "../shell/History";
import { PerformanceBlock } from "./PerformanceBlock";

const BASE = Date.UTC(2026, 9, 1, 12, 0, 0);

function makeRounds(scores: readonly number[], stepDays = 2): RoundPoint[] {
  return scores.map((score, i) => ({
    at: BASE + i * stepDays * DAY_MS,
    score,
  }));
}

describe("T86 AC-1 & AC-4: PerformanceBlock", () => {
  it("shows EMPTY_HISTORY, recommendations and Evolução link when rounds is empty", () => {
    const onProgress = vi.fn();
    render(
      <PerformanceBlock
        rounds={[]}
        now={BASE}
        recommendations={[
          {
            kind: "low-accuracy",
            drillId: "arithmetic",
            kc: "arithmetic.div",
            message: "Focar em divisão",
          },
        ]}
        onProgress={onProgress}
        testId="mode-history"
      />,
    );

    const card = screen.getByRole("region", { name: "Desempenho" });
    expect(card.className).toContain("perf-card");
    const empty = within(card).getByTestId("mode-history");
    expect(empty.getAttribute("data-panel")).toBe("history");
    expect(empty.textContent).toBe(EMPTY_HISTORY);
    expect(within(card).getByTestId("recommendations").textContent).toContain("Focar em divisão");

    fireEvent.click(within(card).getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledTimes(1);
  });

  it("renders metrics, 30-point SVG chart, trend, moving average, plateau, recommendations and tooltip", () => {
    const scores = Array.from({ length: 35 }, (_, i) => 10 + (i % 7) + Math.floor(i / 2));
    const rounds = makeRounds(scores, 2);
    const now = rounds[rounds.length - 1]!.at;
    const onProgress = vi.fn();

    render(
      <PerformanceBlock
        rounds={rounds}
        now={now}
        subtitle="Rodadas com estas mesmas opções."
        plateau={{ since: rounds[25]!.at, slope: 0 }}
        plateauHint="Tente subir o nível."
        recommendations={[
          {
            kind: "stalled-kc",
            drillId: "arithmetic",
            kc: "arithmetic.mul",
            message: "Praticar multiplicação",
          },
        ]}
        onProgress={onProgress}
        testId="mode-history"
      />,
    );

    const card = screen.getByRole("region", { name: "Desempenho" });
    expect(card.textContent).toContain("Rodadas com estas mesmas opções.");

    const best = Math.round(Math.max(...scores));
    const last10Mean = Math.round(scores.slice(-10).reduce((a, b) => a + b, 0) / 10);
    expect(card.textContent).toContain("Melhor");
    expect(card.textContent).toContain(String(best));
    expect(card.textContent).toContain("Média das últimas 10");
    expect(card.textContent).toContain(String(last10Mean));
    expect(card.textContent).toContain("Tendência (4 semanas)");
    expect(card.textContent).toContain("acertos por semana");
    expect(card.textContent).not.toContain("/sem");

    expect(card.textContent).toContain("rodada");
    expect(card.textContent).toContain("média móvel de 10");
    expect(card.textContent).toContain("tendência de 4 semanas");
    expect(card.textContent).toContain("★ melhor");

    const svg = within(card).getByRole("img", { name: "Acertos nas últimas 30 rodadas" });
    expect(svg.getAttribute("viewBox")).toBe("0 0 800 280");
    const points = within(card).getAllByTestId("perf-point");
    expect(points).toHaveLength(30);
    expect(svg.querySelector("polyline")).not.toBeNull();
    expect(svg.querySelector("line[stroke-dasharray]")).not.toBeNull();
    expect(svg.textContent).toContain(`★ ${String(best)}`);

    // Hover/focus on a point reveals the tooltip with DD/MM · N acertos.
    fireEvent.mouseEnter(points[0]!);
    const tip = within(card).getByTestId("perf-tooltip");
    expect(tip.className).toContain("perf-tip");
    const shownRound = rounds[rounds.length - 30]!;
    const expectedDate = new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }).format(shownRound.at);
    expect(tip.textContent).toBe(`${expectedDate} · ${String(shownRound.score)} acertos`);
    fireEvent.mouseLeave(points[0]!);
    expect(within(card).queryByTestId("perf-tooltip")).toBeNull();

    fireEvent.focus(points[29]!);
    expect(within(card).getByTestId("perf-tooltip").textContent).toContain(
      `${String(rounds[34]!.score)} acertos`,
    );
    fireEvent.blur(points[29]!);
    expect(within(card).queryByTestId("perf-tooltip")).toBeNull();

    fireEvent.mouseEnter(points[5]!);
    expect(within(card).getByTestId("perf-tooltip")).toBeTruthy();
    fireEvent.mouseLeave(svg.parentElement!);
    expect(within(card).queryByTestId("perf-tooltip")).toBeNull();

    const status = within(card).getByRole("status");
    expect(status.textContent).toContain("Sem melhora nas últimas 10 rodadas");
    expect(status.textContent).toContain("Tente subir o nível.");
    expect(within(card).getByTestId("recommendations").textContent).toContain(
      "Praticar multiplicação",
    );

    fireEvent.click(within(card).getByRole("button", { name: "Ver Evolução →" }));
    expect(onProgress).toHaveBeenCalledTimes(1);
  });

  it("shows dash and reason when fewer than 2 unassisted rounds or less than 1 day apart", () => {
    const sameDay: RoundPoint[] = [
      { at: BASE, score: 15 },
      { at: BASE + 3600_000, score: 18 },
    ];
    const { rerender } = render(<PerformanceBlock rounds={sameDay} now={BASE + 3600_000} />);

    const card = screen.getByRole("region", { name: "Desempenho" });
    expect(card.textContent).toContain("—");
    expect(card.textContent).toContain("menos de 2 rodadas com 1 dia entre elas");
    expect(card.textContent).not.toContain("tendência de 4 semanas");
    const svg = within(card).getByRole("img", { name: "Acertos nas últimas 30 rodadas" });
    expect(svg.querySelector("line[stroke-dasharray]")).toBeNull();

    // Also when there is only 1 unassisted round (the other is assisted).
    rerender(
      <PerformanceBlock
        rounds={[
          { at: BASE, score: 15 },
          { at: BASE + 3 * DAY_MS, score: 25, assisted: true },
        ]}
        now={BASE + 3 * DAY_MS}
      />,
    );
    expect(card.textContent).toContain("—");
    expect(card.textContent).toContain("menos de 2 rodadas com 1 dia entre elas");

    // Single round and wide score span without plateauHint.
    rerender(
      <PerformanceBlock
        rounds={[{ at: BASE, score: 100 }]}
        now={BASE}
        plateau={{ since: BASE, slope: 0 }}
      />,
    );
    expect(within(card).getAllByTestId("perf-point")).toHaveLength(1);
    expect(within(card).getByRole("status").textContent).toBe(
      "Sem melhora nas últimas 10 rodadas.",
    );
  });
});

describe("T87 AC-1: PerformanceBlock custom unit", () => {
  it("renders WPM in metrics, weekly trend, SVG aria-label and point tooltips", () => {
    const rounds = makeRounds([42, 50, 58, 64], 3);
    const now = rounds[rounds.length - 1]!.at;

    render(
      <PerformanceBlock
        rounds={rounds}
        now={now}
        unit="WPM"
        subtitle="Rodadas com esta mesma configuração."
        testId="typing-summary"
      />,
    );

    const card = screen.getByRole("region", { name: "Desempenho" });
    expect(card.textContent).toContain("Rodadas com esta mesma configuração.");
    expect(card.textContent).toContain("WPM");
    expect(card.textContent).toContain("WPM por semana");
    expect(card.textContent).not.toContain("acertos");

    within(card).getByRole("img", { name: "WPM nas últimas 30 rodadas" });
    const points = within(card).getAllByTestId("perf-point");
    const expectedDate = new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    }).format(rounds[0]!.at);
    expect(points[0]?.getAttribute("aria-label")).toBe(`${expectedDate} · 42 WPM`);

    fireEvent.mouseEnter(points[0]!);
    expect(within(card).getByTestId("perf-tooltip").textContent).toBe(`${expectedDate} · 42 WPM`);
  });
});

describe("T90 AC-7: PerformanceBlock lowerIsBetter, seconds unit, note and onLearn", () => {
  it("uses Math.min for Melhor and ★ mark when lowerIsBetter is true, and Segundos aria-label for unit s", () => {
    const rounds = makeRounds([42, 18, 30, 25], 2);
    const now = rounds[rounds.length - 1]!.at;

    render(
      <PerformanceBlock
        rounds={rounds}
        now={now}
        unit="s"
        lowerIsBetter
        subtitle="Apenas rodadas completas (5/5)."
        testId="regex-summary"
      />,
    );

    const card = screen.getByRole("region", { name: "Desempenho" });
    const tiles = card.querySelectorAll(".perf-tile");
    expect(tiles[0]?.textContent).toContain("Melhor");
    expect(tiles[0]?.textContent).toContain("18");
    expect(tiles[0]?.textContent).toContain("s");

    const svg = within(card).getByRole("img", { name: "Segundos nas últimas 30 rodadas" });
    expect(svg.textContent).toContain("★ 18");
  });

  it("renders note via perf-note both with and without complete rounds, and forwards onLearn", () => {
    const onLearn = vi.fn();
    const { rerender } = render(
      <PerformanceBlock
        rounds={[]}
        now={BASE}
        unit="s"
        lowerIsBetter
        note="2 rodadas incompletas ficaram fora das métricas."
        recommendations={[
          {
            kind: "low-accuracy",
            drillId: "vim-motion",
            kc: "w",
            lessonId: "motion-wbe",
            message: "Praticar w",
          },
        ]}
        onLearn={onLearn}
        testId="regex-summary"
      />,
    );

    expect(screen.getByTestId("perf-note").textContent).toBe(
      "2 rodadas incompletas ficaram fora das métricas.",
    );
    fireEvent.click(screen.getByRole("button", { name: "Ver lição no Aprender" }));
    expect(onLearn).toHaveBeenCalledWith("motion-wbe");

    rerender(
      <PerformanceBlock
        rounds={makeRounds([24, 19], 2)}
        now={BASE + 2 * DAY_MS}
        unit="s"
        lowerIsBetter
        note="1 rodada incompleta ficou fora das métricas."
        testId="regex-summary"
      />,
    );

    expect(screen.getByTestId("perf-note").textContent).toBe(
      "1 rodada incompleta ficou fora das métricas.",
    );
  });
});
