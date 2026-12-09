// @vitest-environment jsdom
// Regression T114: the Caça ao WA configuration shows only "8 de 8 marcados"; the group name
// "Classes de bug" exists only as an aria-label. The visible text must read
// "Classes de bug · 8 de 8 marcados".
import { createElement } from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { manualClock } from "../../src/core/clock";
import { memoryStore } from "../../src/storage/history";
import { WaScreen } from "../../src/ui/WaScreen";

afterEach(cleanup);

describe("regression T114 wa-classes-title", () => {
  it("wa config shows the visible text 'Classes de bug · 8 de 8 marcados'", () => {
    render(
      createElement(WaScreen, {
        clock: manualClock(),
        store: memoryStore(),
        newSeed: () => 1,
        onBack: () => undefined,
        onRunning: () => undefined,
      }),
    );
    const group = screen.getByTestId("wa-classes");
    expect(group.textContent).toContain("Classes de bug · 8 de 8 marcados");
  });
});
