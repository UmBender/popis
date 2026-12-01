import type { MemoryState } from "../memory";
import type { ProgramAst } from "./ast";
import type { ExitStatus, FrameInfo, SessionOptions, Signal } from "./run";

export type ExecEvent =
  | { readonly kind: "line"; readonly line: number; readonly depth: number }
  | { readonly kind: "call"; readonly depth: number }
  | {
      readonly kind: "return";
      readonly depth: number;
      readonly value: string | undefined;
      readonly statementCall: boolean;
    }
  | { readonly kind: "fault"; readonly signal: Signal };

/** Executes a parsed program, pausing at every event. */
export class Machine {
  constructor(_program: ProgramAst, _input: string, _options: Required<SessionOptions>) {
    throw new Error("todo");
  }

  get output(): string {
    throw new Error("todo");
  }

  run(): Generator<ExecEvent, ExitStatus> {
    throw new Error("todo");
  }

  frames(): FrameInfo[] {
    throw new Error("todo");
  }

  /** Memory of the frame at `level`; with no frame left, only the globals. */
  memory(_level: number): MemoryState {
    throw new Error("todo");
  }
}
