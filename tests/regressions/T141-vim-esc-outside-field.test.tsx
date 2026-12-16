// @vitest-environment jsdom
// Bug: in the Praticar step of a Vim lesson, Esc left the lesson when the focus was
// outside the exercise field (after a click on the page or on a step button). Esc is
// an editor key there: it must keep the lesson open and give the field its focus back.
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { manualClock } from "../../src/core/clock";
import { memoryStore } from "../../src/storage/history";
import { App } from "../../src/ui/App";

afterEach(cleanup);

function openVimExercise(): HTMLElement {
  render(<App clock={manualClock(0)} store={memoryStore()} newSeed={() => 11} narrow={false} />);
  fireEvent.click(screen.getByRole("radio", { name: "Aprender" }));
  fireEvent.click(screen.getByRole("button", { name: "Continuar" }));
  fireEvent.click(screen.getByRole("button", { name: "3/3 Praticar" }));
  return screen.getByRole("textbox", { name: "Teclas do Vim" });
}

describe("regression T141 vim esc outside field", () => {
  it("Esc on the page in the Vim exercise keeps the lesson and focuses the field", () => {
    const field = openVimExercise();
    field.blur();

    fireEvent.keyDown(document.body, { key: "Escape" });

    expect(screen.getByTestId("learn-step").textContent).toBe("Exercício 1 de 3");
    expect(document.activeElement).toBe(field);
  });

  it("Esc on a step button in the Vim exercise keeps the lesson and focuses the field", () => {
    const field = openVimExercise();
    const button = screen.getByRole("button", { name: "3/3 Praticar" });
    button.focus();

    fireEvent.keyDown(button, { key: "Escape" });

    expect(screen.getByTestId("learn-step").textContent).toBe("Exercício 1 de 3");
    expect(document.activeElement).toBe(field);
  });
});
