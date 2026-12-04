// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { newCard } from "../stats/fsrs";
import type { VimReviewCard as Card } from "../storage/review";
import { VimReviewCard } from "./VimReviewCard";

// T78 AC-2: a Revisar card shows the text with the cursor and the target marked,
// the expected answer, and a description without raw backticks.

afterEach(cleanup);

function card(overrides: Partial<Card> = {}): Card {
  return {
    id: "vim.motion#cpp-1#42",
    kind: "vim-motion",
    kc: "f",
    level: 4,
    snippetId: "cpp-1",
    lines: ["int main(int n) {", "  return n;"],
    start: { line: 0, col: 4 },
    target: { line: 0, col: 8 },
    minimum: 2,
    solution: "f(",
    label: "chegar ao `(` com 2 teclas",
    card: newCard(0),
    ...overrides,
  };
}

describe("T78 AC-2: VimReviewCard", () => {
  it("text shows every line joined by newlines", () => {
    render(<VimReviewCard card={card()} />);
    expect(screen.getByTestId("vim-review-text").textContent).toBe(
      "int main(int n) {\n  return n;",
    );
    expect(screen.getByTestId("vim-review-text").tagName).toBe("PRE");
  });

  it("cursor marks the character at start", () => {
    render(<VimReviewCard card={card()} />);
    const cursor = screen.getByTestId("vim-review-cursor");
    expect(cursor.textContent).toBe("m");
    expect(cursor.className).toContain("vim-review-cursor");
  });

  it("target marks the character at target", () => {
    render(<VimReviewCard card={card()} />);
    const target = screen.getByTestId("vim-review-target");
    expect(target.textContent).toBe("(");
    expect(target.className).toContain("vim-review-target");
  });

  it("cursor and target on another line mark the right characters", () => {
    render(
      <VimReviewCard card={card({ start: { line: 1, col: 2 }, target: { line: 1, col: 10 } })} />,
    );
    expect(screen.getByTestId("vim-review-cursor").textContent).toBe("r");
    expect(screen.getByTestId("vim-review-target").textContent).toBe(";");
    expect(screen.getByTestId("vim-review-text").textContent).toBe(
      "int main(int n) {\n  return n;",
    );
  });

  it("start equal to target shows only the cursor", () => {
    render(<VimReviewCard card={card({ target: { line: 0, col: 4 } })} />);
    expect(screen.getByTestId("vim-review-cursor").textContent).toBe("m");
    expect(screen.queryByTestId("vim-review-target")).toBeNull();
  });

  it("cursor on an empty line is a space", () => {
    render(
      <VimReviewCard
        card={card({
          lines: ["a", "", "b"],
          start: { line: 1, col: 0 },
          target: { line: 2, col: 0 },
        })}
      />,
    );
    expect(screen.getByTestId("vim-review-cursor").textContent).toBe(" ");
    expect(screen.getByTestId("vim-review-target").textContent).toBe("b");
  });

  it("target past the end of the line is a space", () => {
    render(
      <VimReviewCard
        card={card({ lines: ["ab"], start: { line: 0, col: 0 }, target: { line: 0, col: 5 } })}
      />,
    );
    expect(screen.getByTestId("vim-review-cursor").textContent).toBe("a");
    expect(screen.getByTestId("vim-review-target").textContent).toBe(" ");
  });

  it("answer shows the solution in a kbd after the word resposta", () => {
    const { container } = render(<VimReviewCard card={card()} />);
    const answer = screen.getByTestId("vim-review-answer");
    expect(answer.tagName).toBe("KBD");
    expect(answer.textContent).toBe("f(");
    expect(container.textContent).toContain("resposta:");
  });

  it("description turns backtick spans into code without backticks", () => {
    render(<VimReviewCard card={card({ label: "usar `w` e depois `$` no fim" })} />);
    const label = screen.getByTestId("vim-review-label");
    expect(label.tagName).toBe("P");
    expect(label.textContent).toBe("usar w e depois $ no fim");
    expect(label.textContent).not.toContain("`");
    const codes = [...label.querySelectorAll("code")].map((c) => c.textContent);
    expect(codes).toEqual(["w", "$"]);
  });

  it("description without backticks is shown as is", () => {
    render(<VimReviewCard card={card({ label: "ir ao fim da linha" })} />);
    const label = screen.getByTestId("vim-review-label");
    expect(label.textContent).toBe("ir ao fim da linha");
    expect(label.querySelector("code")).toBeNull();
  });

  it("buttons call onMark with the id and the grade", () => {
    const onMark = vi.fn();
    render(<VimReviewCard card={card()} onMark={onMark} />);
    fireEvent.click(screen.getByRole("button", { name: "Acertei" }));
    expect(onMark).toHaveBeenLastCalledWith("vim.motion#cpp-1#42", 3);
    fireEvent.click(screen.getByRole("button", { name: "Errei" }));
    expect(onMark).toHaveBeenLastCalledWith("vim.motion#cpp-1#42", 1);
    expect(onMark).toHaveBeenCalledTimes(2);
  });

  it("without onMark there are no buttons", () => {
    render(<VimReviewCard card={card()} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
