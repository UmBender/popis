// Execution API of the simulated GDB session (ADR-T27-1 sections 4 and 5).
import type { MemoryState } from "../memory";

export type Signal = "SIGSEGV" | "SIGFPE";

export type ExitStatus =
  | { readonly kind: "exited"; readonly code: number }
  | { readonly kind: "signaled"; readonly signal: Signal }
  | { readonly kind: "step-limit"; readonly limit: number };

export type FrameArg = { readonly name: string; readonly value: string };

export type FrameInfo = {
  /** 0 is the innermost frame. */
  readonly level: number;
  readonly func: string;
  /** In callers, the line of the call; 0 in the libc frame. */
  readonly line: number;
  readonly args: readonly FrameArg[];
};

export type StopEvent =
  | {
      readonly kind: "stop";
      readonly frame: FrameInfo;
      readonly depth: number;
      readonly signal?: Signal;
      readonly value?: string;
    }
  | { readonly kind: "end"; readonly exit: ExitStatus };

export type CommandResult =
  { readonly ok: true; readonly event: StopEvent } | { readonly ok: false; readonly error: string };

export type SessionOptions = { readonly stepLimit?: number; readonly stackSize?: number };

export const DEFAULT_STEP_LIMIT = 100_000;
export const DEFAULT_STACK_SIZE = 1_048_576;
export const ERR_NOT_RUNNING = "The program is not being run.";
export const ERR_FINISH_OUTERMOST = '"finish" not meaningful in the outermost frame.';
export const LIBC_FRAME = "__libc_start_call_main";

export interface InterpSession {
  /** The current stop or the end; a command with an error leaves it unchanged. */
  readonly current: StopEvent;
  /** Everything the program has written to stdout. */
  readonly output: string;
  /** Innermost first; empty after the end. */
  frames(): readonly FrameInfo[];
  /** Throws `RangeError` for a level outside `[0, frames().length)`. */
  memory(level?: number): MemoryState;
  step(): CommandResult;
  next(): CommandResult;
  finish(): CommandResult;
}

/** Loads a program with its input and runs gdb's `start`. */
export function startSession(
  _source: string,
  _input: string,
  _options?: SessionOptions,
): InterpSession {
  throw new Error("todo");
}
