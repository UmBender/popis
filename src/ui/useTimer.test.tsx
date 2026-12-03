// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import { TIMER_TICK_MS, useTimer } from "./useTimer";

let clock: ManualClock;

beforeEach(() => {
  vi.useFakeTimers();
  clock = manualClock(1000);
});

afterEach(() => {
  vi.useRealTimers();
});

function tick(ms = TIMER_TICK_MS) {
  act(() => {
    clock.advance(ms);
    vi.advanceTimersByTime(ms);
  });
}

describe("T74 AC-3: useTimer", () => {
  it("useTimer starts at the clock time", () => {
    const { result } = renderHook(() => useTimer(clock, true));

    expect(TIMER_TICK_MS).toBe(100);
    expect(result.current[0]).toBe(1000);
  });

  it("useTimer updates now every tick while running", () => {
    const { result } = renderHook(() => useTimer(clock, true));

    tick();
    expect(result.current[0]).toBe(1100);
    tick();
    expect(result.current[0]).toBe(1200);
  });

  it("useTimer calls onTick with the clock time on each tick", () => {
    const onTick = vi.fn();
    renderHook(() => useTimer(clock, true, onTick));

    tick();
    tick();

    expect(onTick.mock.calls).toEqual([[1100], [1200]]);
  });

  it("useTimer stops ticking when running turns false", () => {
    const onTick = vi.fn();
    const { result, rerender } = renderHook(
      ({ running }: { running: boolean }) => useTimer(clock, running, onTick),
      { initialProps: { running: true } },
    );
    tick();

    rerender({ running: false });
    tick();
    tick();

    expect(result.current[0]).toBe(1100);
    expect(onTick).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("useTimer uses the latest onTick without restarting the interval", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { rerender } = renderHook(
      ({ onTick }: { onTick: (t: number) => void }) => useTimer(clock, true, onTick),
      { initialProps: { onTick: first } },
    );
    act(() => {
      clock.advance(50);
      vi.advanceTimersByTime(50);
    });

    rerender({ onTick: second });
    act(() => {
      clock.advance(50);
      vi.advanceTimersByTime(50);
    });

    expect(first).not.toHaveBeenCalled();
    expect(second.mock.calls).toEqual([[1100]]);
  });

  it("useTimer setter overrides now until the next tick", () => {
    const { result } = renderHook(() => useTimer(clock, true));

    act(() => {
      result.current[1](5000);
    });
    expect(result.current[0]).toBe(5000);

    tick();
    expect(result.current[0]).toBe(1100);
  });

  it("useTimer clears its interval on unmount", () => {
    const onTick = vi.fn();
    const { unmount } = renderHook(() => useTimer(clock, true, onTick));

    unmount();
    tick();

    expect(vi.getTimerCount()).toBe(0);
    expect(onTick).not.toHaveBeenCalled();
  });
});
