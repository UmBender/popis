// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualClock } from "../core/clock";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { saveTypingLearn } from "../storage/typing-learn";
import { composition } from "../typing/learn/accents";
import { curriculum } from "../typing/learn/curriculum";
import { generateLesson } from "../typing/learn/lesson-text";
import { TypingLearnScreen } from "./TypingLearnScreen";
import { VirtualKeyboard } from "./learn/VirtualKeyboard";

afterEach(cleanup);

const ABNT2 = curriculum("abnt2");
const ALL = ABNT2.flatMap((u) => u.lessons.map((l) => l.id));
const FIRST = ABNT2[0]!.lessons[0]!;

function setup(store: KeyValueStore = memoryStore(), onSelectTab = vi.fn()) {
  render(
    <TypingLearnScreen
      clock={manualClock()}
      store={store}
      newSeed={() => 5}
      onBack={() => undefined}
      onSelectTab={onSelectTab}
    />,
  );
  return { onSelectTab };
}

const shown = () => screen.getByTestId("typing-learn-text").textContent ?? "";
const typeAll = () => {
  for (const ch of shown()) {
    const comp = composition("abnt2", ch);
    if (comp !== null) {
      fireEvent.keyDown(window, { key: "Dead", code: comp.dead.code, shiftKey: comp.dead.shift });
    }
    fireEvent.keyDown(window, { key: ch });
  }
};

describe("TypingLearnScreen flow", () => {
  it("tab bar selects another typing tab", () => {
    const { onSelectTab } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Texto" }));
    expect(onSelectTab).toHaveBeenCalledWith("text");
  });

  it("a passed lesson chip opens that lesson again", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: [FIRST.id], us: [] } });
    setup(store);
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    fireEvent.click(unit.getAllByRole("button")[0]!);
    expect(shown()).toBe(generateLesson("abnt2", FIRST, 5));
  });

  it("back to the path leaves the result", () => {
    setup();
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    fireEvent.click(unit.getAllByRole("button")[0]!);
    typeAll();
    fireEvent.click(
      within(screen.getByRole("region", { name: "Resultado" })).getByRole("button", {
        name: "Voltar à trilha",
      }),
    );
    expect(screen.getByRole("button", { name: "Continuar" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    typeAll();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
  });

  it("keys after the end of the lesson and modified keys change nothing", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shown();
    fireEvent.keyDown(window, { key: text[0]!, ctrlKey: true });
    fireEvent.keyDown(window, { key: "Shift" });
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("100%");
    typeAll();
    fireEvent.keyDown(window, { key: "a" });
    expect(screen.getByRole("region", { name: "Resultado" })).toBeTruthy();
  });

  it("a finished path shows no continue button and no next lesson", () => {
    const store = memoryStore();
    const lastId = ALL[ALL.length - 1]!;
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: ALL.slice(0, -1), us: [] },
      stages: { abnt2: { [lastId]: [1, 2] }, us: {} },
    });
    setup(store);
    expect(screen.getByRole("button", { name: "Continuar" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    // Stage 3 carries a pace target a stopped clock never reaches.
    typeAll();
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada")).toBeTruthy();
    expect(result.getByText(/até 60 s/)).toBeTruthy();
    expect(result.getByText(/≥ 30 ppm/)).toBeTruthy();
    expect(result.queryByRole("button", { name: "Próxima lição" })).toBeNull();
    expect(result.queryByRole("button", { name: "Próximo estágio" })).toBeNull();
  });

  it("stage selector inside a lesson switches between unlocked and completed stages", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1] }, us: {} },
    });
    setup(store);
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    fireEvent.click(unit.getAllByRole("button")[0]!);
    expect(shown()).toBe(generateLesson("abnt2", FIRST, 5, 2));
    const stages = within(screen.getByRole("group", { name: "Estágios" }));
    const buttons = stages.getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect((buttons[0] as HTMLButtonElement).disabled).toBe(false);
    expect((buttons[1] as HTMLButtonElement).disabled).toBe(false);
    expect((buttons[2] as HTMLButtonElement).disabled).toBe(true);
    expect(buttons[1]!.getAttribute("aria-current")).toBe("step");
    fireEvent.click(buttons[0]!);
    expect(shown()).toBe(generateLesson("abnt2", FIRST, 5, 1));
  });

  it("a fully passed path says it is complete", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: ALL, us: [] } });
    setup(store);
    expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull();
    expect(screen.getByText("Trilha completa")).toBeTruthy();
  });

  it("expanding a completed unit opens any of its lessons for re-practice", () => {
    const store = memoryStore();
    const unit0 = ABNT2[0]!;
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: unit0.lessons.map((l) => l.id), us: [] },
    });
    setup(store);

    const row = screen.getByRole("listitem", { name: unit0.title });
    fireEvent.click(row.querySelector("summary")!);
    const lastLesson = unit0.lessons[unit0.lessons.length - 1]!;
    const buttons = within(row).getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]!);
    expect(shown()).toBe(generateLesson("abnt2", lastLesson, 5));
  });

  it("completed track keeps every unit expandable and playable", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: ALL, us: [] } });
    setup(store);

    expect(screen.getByText("Trilha completa")).toBeTruthy();
    for (const unit of ABNT2) {
      const row = screen.getByRole("listitem", { name: unit.title });
      expect(row.textContent).not.toContain("libera ao fechar");
      const details = row.querySelector("details");
      expect(details).not.toBeNull();
      expect(details!.open).toBe(false);
      expect(details!.querySelector("summary")?.textContent).toContain(
        `${unit.lessons.length}/${unit.lessons.length} concluídas`,
      );
    }

    const lastUnit = ABNT2[ABNT2.length - 1]!;
    const lastRow = screen.getByRole("listitem", { name: lastUnit.title });
    fireEvent.click(lastRow.querySelector("summary")!);
    expect(lastRow.querySelector("details")!.open).toBe(true);
    const targetLesson = lastUnit.lessons[0]!;
    fireEvent.click(within(lastRow).getAllByRole("button")[0]!);
    expect(shown()).toBe(generateLesson("abnt2", targetLesson, 5));
  });

  it("virtual keyboard ignores chars that have no key", () => {
    render(<VirtualKeyboard layout="abnt2" next="€" wrong="€" />);
    expect(screen.getByTestId("virtual-keyboard").querySelector("[data-next]")).toBeNull();
    expect(screen.getByTestId("virtual-keyboard").querySelector("[data-wrong]")).toBeNull();
  });
});

