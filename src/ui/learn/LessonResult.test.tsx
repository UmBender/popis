// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LessonResult, useLessonEscape } from "./LessonResult";

// T141 AC-2, AC-3, AC-4, AC-5: the result card and the shortcut hooks of the lesson.

afterEach(cleanup);

function setup(over: Partial<Parameters<typeof LessonResult>[0]> = {}) {
  const fns = { onNext: vi.fn(), onRetry: vi.fn(), onPractice: vi.fn(), onBack: vi.fn() };
  render(<LessonResult exercises={2} errors={1} {...fns} {...over} />);
  return fns;
}

describe("T141 AC-2: LessonResult card", () => {
  it("card shows the title Lição concluída and the learn-done test id", () => {
    setup();

    const card = screen.getByTestId("learn-done");
    expect(card.querySelector("h2")?.textContent).toBe("Lição concluída");
    expect(card.querySelector("h2")?.className).toContain("lesson-result-title");
  });

  it("card lists Exercícios and Erros in a pairs list", () => {
    setup({ exercises: 3, errors: 4 });

    const pairs = screen.getByTestId("learn-done").querySelector("dl.pairs")!;
    const terms = Array.from(pairs.querySelectorAll("dt")).map((n) => n.textContent);
    const values = Array.from(pairs.querySelectorAll("dd")).map((n) => n.textContent);
    expect(terms).toEqual(["Exercícios", "Erros"]);
    expect(values).toEqual(["3", "4"]);
  });

  it("card labels the second value Teclas when errorLabel is Teclas", () => {
    setup({ errorLabel: "Teclas", errors: 12 });

    const pairs = screen.getByTestId("learn-done").querySelector("dl.pairs")!;
    expect(Array.from(pairs.querySelectorAll("dt")).map((n) => n.textContent)).toEqual([
      "Exercícios",
      "Teclas",
    ]);
    expect(pairs.querySelectorAll("dd")[1]?.textContent).toBe("12");
  });

  it("card renders its children below the pairs", () => {
    setup({ children: <pre data-testid="extra">saída</pre> });

    expect(screen.getByTestId("learn-done").contains(screen.getByTestId("extra"))).toBe(true);
  });
});

describe("T141 AC-3: LessonResult actions", () => {
  it("Próxima lição is the primary button and calls onNext", () => {
    const fns = setup();

    const button = screen.getByRole("button", { name: "Próxima lição" });
    expect(button.className).toContain("btn-primary");
    fireEvent.click(button);
    expect(fns.onNext).toHaveBeenCalledTimes(1);
  });

  it("Refazer, Treinar and Voltar à trilha call their handlers", () => {
    const fns = setup();

    fireEvent.click(screen.getByRole("button", { name: "Refazer" }));
    fireEvent.click(screen.getByRole("button", { name: "Treinar" }));
    fireEvent.click(screen.getByRole("button", { name: "Voltar à trilha" }));

    expect(fns.onRetry).toHaveBeenCalledTimes(1);
    expect(fns.onPractice).toHaveBeenCalledTimes(1);
    expect(fns.onBack).toHaveBeenCalledTimes(1);
  });

  it("Treinar is absent when the lesson has no practice", () => {
    setup({ onPractice: undefined });

    expect(screen.queryByRole("button", { name: "Treinar" })).toBeNull();
    expect(screen.getByRole("button", { name: "Refazer" })).toBeTruthy();
  });

  it("without a next lesson the card says Trilha completa and has no Próxima lição", () => {
    setup({ onNext: null });

    expect(screen.getByText("Trilha completa")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próxima lição" })).toBeNull();
    expect(
      screen.getByTestId("learn-done").querySelector(".btn-primary"),
      "no primary advance button",
    ).toBeNull();
  });
});

describe("T141 AC-4: Enter on the result", () => {
  it("plain Enter on the page calls onNext once", () => {
    const fns = setup();

    fireEvent.keyDown(document.body, { key: "Enter" });

    expect(fns.onNext).toHaveBeenCalledTimes(1);
  });

  it("Enter with defaultPrevented, repeat or a modifier does nothing", () => {
    const fns = setup();

    const prevented = new KeyboardEvent("keydown", { key: "Enter", cancelable: true });
    prevented.preventDefault();
    document.body.dispatchEvent(prevented);
    fireEvent.keyDown(document.body, { key: "Enter", repeat: true });
    fireEvent.keyDown(document.body, { key: "Enter", ctrlKey: true });
    fireEvent.keyDown(document.body, { key: "Enter", metaKey: true });
    fireEvent.keyDown(document.body, { key: "Enter", altKey: true });

    expect(fns.onNext).not.toHaveBeenCalled();
  });

  it("Enter on a button does not call onNext (the button keeps its own action)", () => {
    const fns = setup();

    fireEvent.keyDown(screen.getByRole("button", { name: "Refazer" }), { key: "Enter" });

    expect(fns.onNext).not.toHaveBeenCalled();
  });

  it("Enter on the last lesson does nothing", () => {
    const fns = setup({ onNext: null });

    fireEvent.keyDown(document.body, { key: "Enter" });

    expect(fns.onBack).not.toHaveBeenCalled();
    expect(fns.onRetry).not.toHaveBeenCalled();
  });

  it("Enter after the card is gone does not call onNext", () => {
    const fns = { onNext: vi.fn(), onRetry: vi.fn(), onBack: vi.fn() };
    const view = render(<LessonResult exercises={2} errors={0} {...fns} />);

    view.unmount();
    fireEvent.keyDown(document.body, { key: "Enter" });

    expect(fns.onNext).not.toHaveBeenCalled();
  });
});

function Probe({ onBack }: { readonly onBack: () => void }) {
  useLessonEscape(onBack);
  return null;
}

describe("T141 AC-5: Esc leaves the lesson", () => {
  it("Escape calls onBack", () => {
    const onBack = vi.fn();
    render(<Probe onBack={onBack} />);

    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("Escape with defaultPrevented (the Vim editor took it) does nothing", () => {
    const onBack = vi.fn();
    render(<Probe onBack={onBack} />);

    const event = new KeyboardEvent("keydown", { key: "Escape", cancelable: true });
    event.preventDefault();
    document.body.dispatchEvent(event);

    expect(onBack).not.toHaveBeenCalled();
  });

  it("Escape after unmount does nothing", () => {
    const onBack = vi.fn();
    const view = render(<Probe onBack={onBack} />);

    view.unmount();
    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(onBack).not.toHaveBeenCalled();
  });
});
