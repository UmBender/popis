// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { loadEvents } from "../storage/events";
import { memoryStore, type KeyValueStore } from "../storage/history";
import { loadTypingLearn, saveTypingLearn } from "../storage/typing-learn";
import { composition, compositionHint } from "../typing/learn/accents";
import { curriculum } from "../typing/learn/curriculum";
import { keyStroke } from "../typing/learn/layouts";
import { requiredShiftFor } from "../typing/learn/lesson-engine";
import { generateLesson } from "../typing/learn/lesson-text";
import { TypingLearnScreen } from "./TypingLearnScreen";

afterEach(cleanup);

const ABNT2 = curriculum("abnt2");
const US = curriculum("us");
const FIRST = ABNT2[0]!.lessons[0]!;
const SECOND = ABNT2[0]!.lessons[1]!;

function seeds(...values: number[]): () => number {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)]!;
}

function setup(
  store: KeyValueStore = memoryStore(),
  newSeed = seeds(1, 2, 3),
  clock: ManualClock = manualClock(),
) {
  const onRunning = vi.fn();
  render(
    <TypingLearnScreen
      clock={clock}
      store={store}
      newSeed={newSeed}
      onBack={() => undefined}
      onRunning={onRunning}
    />,
  );
  return { store, onRunning, clock };
}

const press = (key: string, init: Partial<KeyboardEventInit> = {}) => {
  fireEvent.keyDown(window, { key, ...init });
};
const typeText = (text: string, clock?: ManualClock, msPerChar = 0) => {
  for (const [i, ch] of [...text].entries()) {
    if (i > 0 && clock !== undefined && msPerChar > 0) clock.advance(msPerChar);
    press(ch);
  }
};
const shownText = () => screen.getByTestId("typing-learn-text").textContent ?? "";
const cursorIndex = () =>
  Array.from(screen.getByTestId("typing-learn-text").children).findIndex(
    (el) => el.getAttribute("data-cursor") === "true",
  );
const isChecked = (el: HTMLElement) =>
  el.getAttribute("aria-checked") === "true" || (el as HTMLInputElement).checked === true;
const wrongFor = (ch: string) => (ch === "a" ? "s" : "a");
const passedUpTo = (unitIndex: number) =>
  ABNT2.slice(0, unitIndex).flatMap((u) => u.lessons.map((l) => l.id));

