// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { manualClock } from "../core/clock";
import { REGEX_LESSONS } from "../regex/curriculum";
import { memoryStore } from "../storage/history";
import { saveRegexCompleted } from "../storage/regex-learn";
import { App } from "./App";

afterEach(cleanup);

function renderApp(store = memoryStore()) {
  render(<App clock={manualClock(0)} store={store} newSeed={() => 17} />);
}

describe("App navigation", () => {
  it.each(["Comandos", "Comandos (Shell)", "Prática"])(
    "Ver Evolução on %s opens the progress screen",
    (drill) => {
      renderApp();
      fireEvent.click(screen.getByRole("radio", { name: drill }));

      fireEvent.click(screen.getByRole("button", { name: "Ver Evolução →" }));

      expect(screen.getByRole("heading", { level: 1, name: "Evolução" })).toBeTruthy();
    },
  );

  it("Voltar aos níveis leaves the focused regex practice", () => {
    const store = memoryStore();
    const lesson = REGEX_LESSONS.find((l) => l.id === "u6-sed-e")!;
    saveRegexCompleted(store, [lesson.id]);
    renderApp(store);
    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Regex)" }));
    fireEvent.click(screen.getByRole("button", { name: `${lesson.title} — feito` }));
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));

    fireEvent.click(screen.getByRole("button", { name: "Voltar aos níveis" }));

    expect(screen.queryByTestId("regex-practice-focus")).toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Dialeto" })).toBeTruthy();
  });

  it("Enter on a lesson, which has no start button, focuses its input again", () => {
    renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "Aprender (Shell)" }));
    fireEvent.click(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("button")[0]!,
    );
    fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
    const input = document.querySelector<HTMLElement>(
      "[data-panel=area] input, [data-panel=area] textarea",
    )!;
    input.blur();

    fireEvent.keyDown(document.body, { key: "Enter" });

    expect(document.activeElement).toBe(input);
  });

  it("choosing each reference tab writes its address", () => {
    renderApp();
    fireEvent.click(screen.getByRole("radio", { name: "C++" }));

    for (const [name, hash] of [
      ["Biblioteca", "#lib"],
      ["Python", "#py"],
      ["C++", "#cpp"],
    ] as const) {
      fireEvent.click(screen.getByRole("button", { name }));
      expect(window.location.hash).toBe(hash);
    }
    window.history.replaceState(null, "", "/");
  });
});
