// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { sessionItemForSeed } from "../gdb/bugs";
import { memoryStore } from "../storage/history";
import { GDB_TABS, GdbScreen } from "./GdbScreen";

const SEED = 7;

afterEach(cleanup);

function setup() {
  render(
    <GdbScreen
      drill="session"
      clock={manualClock(0)}
      store={memoryStore()}
      newSeed={() => SEED}
      onBack={vi.fn()}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Começar" }));
}

function type(name: string, value: string) {
  const box = screen.getByRole<HTMLInputElement>("textbox", { name });
  fireEvent.change(box, { target: { value } });
  fireEvent.keyDown(box, { key: "Enter" });
}

describe("GdbScreen Session mode (T53 AC-5)", () => {
  it("tabs list Sessão right after Saída", () => {
    const labels = GDB_TABS.map((t) => t.label);
    expect(labels.indexOf("Sessão")).toBe(labels.indexOf("Saída") + 1);
  });

  it("session shows the question and runs typed commands in the transcript", () => {
    setup();
    const item = sessionItemForSeed(SEED);
    expect(screen.getByText(item.question)).toBeTruthy();
    type("Comando gdb", "break main");
    expect(screen.getByText(/Breakpoint 1 at ADDR/)).toBeTruthy();
  });

  it("answering right shows Acertou and the command count against the reference", () => {
    setup();
    const item = sessionItemForSeed(SEED);
    type("Comando gdb", "run");
    type("Resposta", item.answer);
    expect(screen.getByText("Acertou")).toBeTruthy();
    expect(screen.getByText(`1 comandos (referência: ${String(item.script.length)})`)).toBeTruthy();
  });

  it("answering wrong shows Errou and the right answer", () => {
    setup();
    const item = sessionItemForSeed(SEED);
    type("Resposta", "nope");
    expect(screen.getByText("Errou")).toBeTruthy();
    expect(screen.getByText(item.answer)).toBeTruthy();
  });
});
