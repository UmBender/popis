// Oracle scripts of the session engine (T53 AC-2), run by `npm run gdb:oracle -- --session`.
export const SESSION_COMMANDS = [
  "advance",
  "break",
  "bt",
  "condition",
  "continue",
  "display",
  "down",
  "finish",
  "frame",
  "ignore",
  "next",
  "print",
  "run",
  "step",
  "tbreak",
  "until",
  "up",
  "watch",
] as const;

export type SessionEdge = "recursion" | "exit" | "watch-scope" | "signal";

export type SessionOracleScript = {
  readonly id: string;
  /** Lines of the program (`sol.cpp`). */
  readonly lines: readonly string[];
  readonly input: string;
  /** gdb command lines, in order. */
  readonly commands: readonly string[];
  readonly edges: readonly SessionEdge[];
};

export const SESSION_ORACLE_SCRIPTS: readonly SessionOracleScript[] = [];
