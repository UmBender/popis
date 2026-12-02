// Execution API of the simulated GDB session (ADR-T27-1 sections 4 and 5).
import type { MemoryState } from "../memory";
import { Machine, type ExecEvent } from "./machine";
import { parseProgram } from "./parser";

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

type Command = "step" | "next" | "finish";

type Stop = Extract<StopEvent, { kind: "stop" }>;

/** Where gdb stops after `main` returns, in the C library. */
const LIBC_STOP: Stop = {
  kind: "stop",
  frame: { level: 0, func: LIBC_FRAME, line: 0, args: [] },
  depth: 3,
};

/** gdb's stepping commands over the line events of the machine (section 4). */
class Session implements InterpSession {
  private readonly events: Generator<ExecEvent, ExitStatus>;
  /** Set on the last stop of the program: any further command ends it. */
  private ending: ExitStatus | null = null;
  private stop: StopEvent;

  constructor(private readonly machine: Machine) {
    this.events = machine.run();
    this.stop = this.advance("start");
  }

  get current(): StopEvent {
    return this.stop;
  }

  get output(): string {
    return this.machine.output;
  }

  private get frameCount(): number {
    if (this.stop.kind === "end") return 0;
    // In the libc stop the program has no frame left, but gdb shows one.
    return this.ending?.kind === "exited" ? 1 : this.machine.depth;
  }

  frames(): readonly FrameInfo[] {
    if (this.stop.kind === "end") return [];
    return this.ending?.kind === "exited" ? [LIBC_STOP.frame] : this.machine.frames();
  }

  memory(level = 0): MemoryState {
    if (!Number.isInteger(level) || level < 0 || level >= this.frameCount) {
      throw new RangeError(`No frame at level ${String(level)}.`);
    }
    return this.machine.memory(level);
  }

  step(): CommandResult {
    return this.command("step");
  }

  next(): CommandResult {
    return this.command("next");
  }

  finish(): CommandResult {
    return this.command("finish");
  }

  private command(command: Command): CommandResult {
    if (this.stop.kind === "end") return { ok: false, error: ERR_NOT_RUNNING };
    if (this.ending !== null) {
      this.stop = { kind: "end", exit: this.ending };
    } else if (command === "finish" && this.machine.depth === 1) {
      return { ok: false, error: ERR_FINISH_OUTERMOST };
    } else {
      this.stop = this.advance(command);
    }
    return { ok: true, event: this.stop };
  }

  private stopHere(extra?: { signal?: Signal; value?: string }): Stop {
    return { kind: "stop", frame: this.machine.frame(0), depth: this.machine.depth, ...extra };
  }

  /** Runs the program up to where `command` stops. */
  private advance(command: Command | "start"): StopEvent {
    const starting = command === "start";
    // The frame the command was given in, by depth, and its current line.
    let depth = starting ? 1 : this.machine.depth;
    let line = starting ? 0 : this.machine.line;
    let entering = false;
    // Set once `finish` has to run on to the caller's next line.
    let returned: { value?: string } | null = null;

    for (;;) {
      const result = this.events.next();
      if (result.done === true) {
        if (result.value.kind !== "exited") return { kind: "end", exit: result.value };
        this.ending = result.value;
        return LIBC_STOP;
      }
      const event = result.value;
      switch (event.kind) {
        case "fault":
          this.ending = { kind: "signaled", signal: event.signal };
          return this.stopHere({ signal: event.signal });
        case "call":
          if (command === "step" && event.depth === depth + 1) entering = true;
          break;
        case "return": {
          if (event.depth !== depth) break;
          depth--;
          // The caller goes on in the middle of the line of the call.
          line = this.machine.line;
          if (command !== "finish") break;
          const value = event.value === undefined ? {} : { value: event.value };
          if (!event.statementCall) return this.stopHere(value);
          returned = value;
          break;
        }
        case "line":
          if (entering && event.depth === depth + 1) return this.stopHere();
          if (event.depth !== depth) break;
          if (returned !== null) return this.stopHere(returned);
          if (command !== "finish" && event.line !== line) return this.stopHere();
          break;
      }
    }
  }
}

/** Loads a program with its input and runs gdb's `start`. */
export function startSession(
  source: string,
  input: string,
  options: SessionOptions = {},
): InterpSession {
  const { stepLimit = DEFAULT_STEP_LIMIT, stackSize = DEFAULT_STACK_SIZE } = options;
  return new Session(new Machine(parseProgram(source), input, { stepLimit, stackSize }));
}
