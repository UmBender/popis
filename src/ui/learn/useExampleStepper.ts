// T77 (ADR-T77-1): the Ver step walks the example one frame at a time;
// nothing plays until the person asks.

export type ExampleStepper = {
  readonly index: number;
  readonly running: boolean;
  next(): void;
  prev(): void;
  toggle(): void;
  restart(): void;
};

export function useExampleStepper(last: number, stepMs: number): ExampleStepper {
  void last;
  void stepMs;
  throw new Error("todo");
}
