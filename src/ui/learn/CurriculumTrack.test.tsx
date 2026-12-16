// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CurriculumTrack, type CurriculumTrackUnit } from "./CurriculumTrack";

afterEach(cleanup);

const UNITS: readonly CurriculumTrackUnit[] = [
  {
    id: "u1",
    number: 1,
    title: "Primeira",
    lessons: [
      { id: "l1", title: "Lição um" },
      { id: "l2", title: "Lição dois" },
    ],
  },
  {
    id: "u2",
    number: 2,
    title: "Segunda",
    lessons: [
      { id: "l3", title: "Lição três" },
      { id: "l4", title: "Lição quatro" },
    ],
  },
  { id: "u3", number: 3, title: "Terceira", lessons: [{ id: "l5", title: "Lição cinco" }] },
];

function band(title: string): HTMLElement {
  const region = screen.getByRole("region", { name: "Trilha" });
  return within(region).getByRole("listitem", { name: title });
}

function renderTrack(done: readonly string[], onSelectLesson = vi.fn()) {
  render(
    <CurriculumTrack units={UNITS} completedSet={new Set(done)} onSelectLesson={onSelectLesson} />,
  );
  return onSelectLesson;
}

describe("T139 AC-1: CurriculumTrack bands", () => {
  it("titles each band with number and title and shows done/total progress", () => {
    renderTrack(["l1"]);

    expect(within(band("1. Primeira")).getByText("1/2 concluídas")).toBeTruthy();
    expect(within(band("2. Segunda")).getByText("0/2 concluídas")).toBeTruthy();
    expect(within(band("3. Terceira")).getByText("0/1 concluídas")).toBeTruthy();
  });

  it("marks the unit holding the next lesson as current and the rest available, none locked", () => {
    renderTrack(["l1", "l2"]);

    expect(band("1. Primeira").getAttribute("data-status")).toBe("done");
    expect(band("2. Segunda").getAttribute("data-status")).toBe("current");
    expect(band("3. Terceira").getAttribute("data-status")).toBe("available");
  });

  it("with nothing done marks the first unit current and keeps every lesson enabled", () => {
    renderTrack([]);

    expect(band("1. Primeira").getAttribute("data-status")).toBe("current");
    expect(band("2. Segunda").getAttribute("data-status")).toBe("available");
    const region = screen.getByRole("region", { name: "Trilha" });
    for (const button of within(region).getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(false);
    }
  });

  it("collapses a fully done unit in a closed details element", () => {
    renderTrack(["l1", "l2"]);

    const details = band("1. Primeira").querySelector("details");
    expect(details).not.toBeNull();
    expect(details!.open).toBe(false);
    expect(band("2. Segunda").querySelector("details")).toBeNull();
  });

  it("lets a done unit be opened to redo one of its lessons", () => {
    const onSelect = renderTrack(["l1", "l2"]);

    const details = band("1. Primeira").querySelector("details")!;
    details.open = true;
    fireEvent.click(within(band("1. Primeira")).getByRole("button", { name: "Lição um — feito" }));

    expect(onSelect).toHaveBeenCalledWith("l1");
  });

  it("with every lesson done marks every unit done", () => {
    renderTrack(["l1", "l2", "l3", "l4", "l5"]);

    for (const title of ["1. Primeira", "2. Segunda", "3. Terceira"]) {
      expect(band(title).getAttribute("data-status")).toBe("done");
    }
  });
});

describe("T139 AC-2: CurriculumTrack lesson cards", () => {
  it("shows ✓ and Refazer on a done lesson, with the accessible name ending in feito", () => {
    renderTrack(["l1", "l2"]);

    const done = within(band("1. Primeira")).getByRole("button", { name: "Lição um — feito" });
    expect(done.textContent).toBe("Refazer");
    expect(band("1. Primeira").textContent).toContain("✓");
  });

  it("shows a primary Praticar on the next lesson only", () => {
    renderTrack(["l1"]);

    const next = within(band("1. Primeira")).getByRole("button", { name: "Lição dois" });
    expect(next.textContent).toBe("Praticar");
    expect(next.className).toContain("primary");
    expect(screen.getAllByRole("button", { name: /^Lição/, hidden: true })).toHaveLength(5);
    expect(screen.getAllByText("Praticar")).toHaveLength(1);
  });

  it("shows Abrir on the other pending lessons and keeps their name equal to the title", () => {
    renderTrack(["l1"]);

    const other = within(band("2. Segunda")).getByRole("button", { name: "Lição três" });
    expect(other.textContent).toBe("Abrir");
    expect(other.className).not.toContain("primary");
  });

  it("calls onSelectLesson with the lesson id when a card is clicked", () => {
    const onSelect = renderTrack(["l1"]);

    fireEvent.click(screen.getByRole("button", { name: "Lição quatro" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("l4");
  });
});

describe("T139 AC-3: CurriculumTrack Continuar bar", () => {
  it("shows the total of done lessons next to a primary Continuar button", () => {
    renderTrack(["l1", "l3"]);

    const button = screen.getByRole("button", { name: "Continuar" });
    expect(button.className).toContain("primary");
    expect(screen.getByText("2/5 lições feitas")).toBeTruthy();
  });

  it("opens the next uncompleted lesson in curriculum order on Continuar", () => {
    const onSelect = renderTrack(["l1", "l3"]);

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith("l2");
  });

  it("puts the bar before the Trilha region", () => {
    renderTrack([]);

    const bar = document.querySelector(".curriculum-track-bar")!;
    const region = screen.getByRole("region", { name: "Trilha" });
    expect(bar.contains(screen.getByRole("button", { name: "Continuar" }))).toBe(true);
    expect(bar.compareDocumentPosition(region) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("replaces Continuar with Trilha completa when every lesson is done", () => {
    renderTrack(["l1", "l2", "l3", "l4", "l5"]);

    expect(screen.queryByRole("button", { name: "Continuar" })).toBeNull();
    expect(screen.getByText("Trilha completa")).toBeTruthy();
    expect(screen.getByText("5/5 lições feitas")).toBeTruthy();
  });
});