describe("TypingLearnScreen keys and fingers", () => {
  it("keys on the path view change nothing", () => {
    setup();
    fireEvent.keyDown(window, { key: "f" });
    expect(screen.getByRole("button", { name: "Continuar" })).toBeTruthy();
    expect(screen.queryByTestId("typing-learn-text")).toBeNull();
  });

  it("the finger of a capital letter adds Shift", () => {
    const store = memoryStore();
    const shift = ABNT2.findIndex((u) => u.id === "shift");
    const before = ABNT2.slice(0, shift).flatMap((u) => u.lessons.map((l) => l.id));
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: before, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const seen: string[] = [];
    for (const ch of shown()) {
      seen.push(screen.getByTestId("typing-learn-finger").textContent ?? "");
      fireEvent.keyDown(window, { key: ch });
    }
    expect(seen.some((label) => label.endsWith(" + Shift"))).toBe(true);
    expect(seen.some((label) => !label.endsWith(" + Shift"))).toBe(true);
  });

  it("Refazer restarts the same stage from an approved result", () => {
    const clock = manualClock();
    let seed = 1;
    render(
      <TypingLearnScreen
        clock={clock}
        store={memoryStore()}
        newSeed={() => seed++}
        onBack={() => undefined}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(shown()).toBe(generateLesson("abnt2", FIRST, 1, 1));
    typeAll();

    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Aprovada")).toBeTruthy();
    fireEvent.click(result.getByRole("button", { name: "Refazer" }));
    expect(shown()).toBe(generateLesson("abnt2", FIRST, 2, 1));
  });
});
