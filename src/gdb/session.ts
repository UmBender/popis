// Simulated gdb session over the T27 interpreter (T53 AC-1): prints like gdb 18.1,
// with addresses as `ADDR` and the process number as `N`.
import type { GdbCommandExercise } from "./curriculum";

export interface GdbSession {
  /** Runs one command line; returns what gdb prints, without the final newline. */
  exec(line: string): string;
  /** The program exited or was killed by a signal. */
  readonly ended: boolean;
  /** Non-empty command lines executed so far. */
  readonly commandCount: number;
}

/** Loads `source` (as `sol.cpp`) with `input` on stdin; the program is not running yet. */
export function createGdbSession(source: string, input: string): GdbSession {
  void source;
  void input;
  throw new Error("todo");
}

/** Masks a real gdb transcript: addresses, process number and program path. */
export function maskTranscript(text: string): string {
  void text;
  throw new Error("todo");
}

/** Aprender "executar" mode: runs `typed` from the exercise stop; null outside the T27 subset. */
export function executeLessonCommand(exercise: GdbCommandExercise, typed: string): string | null {
  void exercise;
  void typed;
  throw new Error("todo");
}
