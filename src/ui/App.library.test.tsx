// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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

describe("T152 AC-2 opens notebook typing from library entry", () => {
  it("clicking Treinar digitação on an entry opens NotebookTypingScreen on that template", async () => {
    history.replaceState(null, "", "/#lib/structures/dsu");

    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 1} />);

    const train = await screen.findByRole(
      "button",
      { name: "Treinar digitação" },
      { timeout: 4000 },
    );
    fireEvent.click(train);

    const code = await screen.findByTestId("notebook-code", {}, { timeout: 4000 });
    expect(code.dataset["templateId"]).toBe("dsu");
    expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Código digitado" }));
  });
});

describe("T153 AC-1 #kactl redirect", () => {
  it("opens the equivalent library entry for a mapped #kactl hash and updates the URL", async () => {
    history.replaceState(null, "", "/#kactl/graph/dinic");

    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 1} />);

    const heading = await screen.findByRole(
      "heading",
      { level: 2, name: "Dinic (fluxo máximo)" },
      { timeout: 4000 },
    );
    expect(heading).toBeDefined();
    expect(window.location.hash).toBe("#lib/graphs/dinic");
  });

  it("opens the Biblioteca cover for an unmapped #kactl hash on hashchange", async () => {
    render(<App clock={manualClock()} store={memoryStore()} newSeed={() => 1} />);

    history.replaceState(null, "", "/#kactl/various/unrolling");
    fireEvent(window, new HashChangeEvent("hashchange"));

    const topics = await screen.findByRole("list", { name: "Tópicos" }, { timeout: 4000 });
    expect(topics).toBeDefined();
    expect(window.location.hash).toBe("#lib");
  });
});