describe("TypingLearnScreen", () => {
  it("path lists every unit and locks the units after the current one", () => {
    setup();
    const items = within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
      name: /./,
    });
    expect(items.map((li) => li.getAttribute("aria-label"))).toEqual(ABNT2.map((u) => u.title));
    expect(items[1]!.textContent).toContain("libera ao fechar a unidade 1");
    expect(items[ABNT2.length - 1]!.textContent).toContain(
      `libera ao fechar a unidade ${ABNT2.length - 1}`,
    );
    expect(items[0]!.textContent).not.toContain("libera ao fechar");
  });

  it("path enables passed and next lessons and disables locked ones", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: [FIRST.id], us: [] } });
    setup(store);
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    const buttons = unit.getAllByRole("button");
    expect(buttons).toHaveLength(ABNT2[0]!.lessons.length);
    expect(buttons.map((b) => (b as HTMLButtonElement).disabled)).toEqual(
      ABNT2[0]!.lessons.map((_, i) => i > 1),
    );
  });

  it("continue opens the next lesson", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: [FIRST.id], us: [] } });
    const { onRunning } = setup(store, seeds(7));
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(shownText()).toBe(generateLesson("abnt2", SECOND, 7));
    expect(cursorIndex()).toBe(0);
    expect(onRunning).toHaveBeenLastCalledWith(true);
  });

  it("layout choice is saved and progress is per layout", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: [FIRST.id], us: [] } });
    setup(store);
    const group = screen.getByRole("radiogroup", { name: "Teclado" });
    expect(isChecked(within(group).getByRole("radio", { name: "ABNT2" }))).toBe(true);
    fireEvent.click(within(group).getByRole("radio", { name: "US" }));
    expect(loadTypingLearn(store).layout).toBe("us");
    expect(
      within(screen.getByRole("region", { name: "Trilha" })).getAllByRole("listitem", {
        name: /./,
      }),
    ).toHaveLength(US.length);
    const unit = within(screen.getByRole("listitem", { name: US[0]!.title }));
    expect(unit.getAllByRole("button").map((b) => (b as HTMLButtonElement).disabled)).toEqual(
      US[0]!.lessons.map((_, i) => i > 0),
    );
    cleanup();
    setup(store);
    expect(isChecked(screen.getByRole("radio", { name: "US" }))).toBe(true);
  });

  it("lesson advances on the right key and stays on a wrong key", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    press(text[0]!);
    expect(cursorIndex()).toBe(1);
    press(wrongFor(text[1]!));
    expect(cursorIndex()).toBe(1);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe(
      `Esperado: ${text[1] === " " ? "espaço" : text[1]}`,
    );
  });

  it("lesson shows live accuracy", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    expect(screen.getByTestId("round-bar")).toBeTruthy();
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("100%");
    press(wrongFor(text[0]!));
    press(text[0]!);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("50%");
  });

  it("lesson shows the finger of the next key", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    expect(screen.getByTestId("virtual-keyboard")).toBeTruthy();
    expect(screen.getByTestId("typing-learn-finger").textContent).toMatch(/^(E|D) |^polegar/);
    const wrong = wrongFor(text[0]!);
    press(wrong);
    expect(
      screen
        .getByTestId("virtual-keyboard")
        .querySelector('[data-wrong="true"]')
        ?.getAttribute("data-key"),
    ).toBe(wrong);
  });

  it("help fades in the last units", () => {
    const store = memoryStore();
    const cp1 = ABNT2.findIndex((u) => u.id === "cp-1");
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: passedUpTo(cp1), us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    expect(text).toBe(generateLesson("abnt2", ABNT2[cp1]!.lessons[0]!, 1));
    expect(screen.queryByTestId("virtual-keyboard")).toBeNull();
    expect(screen.queryByTestId("typing-learn-finger")).toBeNull();
    press(wrongFor(text[0]!));
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("Tecla errada");
  });

  it("accents lesson takes the dead key then the composed letter", () => {
    const store = memoryStore();
    const accents = ABNT2.findIndex((u) => u.id === "accents");
    expect(accents).toBeGreaterThan(0);
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: passedUpTo(accents), us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    expect(text).toBe(generateLesson("abnt2", ABNT2[accents]!.lessons[0]!, 1));
    const ch = text[0]!;
    const comp = composition("abnt2", ch)!;
    const nextKey = () =>
      screen
        .getByTestId("virtual-keyboard")
        .querySelector('[data-next="true"]')
        ?.getAttribute("data-key");
    expect(screen.getByTestId("typing-learn-compose").textContent).toBe(compositionHint(ch));
    expect(nextKey()).toBe(keyStroke("abnt2", comp.dead.char)!.key);
    press("Dead", { code: comp.dead.code, shiftKey: comp.dead.shift });
    expect(cursorIndex()).toBe(0);
    expect(nextKey()).toBe(comp.letter);
    press(ch);
    expect(cursorIndex()).toBe(1);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("100%");
  });

  it("accents lesson rejects the letter without the dead key", () => {
    const store = memoryStore();
    const accents = ABNT2.findIndex((u) => u.id === "accents");
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: passedUpTo(accents), us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const ch = shownText()[0]!;
    const comp = composition("abnt2", ch)!;
    press(ch);
    expect(cursorIndex()).toBe(0);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe(`Esperado: ${comp.dead.char}`);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("0%");
  });

  it("compose hint is absent outside accented letters", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(screen.queryByTestId("typing-learn-compose")).toBeNull();
  });

  it("ctrl backspace does not change the lesson", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    press(text[0]!);
    press(wrongFor(text[1]!));
    press("Backspace", { ctrlKey: true });
    press("Backspace");
    expect(cursorIndex()).toBe(1);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("50%");
  });

  it("passing stage 1 unlocks stage 2 inside the lesson while keeping the next lesson locked", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    typeText(shownText());
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Aprovada")).toBeTruthy();
    expect(result.getByText(/meta 95%/)).toBeTruthy();
    expect(result.queryByText(/Teclas erradas/)).toBeNull();
    expect(loadTypingLearn(store).stages.abnt2[FIRST.id]).toEqual([1]);
    expect(loadTypingLearn(store).passed.abnt2).toEqual([]);
    fireEvent.click(result.getByRole("button", { name: "Próximo estágio" }));
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 2, 2));
    press("Escape");
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    expect((unit.getAllByRole("button")[1] as HTMLButtonElement).disabled).toBe(true);
  });

  it("completing all 3 stages passes the lesson and unlocks the next lesson", () => {
    const clock = manualClock();
    const { store } = setup(memoryStore(), seeds(1, 2, 3, 4), clock);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    typeText(shownText());
    fireEvent.click(
      within(screen.getByRole("region", { name: "Resultado" })).getByRole("button", {
        name: "Próximo estágio",
      }),
    );
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 2, 2));
    typeText(shownText());
    fireEvent.click(
      within(screen.getByRole("region", { name: "Resultado" })).getByRole("button", {
        name: "Próximo estágio",
      }),
    );
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 3, 3));
    typeText(shownText(), clock, 100);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Aprovada")).toBeTruthy();
    expect(loadTypingLearn(store).stages.abnt2[FIRST.id]).toEqual([1, 2, 3]);
    expect(loadTypingLearn(store).passed.abnt2).toEqual([FIRST.id]);
    fireEvent.click(result.getByRole("button", { name: "Próxima lição" }));
    expect(shownText()).toBe(generateLesson("abnt2", SECOND, 4, 1));
  });

  it("stage 3 displays maxSeconds and min WPM target during the lesson and result", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
    });
    const clock = manualClock();
    setup(store, seeds(1, 2), clock);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    expect(screen.getByTestId("typing-learn-target").textContent).toContain("até 150 s · ≥ 12 ppm");
    typeText(shownText(), clock, 100);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Aprovada")).toBeTruthy();
    expect(result.getByText(/até 150 s/)).toBeTruthy();
    expect(result.getByText(/≥ 12 ppm/)).toBeTruthy();
  });

  it("failing stage 3 by accuracy only reports accuracy failure", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
    });
    const clock = manualClock();
    setup(store, seeds(1), clock);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    for (let i = 0; i < 12; i++) press(wrongFor(text[0]!));
    typeText(text, clock, 100);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada")).toBeTruthy();
    const reason = result.getByTestId("typing-learn-failure-reason").textContent ?? "";
    expect(reason).toMatch(/precisão/i);
    expect(reason).not.toMatch(/ritmo|tempo/i);
  });

  it("failing stage 3 by pace only reports pace failure", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
    });
    const clock = manualClock();
    setup(store, seeds(1), clock);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    typeText(shownText(), clock, 2000);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada")).toBeTruthy();
    const reason = result.getByTestId("typing-learn-failure-reason").textContent ?? "";
    expect(reason).toMatch(/ritmo|tempo/i);
    expect(reason).not.toMatch(/precisão/i);
  });

  it("failing stage 3 by both accuracy and pace reports both criteria", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
    });
    setup(store, seeds(1));
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    for (let i = 0; i < 12; i++) press(wrongFor(text[0]!));
    typeText(text);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada")).toBeTruthy();
    const reason = result.getByTestId("typing-learn-failure-reason").textContent ?? "";
    expect(reason).toMatch(/precisão/i);
    expect(reason).toMatch(/ritmo|tempo/i);
  });

  it("failing a lesson keeps the next locked and retry uses a new text", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    for (let i = 0; i < 5; i++) press(wrongFor(text[0]!));
    typeText(text);
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada")).toBeTruthy();
    expect(
      result.getByText(`Teclas erradas: ${text[0] === " " ? "espaço" : text[0]}`),
    ).toBeTruthy();
    expect(loadTypingLearn(store).passed.abnt2).toEqual([]);
    fireEvent.click(result.getByRole("button", { name: "Tentar de novo" }));
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 2));
    press("Escape");
    const unit = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    expect((unit.getAllByRole("button")[1] as HTMLButtonElement).disabled).toBe(true);
  });

  it("escape leaves the lesson without saving", () => {
    const { store, onRunning } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    press(shownText()[0]!);
    press("Escape");
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    expect(screen.queryByTestId("typing-learn-text")).toBeNull();
    expect(onRunning).toHaveBeenLastCalledWith(false);
    expect(loadTypingLearn(store).passed.abnt2).toEqual([]);
  });

  it("finishing a lesson records one typing.learn event per word", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    typeText(text);
    const events = loadEvents(store).filter((e) => e.drill === "typing.learn");
    const words = text.split(" ");
    expect(events.map((e) => e.extra["w"])).toEqual(words);
    expect(events.every((e) => e.ok && e.kc === `typing.learn.${ABNT2[0]!.id}`)).toBe(true);
    expect(events[0]?.config).toBe(`abnt2|${FIRST.id}`);
    expect(events[0]?.extra["seed"]).toBe(1);
  });

  it("a wrong key is recorded as a wrong stamp and the right key as ok", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    press(wrongFor(text[0]!));
    typeText(text);
    const events = loadEvents(store).filter((e) => e.drill === "typing.learn");
    expect(events[0]?.ok).toBe(false);
    expect(events[0]?.extra["bad"]).toEqual([[text[0], wrongFor(text[0]!)]]);
    expect(events[1]?.ok).toBe(true);
  });

  it("escape after typing records the keys typed", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    press(text[0]!);
    press("Escape");
    const events = loadEvents(store).filter((e) => e.drill === "typing.learn");
    expect(events).toHaveLength(1);
    expect(events[0]?.extra["w"]).toBe(text.split(" ")[0]);
  });

  it("escape without typing records nothing", () => {
    const { store } = setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    press("Escape");
    expect(loadEvents(store)).toEqual([]);
  });

  it("completed units start collapsed with progress count and expand to show all lesson chips", () => {
    const store = memoryStore();
    const unit0 = ABNT2[0]!;
    const unit1 = ABNT2[1]!;
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [...passedUpTo(1), unit1.lessons[0]!.id], us: [] },
    });
    setup(store);

    const completedRow = screen.getByRole("listitem", { name: unit0.title });
    const completedDetails = completedRow.querySelector("details");
    expect(completedDetails).not.toBeNull();
    expect(completedDetails!.open).toBe(false);
    const completedSummary = completedDetails!.querySelector("summary");
    expect(completedSummary?.textContent).toContain(unit0.title);
    expect(completedSummary?.textContent).toContain(
      `${unit0.lessons.length}/${unit0.lessons.length} concluídas`,
    );

    const currentRow = screen.getByRole("listitem", { name: unit1.title });
    expect(currentRow.getAttribute("data-status")).toBe("current");
    expect(currentRow.querySelector("details")).toBeNull();
    expect(within(currentRow).getByText(`1/${unit1.lessons.length} concluídas`)).toBeTruthy();
    expect(within(currentRow).getAllByRole("button")).toHaveLength(unit1.lessons.length);

    fireEvent.click(completedSummary!);
    expect(completedDetails!.open).toBe(true);
    const chips = within(completedDetails!).getAllByRole("button");
    expect(chips).toHaveLength(unit0.lessons.length);
    expect(chips.every((b) => !(b as HTMLButtonElement).disabled)).toBe(true);
    expect(chips.every((b) => b.classList.contains("done"))).toBe(true);
  });

  it("locked future units show the lock hint and render no lesson buttons or details", () => {
    const store = memoryStore();
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: passedUpTo(1), us: [] } });
    setup(store);

    const lockedRow = screen.getByRole("listitem", { name: ABNT2[2]!.title });
    expect(lockedRow.textContent).toContain("libera ao fechar a unidade 2");
    expect(lockedRow.querySelector("details")).toBeNull();
    expect(within(lockedRow).queryAllByRole("button")).toEqual([]);
  });

  it("replaying a passed lesson preserves all progress and records events on pass and fail", () => {
    const store = memoryStore();
    const initialPassed = [...passedUpTo(1), ABNT2[1]!.lessons[0]!.id];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: initialPassed, us: [] } });
    setup(store);

    const unit0Row = screen.getByRole("listitem", { name: ABNT2[0]!.title });
    fireEvent.click(unit0Row.querySelector("summary")!);
    fireEvent.click(within(unit0Row).getAllByRole("button")[0]!);
    const text1 = shownText();
    typeText(text1);
    expect(
      within(screen.getByRole("region", { name: "Resultado" })).getByText("Aprovada"),
    ).toBeTruthy();
    expect(loadTypingLearn(store).passed.abnt2).toEqual(initialPassed);
    const passEvents = loadEvents(store).filter((e) => e.drill === "typing.learn");
    expect(passEvents).toHaveLength(text1.split(" ").length);
    expect(passEvents.every((e) => e.config === `abnt2|${FIRST.id}`)).toBe(true);

    fireEvent.click(
      within(screen.getByRole("region", { name: "Resultado" })).getByRole("button", {
        name: "Voltar à trilha",
      }),
    );
    const unit0RowAfter = screen.getByRole("listitem", { name: ABNT2[0]!.title });
    fireEvent.click(unit0RowAfter.querySelector("summary")!);
    fireEvent.click(within(unit0RowAfter).getAllByRole("button")[0]!);
    const text2 = shownText();
    for (let i = 0; i < 5; i++) press(wrongFor(text2[0]!));
    typeText(text2);
    expect(
      within(screen.getByRole("region", { name: "Resultado" })).getByText("Reprovada"),
    ).toBeTruthy();
    expect(loadTypingLearn(store).passed.abnt2).toEqual(initialPassed);
    const allEvents = loadEvents(store).filter((e) => e.drill === "typing.learn");
    expect(allEvents).toHaveLength(text1.split(" ").length + text2.split(" ").length);
  });

  it("switching keyboard layout resets expanded units to that layout's default", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: passedUpTo(1), us: [] },
    });
    setup(store);

    const abntUnit0 = screen.getByRole("listitem", { name: ABNT2[0]!.title });
    fireEvent.click(abntUnit0.querySelector("summary")!);
    expect(abntUnit0.querySelector("details")!.open).toBe(true);

    const group = screen.getByRole("radiogroup", { name: "Teclado" });
    fireEvent.click(within(group).getByRole("radio", { name: "US" }));
    const usUnit0 = screen.getByRole("listitem", { name: US[0]!.title });
    expect(usUnit0.getAttribute("data-status")).toBe("current");
    expect(within(usUnit0).getAllByRole("button")).toHaveLength(US[0]!.lessons.length);

    fireEvent.click(within(group).getByRole("radio", { name: "ABNT2" }));
    expect(
      screen.getByRole("listitem", { name: ABNT2[0]!.title }).querySelector("details")!.open,
    ).toBe(false);
  });

  it("path uses config layout with Segmented, LearnTrack, and lead subtitle", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [FIRST.id], us: [] },
      stages: { abnt2: { [SECOND.id]: [1] }, us: {} },
    });
    const { container } = render(
      <TypingLearnScreen
        clock={manualClock()}
        store={store}
        newSeed={seeds(1)}
        onBack={() => undefined}
      />,
    );

    const screenEl = container.querySelector(".screen.config.typing-learn");
    expect(screenEl).not.toBeNull();
    expect(screen.getByRole("navigation", { name: "Digitação" })).toBeTruthy();
    expect(screenEl!.querySelector("p.lead")).not.toBeNull();
    expect(screen.getByRole("radiogroup", { name: "Teclado" })).toBeTruthy();
    const continueBtn = screen.getByRole("button", { name: "Continuar" });
    expect(continueBtn.className).toContain("btn-primary");

    const unit0 = within(screen.getByRole("listitem", { name: ABNT2[0]!.title }));
    expect(unit0.getByText("✓")).toBeTruthy();
    expect(unit0.getByText("1/3")).toBeTruthy();
  });

  it("Enter opens next pending lesson from path", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [FIRST.id], us: [] },
      stages: { abnt2: { [SECOND.id]: [1] }, us: {} },
    });
    setup(store, seeds(9));

    const radio = screen.getByRole("radio", { name: "ABNT2" });
    fireEvent.keyDown(radio, { key: "Enter" });
    expect(screen.queryByTestId("typing-learn-text")).toBeNull();

    const continueBtn = screen.getByRole("button", { name: "Continuar" });
    fireEvent.keyDown(continueBtn, { key: "Enter" });
    expect(screen.queryByTestId("typing-learn-text")).toBeNull();

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(shownText()).toBe(generateLesson("abnt2", SECOND, 9, 2));
  });

  it("hides GroupTabs while lesson is active", () => {
    setup();
    expect(screen.getByRole("navigation", { name: "Digitação" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    expect(screen.queryByRole("navigation", { name: "Digitação" })).toBeNull();
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.queryByText("Entender")).toBeNull();
    const backBtn = screen.getByRole("button", { name: "Voltar à trilha" });
    expect(backBtn.className).toContain("btn");

    fireEvent.click(backBtn);
    expect(screen.getByRole("region", { name: "Trilha" })).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "Digitação" })).toBeTruthy();
  });

  it("shows RoundBar live metrics and back button", () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const bar = within(screen.getByTestId("round-bar"));
    expect(bar.getByText("estágio")).toBeTruthy();
    expect(bar.getByTestId("typing-learn-stage").textContent).toBe("1/3");
    expect(bar.getByText("precisão")).toBeTruthy();
    expect(bar.getByTestId("typing-learn-accuracy").textContent).toBe("100%");
    expect(bar.queryByText("tempo")).toBeNull();
    expect(screen.getByRole("button", { name: "Voltar à trilha" })).toBeTruthy();
  });

  it("stage 3 shows live tempo metric in RoundBar", () => {
    const store = memoryStore();
    saveTypingLearn(store, {
      layout: "abnt2",
      passed: { abnt2: [], us: [] },
      stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
    });
    const clock = manualClock();
    setup(store, seeds(1), clock);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const bar = within(screen.getByTestId("round-bar"));
    expect(bar.getByText("tempo")).toBeTruthy();
    expect(bar.getByTestId("typing-learn-stage").textContent).toBe("3/3");
    const text = shownText();
    press(text[0]!);
    clock.advance(4000);
    press(text[1]!);
    expect(bar.getByTestId("typing-learn-time").textContent).toContain("4");
  });

  it("approved result hides GroupTabs, uses pairs grid, offers Refazer, and Enter advances", () => {
    const { store } = setup(memoryStore(), seeds(1, 2));
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    typeText(shownText());

    expect(screen.queryByRole("navigation", { name: "Digitação" })).toBeNull();
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    const title = result.getByText("Aprovada");
    expect(title.getAttribute("data-status")).toBe("passed");
    const pairs = result.getByTestId("typing-learn-result-pairs");
    expect(pairs.tagName).toBe("DL");
    expect(pairs.className).toContain("pairs");
    expect(within(pairs).getByText("Precisão")).toBeTruthy();

    const nextStageBtn = result.getByRole("button", { name: "Próximo estágio" });
    expect(nextStageBtn.className).toContain("btn-primary");
    const redoBtn = result.getByRole("button", { name: "Refazer" });
    expect(redoBtn.className).toContain("btn");
    expect(result.getByRole("button", { name: "Voltar à trilha" }).className).toContain("btn");

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 2, 2));
    expect(loadTypingLearn(store).stages.abnt2[FIRST.id]).toEqual([1]);
  });

  it("failed result Enter retries", () => {
    setup(memoryStore(), seeds(1, 2));
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
    const text = shownText();
    for (let i = 0; i < 5; i++) press(wrongFor(text[0]!));
    typeText(text);

    expect(screen.queryByRole("navigation", { name: "Digitação" })).toBeNull();
    const result = within(screen.getByRole("region", { name: "Resultado" }));
    expect(result.getByText("Reprovada").getAttribute("data-status")).toBe("failed");
    expect(result.getByTestId("typing-learn-result-pairs").tagName).toBe("DL");
    expect(result.queryByRole("button", { name: "Refazer" })).toBeNull();
    const retryBtn = result.getByRole("button", { name: "Tentar de novo" });
    expect(retryBtn.className).toContain("btn-primary");

    fireEvent.keyDown(document.body, { key: "Enter" });
    expect(shownText()).toBe(generateLesson("abnt2", FIRST, 2, 1));
  });

  it("Enter on approved stage 3 advances to next lesson and live timer ticks", () => {
    vi.useFakeTimers();
    try {
      const store = memoryStore();
      saveTypingLearn(store, {
        layout: "abnt2",
        passed: { abnt2: [], us: [] },
        stages: { abnt2: { [FIRST.id]: [1, 2] }, us: {} },
      });
      const clock = manualClock();
      setup(store, seeds(1, 2), clock);
      const continueBtn = screen.getByRole("button", { name: "Continuar" });
      continueBtn.focus();
      expect(document.activeElement).toBe(continueBtn);
      fireEvent.click(continueBtn);
      expect(document.activeElement).not.toBe(continueBtn);

      const text = shownText();
      press(text[0]!);
      clock.advance(2000);
      act(() => {
        vi.advanceTimersByTime(300);
      });
      expect(screen.getByTestId("typing-learn-time").textContent).toBe("2 s");

      for (const ch of text.slice(1)) {
        clock.advance(100);
        press(ch);
      }
      expect(
        within(screen.getByRole("region", { name: "Resultado" })).getByText("Aprovada"),
      ).toBeTruthy();
      fireEvent.keyDown(document.body, { key: "Enter" });
      expect(shownText()).toBe(generateLesson("abnt2", SECOND, 2, 1));
    } finally {
      vi.useRealTimers();
    }
  });

  it("anchor-hold rejects target key when anchor is released and advances when held", () => {
    const store = memoryStore();
    const top1Index = ABNT2.findIndex((u) => u.id === "top-1");
    const top1 = ABNT2[top1Index]!;
    const anchorLessonIndex = top1.lessons.findIndex((l) => l.id === "top-1-anchor-f");
    const beforeAnchor = [
      ...passedUpTo(top1Index),
      ...top1.lessons.slice(0, anchorLessonIndex).map((l) => l.id),
    ];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: beforeAnchor, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const kb = screen.getByTestId("virtual-keyboard");
    const anchorEl = kb.querySelector('[data-key="f"]')!;
    expect(anchorEl.getAttribute("data-anchor")).toBe("true");
    expect(anchorEl.getAttribute("data-anchor-held")).toBe("false");

    const text = shownText();
    press(text[0]!);
    expect(cursorIndex()).toBe(0);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("0%");
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("Segure F enquanto digita");

    fireEvent.keyDown(window, { key: "f", code: "KeyF" });
    expect(anchorEl.getAttribute("data-anchor-held")).toBe("true");
    expect(cursorIndex()).toBe(0);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("0%");

    press(text[0]!);
    expect(cursorIndex()).toBe(1);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("");

    fireEvent.keyUp(window, { key: "f", code: "KeyF" });
    expect(anchorEl.getAttribute("data-anchor-held")).toBe("false");
  });

  it("anchor-hold ignores key repeat on anchor", () => {
    const store = memoryStore();
    const top1Index = ABNT2.findIndex((u) => u.id === "top-1");
    const top1 = ABNT2[top1Index]!;
    const anchorLessonIndex = top1.lessons.findIndex((l) => l.id === "top-1-anchor-f");
    const beforeAnchor = [
      ...passedUpTo(top1Index),
      ...top1.lessons.slice(0, anchorLessonIndex).map((l) => l.id),
    ];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: beforeAnchor, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    fireEvent.keyDown(window, { key: "f", code: "KeyF", repeat: false });
    fireEvent.keyDown(window, { key: "f", code: "KeyF", repeat: true });
    fireEvent.keyDown(window, { key: "f", code: "KeyF", repeat: true });

    expect(cursorIndex()).toBe(0);
    expect(screen.getByTestId("typing-learn-accuracy").textContent).toBe("100%");
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("");
  });

  it("anchor-hold clears held state on blur", () => {
    const store = memoryStore();
    const top1Index = ABNT2.findIndex((u) => u.id === "top-1");
    const top1 = ABNT2[top1Index]!;
    const anchorLessonIndex = top1.lessons.findIndex((l) => l.id === "top-1-anchor-f");
    const beforeAnchor = [
      ...passedUpTo(top1Index),
      ...top1.lessons.slice(0, anchorLessonIndex).map((l) => l.id),
    ];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: beforeAnchor, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const anchorEl = screen.getByTestId("virtual-keyboard").querySelector('[data-key="f"]')!;
    fireEvent.keyDown(window, { key: "f", code: "KeyF" });
    expect(anchorEl.getAttribute("data-anchor-held")).toBe("true");

    fireEvent.blur(window);
    expect(anchorEl.getAttribute("data-anchor-held")).toBe("false");

    const text = shownText();
    press(text[0]!);
    expect(cursorIndex()).toBe(0);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("Segure F enquanto digita");
  });

  it("opposite-shift rejects same-hand shift and accepts opposite-hand shift", () => {
    const store = memoryStore();
    const shiftIndex = ABNT2.findIndex((u) => u.id === "shift");
    const shiftUnit = ABNT2[shiftIndex]!;
    const oppIndex = shiftUnit.lessons.findIndex((l) => l.id === "shift-opposite");
    const beforeOpp = [
      ...passedUpTo(shiftIndex),
      ...shiftUnit.lessons.slice(0, oppIndex).map((l) => l.id),
    ];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: beforeOpp, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const text = shownText();
    let idx = 0;
    while (idx < text.length && requiredShiftFor("abnt2", text[idx]!) === null) {
      press(text[idx]!);
      idx++;
    }
    const ch = text[idx]!;
    const needed = requiredShiftFor("abnt2", ch)!;
    const wrongShift = needed === "ShiftRight" ? "ShiftLeft" : "ShiftRight";
    const expectedHint = needed === "ShiftRight" ? "Use Shift direito" : "Use Shift esquerdo";

    fireEvent.keyDown(window, { key: "Shift", code: wrongShift });
    press(ch);
    expect(cursorIndex()).toBe(idx);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe(expectedHint);
    fireEvent.keyUp(window, { key: "Shift", code: wrongShift });

    fireEvent.keyDown(window, { key: "Shift", code: needed });
    press(ch);
    expect(cursorIndex()).toBe(idx + 1);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe("");
  });

  it("opposite-shift shows explicit Shift hand in finger hint and clears on blur", () => {
    const store = memoryStore();
    const shiftIndex = ABNT2.findIndex((u) => u.id === "shift");
    const shiftUnit = ABNT2[shiftIndex]!;
    const oppIndex = shiftUnit.lessons.findIndex((l) => l.id === "shift-opposite");
    const beforeOpp = [
      ...passedUpTo(shiftIndex),
      ...shiftUnit.lessons.slice(0, oppIndex).map((l) => l.id),
    ];
    saveTypingLearn(store, { layout: "abnt2", passed: { abnt2: beforeOpp, us: [] } });
    setup(store);
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    const text = shownText();
    let idx = 0;
    while (idx < text.length && requiredShiftFor("abnt2", text[idx]!) === null) {
      press(text[idx]!);
      idx++;
    }
    const ch = text[idx]!;
    const needed = requiredShiftFor("abnt2", ch)!;
    const expectedLabel = needed === "ShiftRight" ? "Shift direito" : "Shift esquerdo";
    expect(screen.getByTestId("typing-learn-finger").textContent).toContain(expectedLabel);

    fireEvent.keyDown(window, { key: "Shift", code: needed });
    fireEvent.blur(window);
    press(ch);
    expect(cursorIndex()).toBe(idx);
    expect(screen.getByTestId("typing-learn-hint").textContent).toBe(
      needed === "ShiftRight" ? "Use Shift direito" : "Use Shift esquerdo",
    );
  });
});
