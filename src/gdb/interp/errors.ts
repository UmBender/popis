/** A program outside the C++ subset of ADR-T27-1 section 1. */
export class CompileError extends Error {
  readonly line: number;
  constructor(line: number, message: string) {
    super(`line ${String(line)}: ${message}`);
    this.name = "CompileError";
    this.line = line;
  }
}
