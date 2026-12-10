import { describe, expect, it } from "vitest";
import { evalGdbCommand } from "../format";
import { Machine } from "./machine";
import { parseProgram } from "./parser";

const SOURCE = [
  "#include <iostream>",
  "using namespace std;",
  "int main() {",
  "  int x = 3;",
  "  int y = x + 1;",
  "  return y;",
  "}",
  "",
].join("\n");

function machineAt(line: number): Machine {
  const m = new Machine(parseProgram(SOURCE), "", { stepLimit: 1000, stackSize: 1 << 20 });
  const run = m.run();
  for (let e = run.next(); !e.done; e = run.next()) {
    if (e.value.kind === "line" && e.value.line === line) return m;
  }
  throw new Error(`line ${String(line)} never ran`);
}

describe("Machine memory reads (ADR-T126-1)", () => {
  it("takeReads lists the reads of the line that just ran and then empties", () => {
    const m = machineAt(6);
    const x = m.memory(0).vars.get("x")!;
    const reads = m.takeReads();
    expect(reads).toContainEqual({ address: x.addr, size: 4, line: 5, depth: m.depth });
    expect(m.takeReads()).toEqual([]);
  });

  it("takeReads leaves out the bytes the debugger reads", () => {
    const m = machineAt(5);
    m.takeReads();
    void m.memory(0);
    expect(m.takeReads()).toEqual([]);
  });

  it("assign writes a new value to a variable of the frame", () => {
    const m = machineAt(5);
    expect(m.assign(0, "x", 41n)).toBe(true);
    expect(evalGdbCommand("print x", m.memory(0))).toMatchObject({ ok: true, output: "41" });
    expect(m.assign(0, "nope", 1n)).toBe(false);
  });
});
