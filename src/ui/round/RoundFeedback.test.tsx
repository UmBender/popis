// @vitest-environment jsdom
import { act, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../../core/clock";
import { FLASH_MS, useFlash } from "./flash";
import { RoundFeedback } from "./RoundFeedback";

// T76 AC-2: error and skip feedback shows for FLASH_MS and then goes away.

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock();
});

afterEach(() => {
  vi.useRealTimers();
});

function advance(ms: number) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

describe("round feedback", () => {
  it("flash shows the message until FLASH_MS passes", () => {
    expect(FLASH_MS).toBe(1000);
    const { result } = renderHook(({ value }) => useFlash(value, clock), {
      initialProps: { value: "errou" as string | undefined },
    });
    expect(result.current).toBe("errou");
    advance(FLASH_MS - 1);
    expect(result.current).toBe("errou");
    advance(1);
    expect(result.current).toBeUndefined();
  });

  it("flash restarts when a new message arrives", () => {
    const first = { text: "a" };
    const second = { text: "a" };
    const { result, rerender } = renderHook(({ value }) => useFlash(value, clock), {
      initialProps: { value: first as { text: string } | undefined },
    });
    advance(800);
    rerender({ value: second });
    expect(result.current).toBe(second);
    advance(800);
    expect(result.current).toBe(second);
    advance(200);
    expect(result.current).toBeUndefined();
  });

  it("flash honours a custom duration", () => {
    const { result } = renderHook(({ value }) => useFlash(value, clock, 300), {
      initialProps: { value: "x" as string | undefined },
    });
    advance(299);
    expect(result.current).toBe("x");
    advance(1);
    expect(result.current).toBeUndefined();
  });

  it("round feedback renders nothing without a message", () => {
    const { container } = render(<RoundFeedback message={undefined} clock={clock} />);
    expect(container.innerHTML).toBe("");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("round feedback shows the message as a status and hides it after FLASH_MS", () => {
    render(<RoundFeedback message="Pulada: 1 + 1 = 2" clock={clock} testId="skipped" />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Pulada: 1 + 1 = 2");
    expect(status.className).toBe("round-feedback");
    expect(status.getAttribute("data-testid")).toBe("skipped");
    advance(FLASH_MS);
    expect(screen.queryByTestId("skipped")).toBeNull();
  });

  it("round feedback uses round-feedback as the default test id", () => {
    render(<RoundFeedback message="errou" clock={clock} />);
    expect(screen.getByTestId("round-feedback").textContent).toBe("errou");
  });
});
