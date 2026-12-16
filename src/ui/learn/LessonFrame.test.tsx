// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LessonFrame } from "./LessonFrame";

// T140 AC-1: the common lesson frame.

afterEach(cleanup);

describe("LessonFrame (T140 AC-1)", () => {
  it("LessonFrame shows the title as an h2 and the children inside a card", () => {
    render(
      <LessonFrame title="Mover com h j k l" onBack={() => undefined}>
        <p data-testid="body">corpo</p>
      </LessonFrame>,
    );

    const title = screen.getByRole("heading", { level: 2, name: "Mover com h j k l" });
    expect(title).toBeTruthy();
    const card = screen.getByTestId("body").closest(".card");
    expect(card).not.toBeNull();
    expect(card?.contains(title)).toBe(true);
  });

  it("LessonFrame puts Voltar à trilha before the children and calls onBack", () => {
    const onBack = vi.fn();
    render(
      <LessonFrame title="t" onBack={onBack}>
        <p data-testid="body">corpo</p>
      </LessonFrame>,
    );

    const back = screen.getByRole("button", { name: "Voltar à trilha" });
    expect(back.classList.contains("btn")).toBe(true);
    expect(
      back.compareDocumentPosition(screen.getByTestId("body")) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    fireEvent.click(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("LessonFrame shows the optional tag and has no Lições button", () => {
    render(
      <LessonFrame title="t" tag={<span data-testid="tag">sed -E</span>} onBack={() => undefined}>
        <p>x</p>
      </LessonFrame>,
    );

    expect(screen.getByTestId("tag").textContent).toBe("sed -E");
    expect(screen.queryByRole("button", { name: "Lições" })).toBeNull();
  });

  it("LessonFrame without a tag renders no tag slot content", () => {
    render(
      <LessonFrame title="t" onBack={() => undefined}>
        <p>x</p>
      </LessonFrame>,
    );

    expect(screen.queryByTestId("tag")).toBeNull();
  });
});
