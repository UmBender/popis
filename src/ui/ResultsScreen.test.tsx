// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Attempt } from "../session/engine";
import { ResultsScreen } from "./ResultsScreen";

// T76 AC-3: the analysis moves to the results, including the verdict queue.

const problem = { skill: "arithmetic.add", prompt: "1 + 1", answer: "2", seed: 1, params: null };

const LOG: readonly Attempt[] = [
  { problem, outcome: "correct", timeMs: 1000, corrections: 1 },
  { problem, outcome: "skipped", timeMs: 2000, corrections: 0 },
  { problem, outcome: "timeout", timeMs: 500, corrections: 0 },
];

function setup(corrections?: number, onReview?: () => void) {
  render(
    <ResultsScreen
      log={LOG}
      mode="arithmetic"
      seed={7}
      durationMs={30_000}
      best={1}
      corrections={corrections}
      onPlayAgain={vi.fn()}
      onConfigure={vi.fn()}
      onReview={onReview}
    />,
  );
}

describe("results verdict queue", () => {
  it("results screen shows the verdict queue of the round", () => {
    setup(2);
    const queue = screen.getByRole("list", { name: "Submissões" });
    const marks = within(queue).getAllByRole("listitem");
    expect(marks.map((m) => m.textContent)).toEqual(["WA", "AC", "SK", "WA", "WA"]);
    expect(marks.at(-1)?.className).toContain("now");
  });

  it("results screen counts no pending corrections by default", () => {
    setup();
    const queue = screen.getByRole("list", { name: "Submissões" });
    expect(
      within(queue)
        .getAllByRole("listitem")
        .map((m) => m.textContent),
    ).toEqual(["WA", "AC", "SK"]);
  });

  it("results screen renders Revisar erros button and calls onReview", () => {
    const onReview = vi.fn();
    const view = render(
      <ResultsScreen
        log={LOG}
        mode="arithmetic"
        seed={7}
        durationMs={30_000}
        best={1}
        onPlayAgain={vi.fn()}
        onConfigure={vi.fn()}
        onReview={onReview}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Revisar erros" }));
    expect(onReview).toHaveBeenCalledTimes(1);

    view.rerender(
      <ResultsScreen
        log={LOG}
        mode="arithmetic"
        seed={7}
        durationMs={30_000}
        best={1}
        onPlayAgain={vi.fn()}
        onConfigure={vi.fn()}
      />,
    );
    expect(screen.queryByRole("button", { name: "Revisar erros" })).toBeNull();
  });
});
