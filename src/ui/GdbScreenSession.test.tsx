// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { SESSION_ITEMS, sessionItemForSeed } from "../gdb/bugs";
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

  it("Enter on an empty command and other keys run nothing", () => {
    setup();
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Comando gdb" });
    fireEvent.change(box, { target: { value: "   " } });
    fireEvent.keyDown(box, { key: "Enter" });
    fireEvent.change(box, { target: { value: "run" } });
    fireEvent.keyDown(box, { key: "a" });
    expect(screen.getByTestId("gdb-session-transcript").textContent).toBe("");
    expect(box.value).toBe("run");
  });

  it("a command that prints nothing shows only its prompt line", () => {
    setup();
    type("Comando gdb", "display");
    const transcript = screen.getByTestId("gdb-session-transcript");
    expect(transcript.textContent).toBe("(gdb) display");
    expect(transcript.querySelector("pre")).toBeNull();
  });

  it("Responder answers and other keys in the answer box do not", () => {
    setup();
    const item = sessionItemForSeed(SEED);
    const box = screen.getByRole<HTMLInputElement>("textbox", { name: "Resposta" });
    fireEvent.change(box, { target: { value: item.answer } });
    fireEvent.keyDown(box, { key: "a" });
    expect(screen.queryByText("Acertou")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Responder" }));
    expect(screen.getByText("Acertou")).toBeTruthy();
  });

  it("Próxima sessão draws a new seed and goes back to the start", () => {
    const seeds = [SEED, SEED + 1];
    const newSeed = vi.fn(() => seeds.shift() ?? 0);
    render(
      <GdbScreen
        drill="session"
        clock={manualClock(0)}
        store={memoryStore()}
        newSeed={newSeed}
        onBack={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    type("Resposta", "nope");
    fireEvent.click(screen.getByRole("button", { name: "Próxima sessão" }));
    expect(newSeed).toHaveBeenCalledTimes(2);
    expect(sessionItemForSeed(SEED + 1).question).not.toBe(sessionItemForSeed(SEED).question);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.getByText(sessionItemForSeed(SEED + 1).question)).toBeTruthy();
  });

  it("a session without input shows no Entrada line", () => {
    const seed = Array.from({ length: 1000 }, (_, i) => i).find(
      (s) => sessionItemForSeed(s).input === "",
    );
    expect(SESSION_ITEMS.some((it) => it.input === "")).toBe(true);
    expect(seed).toBeDefined();
    render(
      <GdbScreen
        drill="session"
        clock={manualClock(0)}
        store={memoryStore()}
        newSeed={() => seed!}
        onBack={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    expect(screen.queryByText(/^Entrada:/)).toBeNull();
  });
});
