// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LESSON_STEPS, LessonSteps, STEP_LABELS, initialLessonStep } from "./LessonSteps";

// T77 AC-1: the lesson steps Entender → Ver → Praticar.

function view(done: boolean) {
  return render(
    <LessonSteps
      done={done}
      entender={<p data-testid="e">e</p>}
      ver={<p data-testid="v">v</p>}
      praticar={<p data-testid="p">p</p>}
    />,
  );
}

const stage = () => screen.getByTestId("lesson-stage").textContent;
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("lesson steps model (T77 AC-1)", () => {
  it("LESSON_STEPS lists the three steps in order", () => {
    expect(LESSON_STEPS).toEqual(["entender", "ver", "praticar"]);
  });

  it("STEP_LABELS names each step", () => {
    expect(STEP_LABELS).toEqual({ entender: "Entender", ver: "Ver", praticar: "Praticar" });
  });

  it("initialLessonStep starts a new lesson on entender", () => {
    expect(initialLessonStep(false)).toBe("entender");
  });

  it("initialLessonStep starts a completed lesson on praticar", () => {
    expect(initialLessonStep(true)).toBe("praticar");
  });
});

describe("LessonSteps component (T77 AC-1)", () => {
  it("LessonSteps mounts only the current step and walks forward and back", () => {
    view(false);
    expect(stage()).toBe("Etapa 1 de 3 · Entender");
    expect(screen.getByTestId("e")).toBeTruthy();
    expect(screen.queryByTestId("v")).toBeNull();
    expect(screen.queryByTestId("p")).toBeNull();
    expect(screen.queryByRole("button", { name: "Etapa anterior" })).toBeNull();

    click("Próxima etapa");
    expect(stage()).toBe("Etapa 2 de 3 · Ver");
    expect(screen.queryByTestId("e")).toBeNull();
    expect(screen.getByTestId("v")).toBeTruthy();

    click("Próxima etapa");
    expect(stage()).toBe("Etapa 3 de 3 · Praticar");
    expect(screen.getByTestId("p")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Próxima etapa" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Pular para Praticar" })).toBeNull();

    click("Etapa anterior");
    expect(stage()).toBe("Etapa 2 de 3 · Ver");
  });

  it("LessonSteps marks only the current step in the Etapas group", () => {
    view(false);
    click("Próxima etapa");

    const buttons = within(screen.getByRole("group", { name: "Etapas" })).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["1/3 Entender", "2/3 Ver", "3/3 Praticar"]);
    expect(buttons.map((b) => b.getAttribute("aria-current"))).toEqual([null, "step", null]);
    expect(buttons.map((b) => b.className.includes("btn-primary"))).toEqual([false, true, false]);
    expect(buttons.every((b) => b.classList.contains("btn"))).toBe(true);
  });

  it("LessonSteps jumps straight to a step when its button is clicked", () => {
    view(false);

    click("3/3 Praticar");
    expect(stage()).toBe("Etapa 3 de 3 · Praticar");
    expect(screen.getByTestId("p")).toBeTruthy();

    click("1/3 Entender");
    expect(stage()).toBe("Etapa 1 de 3 · Entender");
    expect(screen.getByTestId("e")).toBeTruthy();

    click("2/3 Ver");
    expect(stage()).toBe("Etapa 2 de 3 · Ver");
    expect(screen.getByTestId("v")).toBeTruthy();
  });

  it("LessonSteps keeps the stage text for screen readers only", () => {
    view(false);

    expect(screen.getByTestId("lesson-stage").classList.contains("visually-hidden")).toBe(true);
  });

  it("LessonSteps navigation buttons are the common Button", () => {
    view(false);

    const nav = ["Próxima etapa", "Pular para Praticar"].map((name) =>
      screen.getByRole("button", { name }),
    );
    expect(nav[0]!.className).toContain("btn-primary");
    expect(nav[1]!.classList.contains("btn")).toBe(true);
    expect(nav[1]!.className).not.toContain("btn-primary");
  });

  it("LessonSteps Pular para Praticar jumps from Entender to the exercise", () => {
    view(false);

    click("Pular para Praticar");
    expect(stage()).toBe("Etapa 3 de 3 · Praticar");
    expect(screen.getByTestId("p")).toBeTruthy();
  });

  it("LessonSteps opens a completed lesson on Praticar and keeps the step when done changes", () => {
    const { rerender } = view(true);
    expect(stage()).toBe("Etapa 3 de 3 · Praticar");

    click("Etapa anterior");
    rerender(
      <LessonSteps
        done={false}
        entender={<p data-testid="e">e</p>}
        ver={<p data-testid="v">v</p>}
        praticar={<p data-testid="p">p</p>}
      />,
    );
    expect(stage()).toBe("Etapa 2 de 3 · Ver");
  });
});
