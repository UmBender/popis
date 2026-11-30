// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fitPowerLaw, parseDay } from "../../stats/learning";
import { DAY_MS } from "../../stats/summary";
import { ProgressChart } from "./ProgressChart";

const BASE = parseDay("2026-01-01") ?? 0;

describe("ProgressChart", () => {
  it("renders SVG points, assisted symbol, fitted curve, goal line, date axis and screen-reader table", () => {
    const rounds = Array.from({ length: 10 }, (_, i) => ({
      at: BASE + i * 3 * DAY_MS,
      score: 60 - 30 * Math.pow(i + 1, -0.5),
      assisted: i === 4,
    }));
    const fit = fitPowerLaw(rounds);
    const goal = {
      target: 58,
      deadline: "2026-03-01",
      setAt: BASE,
      baseline: 30,
    };
    const { container } = render(
      <ProgressChart
        title="Aritmética 120 s"
        unit="acertos/min"
        rounds={rounds}
        fit={fit}
        goal={goal}
      />,
    );
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    // Unassisted rounds rendered as circles, assisted round rendered as distinct polygon/diamond.
    expect(container.querySelectorAll("circle[data-point='round']")).toHaveLength(9);
    expect(container.querySelectorAll("polygon[data-point='assisted']")).toHaveLength(1);
    expect(container.querySelector("path[data-series='curve']")).not.toBeNull();
    expect(container.querySelector("line[data-series='goal']")).not.toBeNull();
    // Axis shows dates (YYYY-MM-DD or DD/MM), not round numbers.
    expect(svg?.textContent).toContain("01/01");
    // Accessible table inside <details> "Ver como tabela".
    expect(screen.getByText("Ver como tabela")).toBeTruthy();
    expect(screen.getAllByRole("row").length).toBeGreaterThanOrEqual(11);
  });

  it("ProgressChart without a reliable ceiling draws the curve over the observed rounds and keeps the asymptote off the Y axis", () => {
    // Noiseless `60 - 20 * n^(-c)` with 2.05 times the fitted gain still to come:
    // the asymptote (60) is rejected, but is within 1.5 times the best result.
    const c = Math.log(3.05 / 2.05) / Math.log(20);
    const unassisted = Array.from({ length: 20 }, (_, i) => ({
      at: BASE + i * DAY_MS,
      score: 60 - 20 * Math.pow(i + 1, -c),
    }));
    const rounds = [...unassisted, { at: BASE + 25 * DAY_MS, score: 44, assisted: true }];

    const { container } = render(
      <ProgressChart
        title="Texto"
        unit="WPM"
        rounds={rounds}
        fit={fitPowerLaw(rounds)}
        goal={null}
      />,
    );

    const path = container.querySelector("path[data-series='curve']")?.getAttribute("d") ?? "";
    const curveXs = [...path.matchAll(/[ML]([\d.]+),/g)].map((m) => Number(m[1]));
    const roundXs = [...container.querySelectorAll("circle[data-point='round']")].map((el) =>
      Number(Number(el.getAttribute("cx")).toFixed(1)),
    );
    expect(curveXs).toEqual(roundXs);
    expect(container.querySelector("line[data-series='asymptote']")).toBeNull();
    // Y ticks cover the results only (40 to 46.6, padded by 2), not the asymptote.
    const yTicks = [...container.querySelectorAll("svg g > text")].map((el) => el.textContent);
    expect(yTicks).toEqual(["38", "44", "49"]);
  });

  it.each([
    { ceiling: 75, drawn: true },
    { ceiling: 76, drawn: false },
  ])(
    "ProgressChart with a ceiling of $ceiling over a best result of 50 draws the asymptote: $drawn",
    ({ ceiling, drawn }) => {
      const rounds = [
        { at: BASE, score: 40 },
        { at: BASE + DAY_MS, score: 50 },
      ];

      const { container } = render(
        <ProgressChart
          title="Texto"
          unit="WPM"
          rounds={rounds}
          fit={{ ceiling, b: 35, c: 0.5, predict: (n) => ceiling - 35 * Math.pow(n, -0.5) }}
          goal={null}
        />,
      );

      expect(container.querySelector("path[data-series='curve']")).not.toBeNull();
      expect(container.querySelector("line[data-series='asymptote']") !== null).toBe(drawn);
      const yTicks = [...container.querySelectorAll("svg g > text")].map((el) =>
        Number(el.textContent),
      );
      expect(Math.max(...yTicks) >= ceiling).toBe(drawn);
    },
  );

  it("returns null on empty rounds, handles single round, and omits distant asymptote from Y-axis", () => {
    const empty = render(
      <ProgressChart title="Vazio" unit="WPM" rounds={[]} fit={null} goal={null} />,
    );
    expect(empty.container.querySelector("svg")).toBeNull();

    const single = render(
      <ProgressChart
        title="Código"
        unit="WPM"
        rounds={[{ at: BASE, score: 50 }]}
        fit={{ ceiling: 300, b: 250, c: 0.05, predict: () => 50 }}
        goal={null}
      />,
    );
    expect(single.container.querySelector("svg")).not.toBeNull();
    // Distant asymptote (300 > 50 * 1.5) is omitted so the chart is not squished.
    expect(single.container.querySelector("line[data-series='asymptote']")).toBeNull();
  });
});
