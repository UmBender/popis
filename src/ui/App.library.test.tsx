// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { manualClock } from "../core/clock";
import { memoryStore } from "../storage/history";
import { App } from "./App";

afterEach(() => {
  cleanup();
  history.replaceState(null, "", "/");
});

describe("T151 AC-1 library route", () => {
  it("a #lib link opens the library entry in the Referência", async () => {
    history.replaceState(null, "", "/#lib/structures/dsu");

    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 1} />);

    const heading = await screen.findByRole(
      "heading",
      { level: 2, name: "DSU (union-find)" },
      { timeout: 4000 },
    );
    expect(heading).toBeDefined();
  });
});
