import { useEffect, useState } from "react";

// T77 (ADR-T77-1): the Ver step walks the example one frame at a time;
// nothing plays until the person asks.

export type ExampleStepper = {
  readonly index: number;
  readonly running: boolean;
  readonly next: () => void;
  readonly prev: () => void;
  readonly toggle: () => void;
  readonly restart: () => void;
};

export function useExampleStepper(last: number, stepMs: number): ExampleStepper {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const running = playing && index < last;

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setIndex((i) => Math.min(i + 1, last));
    }, stepMs);
    return () => {
      clearInterval(id);
    };
  }, [running, last, stepMs]);

  return {
    index,
    running,
    next: () => {
      setIndex((i) => Math.min(i + 1, last));
    },
    prev: () => {
      setIndex((i) => Math.max(i - 1, 0));
    },
    toggle: () => {
      if (index >= last) setIndex(0);
      setPlaying(index >= last || !playing);
    },
    restart: () => {
      setIndex(0);
      setPlaying(true);
    },
  };
}
