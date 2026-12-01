import { describe, expect, it } from "vitest";
import { DEFAULT_SCRIPTS, INTERP_PROGRAMS } from "./programs/catalog";
import { RECORDED } from "./programs/recorded";
import { programSource, runToEnd, traceScript } from "./trace";

// T27 AC-2 and AC-4: the interpreter stops where the real gdb 18.1 stopped on the
// g++ 16.2 -O0 binary, as recorded by `npm run gdb:oracle -- --interp --write`.

describe("interpreter against recorded gdb stops (AC-2)", () => {
  for (const program of INTERP_PROGRAMS) {
    for (const script of [...DEFAULT_SCRIPTS, ...program.scripts]) {
      it(`interpreter ${program.id} script ${script.id} stops where gdb stopped`, () => {
        const expected = RECORDED[program.id]?.runs[script.id];
        expect(expected).toBeDefined();
        expect(traceScript(program, script)).toEqual(expected);
      });
    }
  }
});

describe("interpreter output and exit against g++ (AC-1)", () => {
  for (const program of INTERP_PROGRAMS) {
    it(`interpreter ${program.id} run to the end matches g++ output and exit`, () => {
      const recorded = RECORDED[program.id];
      expect(recorded).toBeDefined();
      expect(runToEnd(program)).toEqual({ output: recorded?.output, end: recorded?.end });
    });
  }
});

describe("trace helpers (AC-4)", () => {
  it("program source joins the lines and ends with a newline", () => {
    const program = INTERP_PROGRAMS[0]!;
    const source = programSource(program);
    expect(source.endsWith("}\n")).toBe(true);
    expect(source.split("\n")).toHaveLength(program.lines.length + 1);
    expect(source.split("\n")[3]).toBe(program.lines[3]);
  });
});

describe("oracle catalog (AC-4)", () => {
  it("oracle catalog has at least 20 programs, each recorded with every script", () => {
    expect(INTERP_PROGRAMS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(INTERP_PROGRAMS.map((p) => p.id)).size).toBe(INTERP_PROGRAMS.length);
    expect(Object.keys(RECORDED).sort()).toEqual(INTERP_PROGRAMS.map((p) => p.id).sort());
    for (const program of INTERP_PROGRAMS) {
      const ids = [...DEFAULT_SCRIPTS, ...program.scripts].map((s) => s.id);
      expect(Object.keys(RECORDED[program.id]?.runs ?? {}).sort()).toEqual([...ids].sort());
    }
  });

  it("oracle catalog covers for, while, recursion, early return, struct, array, pointer, SIGSEGV and SIGFPE", () => {
    const text = (id: string): string =>
      INTERP_PROGRAMS.find((p) => p.id === id)?.lines.join("\n") ?? "";
    const all = INTERP_PROGRAMS.map((p) => p.lines.join("\n")).join("\n");
    expect(all).toMatch(/for \(/);
    expect(all).toMatch(/while \(/);
    expect(text("fact")).toMatch(/return n \* fact\(n - 1\);/);
    expect(text("index-of")).toMatch(/return i;/);
    expect(all).toMatch(/struct \w+ \{/);
    expect(all).toMatch(/int \w+\[\d+\]/);
    expect(all).toMatch(/int \*\w+/);
    const signals = Object.values(RECORDED).flatMap((r) =>
      r.end.kind === "signaled" ? [r.end.signal] : [],
    );
    expect(signals).toContain("SIGSEGV");
    expect(signals).toContain("SIGFPE");
    const finishes = Object.values(RECORDED).flatMap((r) =>
      Object.values(r.runs).flatMap((events) =>
        events.filter((e) => e.kind === "stop" && e.value !== undefined),
      ),
    );
    expect(finishes.length).toBeGreaterThanOrEqual(10);
  });
});
