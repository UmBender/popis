// Runs a catalog program as the gdb oracle does, in the shape of its recording.
import type { InterpProgram, OracleScript, RecordedEnd, RecordedEvent } from "./programs/catalog";

export function programSource(_program: InterpProgram): string {
  throw new Error("todo");
}

export function traceScript(_program: InterpProgram, _script: OracleScript): RecordedEvent[] {
  throw new Error("todo");
}

export function runToEnd(_program: InterpProgram): { output: string; end: RecordedEnd } {
  throw new Error("todo");
}
