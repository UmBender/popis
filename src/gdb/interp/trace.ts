// Runs a catalog program as the gdb oracle does, in the shape of its recording.
import type { InterpProgram, OracleScript, RecordedEnd, RecordedEvent } from "./programs/catalog";
import { startSession, type ExitStatus, type InterpSession, type StopEvent } from "./run";

/** The oracle's cap on how many times it repeats the last command of a script. */
const REPEAT_CAP = 300;

export function programSource(program: InterpProgram): string {
  return program.lines.join("\n") + "\n";
}

function load(program: InterpProgram): InterpSession {
  return startSession(programSource(program), program.input);
}

function recordedEnd(exit: ExitStatus): RecordedEnd {
  if (exit.kind === "step-limit") throw new Error(`no end after ${String(exit.limit)} steps`);
  return exit;
}

function recordedEvent(event: StopEvent): RecordedEvent {
  if (event.kind === "end") return recordedEnd(event.exit);
  const { frame, depth, signal, value } = event;
  return {
    kind: "stop",
    func: frame.func,
    args: frame.args.map((a) => `${a.name}=${a.value}`).join(", "),
    line: frame.line,
    depth,
    ...(signal === undefined ? {} : { signal }),
    ...(value === undefined ? {} : { value }),
  };
}

function run(session: InterpSession, command: "step" | "next" | "finish"): StopEvent {
  const result = session[command]();
  if (!result.ok) throw new Error(result.error);
  return result.event;
}

export function traceScript(program: InterpProgram, script: OracleScript): RecordedEvent[] {
  const session = load(program);
  const events = [recordedEvent(session.current)];
  const repeats = new Array<OracleScript["thenRepeat"]>(REPEAT_CAP).fill(script.thenRepeat);
  for (const command of [...script.commands, ...repeats]) {
    if (session.current.kind === "end") break;
    events.push(recordedEvent(run(session, command)));
  }
  return events;
}

export function runToEnd(program: InterpProgram): { output: string; end: RecordedEnd } {
  const session = load(program);
  let event = session.current;
  while (event.kind !== "end") event = run(session, "next");
  return { output: session.output, end: recordedEnd(event.exit) };
}
