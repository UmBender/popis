// Simulated gdb session over the T27 interpreter (T53 AC-1): prints like gdb 18.1,
// with addresses as `ADDR` and the process number as `N`.
import { parseCommand, resolveCommandName, type GdbAction, type Location } from "./commands";
import type { GdbCommandExercise, GdbLessonExercise } from "./curriculum";
import { evalGdbCommand } from "./format";
import { evalExpr } from "./expr";
import type { FunctionDef, Stmt } from "./interp/ast";
import { Machine, type ExecEvent, type MemoryRead } from "./interp/machine";
import { parseProgram } from "./interp/parser";
import { DEFAULT_STACK_SIZE, DEFAULT_STEP_LIMIT, type ExitStatus, type Signal } from "./interp/run";
import { sizeOf, typeName } from "./memory";
import { programById, type GdbProgram } from "./programs";

export interface GdbSession {
  /** Runs one command line; returns what gdb prints, without the final newline. */
  exec(line: string): string;
  /** The program exited or was killed by a signal. */
  readonly ended: boolean;
  /** Non-empty command lines executed so far. */
  readonly commandCount: number;
}

type Breakpoint = {
  readonly id: number;
  readonly line: number;
  readonly func: string;
  readonly temporary: boolean;
  /** Set by `break` without a location: info breakpoints shows only the file and line. */
  readonly bare: boolean;
  cond: string | null;
  ignore: number;
  enabled: boolean;
  hits: number;
};

/** `watch` stops on writes, `rwatch` on reads, `awatch` on both (ADR-T126-1). */
type WatchMode = "watch" | "rwatch" | "awatch";

type Watchpoint = {
  readonly id: number;
  readonly mode: WatchMode;
  /** The bytes a read has to touch; empty for `watch`, which compares values. */
  readonly address: bigint;
  readonly size: number;
  readonly expr: string;
  readonly label: string;
  /** Depth of the frame the expression belongs to; 0 for globals. */
  readonly depth: number;
  old: string;
  enabled: boolean;
  hits: number;
  ignore: number;
  /** Disabled, and its frame returned while another watchpoint stopped the program. */
  left: boolean;
};

const WATCH_TITLE: Record<WatchMode, string> = {
  watch: "Hardware watchpoint",
  rwatch: "Hardware read watchpoint",
  awatch: "Hardware access (read/write) watchpoint",
};

const WATCH_TYPE: Record<WatchMode, string> = {
  watch: "hw watchpoint",
  rwatch: "read watchpoint",
  awatch: "acc watchpoint",
};

function watchTitle(w: Watchpoint): string {
  return `${WATCH_TITLE[w.mode]} ${String(w.id)}: ${w.label}`;
}

type Display = { readonly id: number; readonly expr: string };

type Goal =
  | { readonly kind: "continue" }
  | { readonly kind: "step" | "next" }
  | { readonly kind: "finish"; readonly depth: number }
  | { readonly kind: "until" | "advance"; readonly line: number };

const SIGNAL_TEXT: Record<Signal, string> = {
  SIGSEGV: "Segmentation fault",
  SIGFPE: "Arithmetic exception",
};

/** Splits `<lhs> = <rhs>` on the first top-level `=`, ignoring `==`, `!=`, `<=`, `>=` and quotes. */
function findTopLevelAssign(arg: string): { target: string; expr: string } | null {
  let depth = 0;
  for (let i = 0; i < arg.length; i++) {
    const ch = arg[i]!;
    if (ch === "'" || ch === '"') {
      i += 1;
      while (i < arg.length) {
        if (arg[i] === "\\") i += 2;
        else if (arg[i] === ch) break;
        else i += 1;
      }
      continue;
    }
    if (ch === "(" || ch === "[") {
      depth += 1;
      continue;
    }
    if (ch === ")" || ch === "]") {
      if (depth > 0) depth -= 1;
      continue;
    }
    if (depth === 0 && ch === "=") {
      const prev = i > 0 ? arg[i - 1] : "";
      const next = i + 1 < arg.length ? arg[i + 1] : "";
      if (prev === "=" || next === "=" || prev === "!" || prev === "<" || prev === ">") {
        continue;
      }
      const target = arg.slice(0, i).trim();
      const expr = arg.slice(i + 1).trim();
      if (target.length === 0 || expr.length === 0) return null;
      return { target, expr };
    }
  }
  return null;
}

/** The evaluator's errors, worded like gdb. */
function gdbError(error: string): string {
  return error
    .replace(/^unknown symbol "(.*)"$/, 'No symbol "$1" in current context.')
    .replace(/^division by zero$/, "Division by zero");
}

/** What gdb prints as it sets an ignore count. */
function ignoreText(id: number, count: number): string {
  if (count === 0) return `Will stop next time breakpoint ${String(id)} is reached.`;
  if (count === 1) return `Will ignore next crossing of breakpoint ${String(id)}.`;
  return `Will ignore next ${String(count)} crossings of breakpoint ${String(id)}.`;
}

/** gdb's words for a disabled watchpoint deleted as its frame returns (wrapped unlike a stop). */
function leftBlockDisabled(w: Watchpoint): string[] {
  return [
    `Watchpoint ${String(w.id)} deleted because the program has left the block`,
    "in which its expression is valid.",
  ];
}

function codeLines(stmts: readonly Stmt[], into: Set<number>): void {
  for (const s of stmts) {
    switch (s.kind) {
      case "decl":
        if (s.inits.length > 0) into.add(s.line);
        break;
      case "if":
        for (const b of s.branches) {
          into.add(b.line);
          codeLines(b.body, into);
        }
        codeLines(s.elseBody, into);
        break;
      case "for":
      case "while":
        into.add(s.line);
        codeLines(s.body, into);
        break;
      default:
        into.add(s.line);
    }
  }
}

function funcCodeLines(f: FunctionDef): Set<number> {
  const lines = new Set<number>();
  codeLines(f.body, lines);
  lines.add(f.endLine);
  return lines;
}

class Engine implements GdbSession {
  commandCount = 0;
  ended = false;

  private readonly source: string[];
  private readonly funcs: ReadonlyMap<string, FunctionDef>;
  private readonly globals: readonly string[];
  private readonly code: Set<number>;
  private machine: Machine | null = null;
  private gen: Generator<ExecEvent, ExitStatus> | null = null;
  /** A line event consumed by a watchpoint stop in a `for` header, replayed on resume. */
  private replay: { event: ExecEvent; prev: number } | null = null;
  private printed = 0;
  private bps: Breakpoint[] = [];
  private watches: Watchpoint[] = [];
  private displays: Display[] = [];
  private nextId = 1;
  private nextDisplay = 1;
  private history = 0;
  private selected = 0;
  /** The innermost frame stopped in the middle of a line (after a signal or a return). */
  private mid = false;
  private lastLine: number[] = [];
  /** Per depth, the line event before the last one: tells a for init from its step. */
  private lineBefore: number[] = [];
  /** Where the next bare `list` starts; null lists around the current line. */
  private listNext: number | null = null;
  /** The breakpoint or watchpoint of the last stop: `continue N` sets its ignore count. */
  private stopBy: Breakpoint | Watchpoint | null = null;

  constructor(
    private readonly program: string,
    private readonly input: string,
    private readonly file: string,
  ) {
    this.source = program.replace(/\n$/, "").split("\n");
    const ast = parseProgram(program);
    this.funcs = ast.functions;
    this.globals = ast.globals.map((g) => g.name);
    this.code = new Set<number>();
    for (const f of ast.functions.values()) for (const l of funcCodeLines(f)) this.code.add(l);
  }

  // ---- output helpers ----

  private get running(): boolean {
    return this.machine !== null && !this.ended;
  }

  private src(line: number): string {
    return `${String(line)}\t${this.source[line - 1] ?? ""}`;
  }

  /** The line of a frame; a watch stop in a `for` header leaves frame 0 on the header. */
  private lineOf(level: number): number {
    if (level === 0 && this.replay !== null) return this.replay.prev;
    return this.machine!.frame(level).line;
  }

  private frameText(level: number, mid: boolean): string {
    const f = this.machine!.frame(level);
    const args = f.args.map((a) => `${a.name}=${a.value}`).join(", ");
    return `${mid ? "ADDR in " : ""}${f.func} (${args}) at ${this.file}:${String(this.lineOf(level))}`;
  }

  private location(level: number, mid: boolean): string[] {
    return [this.frameText(level, mid), this.src(this.lineOf(level))];
  }

  private flush(out: string[]): void {
    const text = this.machine!.output;
    if (text.length > this.printed) {
      out.push(text.slice(this.printed).replace(/\n$/, ""));
      this.printed = text.length;
    }
  }

  private memory(level: number) {
    return this.machine!.memory(level);
  }

  private valueText(expr: string, level: number): string | null {
    const r = evalGdbCommand(`print ${expr}`, this.memory(level));
    return r.ok && r.kind === "print" ? r.output : null;
  }

  /** A watched expression now; null when it is out of scope. */
  private watchValue(w: Watchpoint): string | null {
    const { depth } = this.machine!;
    return this.valueText(w.expr, w.depth === 0 ? depth : depth - w.depth);
  }

  /** Counts a watchpoint hit; false while its ignore count lasts. */
  private hitsWatch(w: Watchpoint): boolean {
    w.hits++;
    if (w.ignore === 0) return true;
    w.ignore--;
    return false;
  }

  /** The `rwatch`/`awatch` watchpoints that stop for `reads`; a changed value is a write. */
  private readHits(reads: readonly MemoryRead[]): { w: Watchpoint; read: MemoryRead }[] {
    const hits: { w: Watchpoint; read: MemoryRead }[] = [];
    for (const w of this.watches) {
      if (!w.enabled || w.mode === "watch") continue;
      const read = reads.find(
        (r) => r.address < w.address + BigInt(w.size) && w.address < r.address + BigInt(r.size),
      );
      if (read === undefined || this.watchValue(w) !== w.old) continue;
      if (this.hitsWatch(w)) hits.push({ w, read });
    }
    return hits;
  }

  private showDisplays(out: string[], level = 0): void {
    for (const d of this.displays) {
      const v = this.valueText(d.expr, level);
      if (v !== null) out.push(`${String(d.id)}: ${d.expr} = ${v}`);
    }
  }

  // ---- running ----

  private launch(out: string[]): void {
    this.machine = new Machine(parseProgram(this.program), this.input, {
      stepLimit: DEFAULT_STEP_LIMIT,
      stackSize: DEFAULT_STACK_SIZE,
    });
    this.gen = this.machine.run();
    this.printed = 0;
    this.ended = false;
    this.selected = 0;
    this.mid = false;
    this.lastLine = [];
    this.lineBefore = [];
    this.listNext = null;
    this.replay = null;
    this.stopBy = null;
    for (const b of this.bps) b.hits = 0;
    out.push(`Starting program: ./sol`);
  }

  private exitLines(exit: ExitStatus): string[] {
    this.ended = true;
    this.watches = [];
    if (exit.kind === "exited") {
      const code =
        exit.code === 0 ? "normally" : `with code ${exit.code.toString(8).padStart(2, "0")}`;
      return [`[Inferior 1 (process N) exited ${code}]`];
    }
    return [
      "",
      `Program terminated with signal ${exit.kind === "signaled" ? exit.signal : ""}, ${exit.kind === "signaled" ? SIGNAL_TEXT[exit.signal] : ""}.`,
      "The program no longer exists.",
    ];
  }

  /** Conditions: `||`, `&&` and comparisons over the T26 expressions (which lack them). */
  private evalCondition(cond: string): boolean | { readonly error: string } {
    const m = this.memory(0);
    const raw = (text: string): bigint => {
      const v = evalExpr(text, m);
      if (v.kind !== "scalar") throw new Error("not a scalar");
      return v.raw;
    };
    const test = (text: string): boolean => {
      for (const [sep, any] of [
        ["||", true],
        ["&&", false],
      ] as const) {
        const parts = text.split(sep);
        if (parts.length > 1) {
          return any ? parts.some(test) : parts.every(test);
        }
      }
      const cmp = /^(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)$/.exec(text.trim());
      if (cmp === null) return raw(text) !== 0n;
      const a = raw(cmp[1]!);
      const b = raw(cmp[3]!);
      switch (cmp[2]) {
        case "==":
          return a === b;
        case "!=":
          return a !== b;
        case "<=":
          return a <= b;
        case ">=":
          return a >= b;
        case "<":
          return a < b;
        default:
          return a > b;
      }
    };
    try {
      return test(cond);
    } catch (err) {
      return { error: gdbError(err instanceof Error ? err.message : String(err)) };
    }
  }

  /**
   * Runs until the goal is met or something stops the program; appends what gdb prints.
   * Returns true when a step goal was met; `quiet` then prints nothing for that stop
   * (an intermediate step of `next N`).
   */
  private go(
    goal: Goal,
    out: string[],
    origin: { func: string; depth: number },
    quiet = false,
  ): boolean {
    const m = this.machine!;
    let depth = m.depth - this.selected;
    let line = m.depth === 0 ? 0 : m.frame(this.selected).line;
    const replay = this.replay;
    this.replay = null;
    const left = this.watches.filter((w) => w.left);
    if (left.length > 0) {
      this.watches = this.watches.filter((w) => !w.left);
      out.push(...left.flatMap(leftBlockDisabled));
    }
    this.stopBy = null;
    if (replay !== null) line = replay.prev;
    let entering = false;
    let returned: { value?: string } | null = null;
    const done = (lines: string[]): void => {
      this.selected = 0;
      this.listNext = null;
      out.push(...lines);
      this.showDisplays(out);
    };
    const reached = (lines: string[]): true => {
      if (quiet) this.selected = 0;
      else done(lines);
      return true;
    };

    let first = replay;
    for (;;) {
      const r: IteratorResult<ExecEvent, ExitStatus> =
        first === null ? this.gen!.next() : { done: false, value: first.event };
      first = null;
      this.flush(out);
      if (r.done === true) {
        out.push(...this.exitLines(r.value));
        return false;
      }
      const e = r.value;
      if (e.kind === "fault") {
        this.mid = true;
        done([
          "",
          `Program received signal ${e.signal}, ${SIGNAL_TEXT[e.signal]}.`,
          ...this.location(0, true),
        ]);
        return false;
      }
      if (e.kind === "call") {
        this.lastLine[e.depth] = 0;
        if (goal.kind === "step" && e.depth === depth + 1) entering = true;
        continue;
      }
      if (e.kind === "return") {
        const scoped = this.watches.filter((w) => w.depth === e.depth);
        const gone = scoped.filter((w) => w.enabled);
        this.lastLine.length = e.depth;
        this.lineBefore.length = e.depth;
        if (gone.length === 0 && scoped.length > 0) {
          // Disabled watchpoints go quietly on, after gdb's note.
          this.watches = this.watches.filter((w) => !scoped.includes(w));
          out.push(...scoped.flatMap(leftBlockDisabled));
        }
        if (gone.length > 0) {
          this.watches = this.watches.filter((w) => !gone.includes(w));
          for (const w of scoped) w.left = !w.enabled;
          this.mid = true;
          done([
            ...gone.flatMap((w) => [
              "",
              `Watchpoint ${String(w.id)} deleted because the program has left the block in`,
              "which its expression is valid.",
            ]),
            ...this.location(0, true),
          ]);
          return false;
        }
        if (e.depth !== depth) continue;
        depth--;
        line = m.line;
        if (goal.kind === "finish") {
          const value = e.value === undefined ? {} : { value: e.value };
          if (!e.statementCall) {
            this.mid = true;
            const lines = [...this.location(0, true)];
            if (e.value !== undefined)
              lines.push(`Value returned is $${String(++this.history)} = ${e.value}`);
            done(lines);
            return false;
          }
          returned = value;
        } else if (goal.kind === "until" || goal.kind === "advance") {
          this.mid = true;
          done(this.location(0, true));
          return false;
        }
        continue;
      }

      // A line event: the machine is about to run `e.line`.
      const prev = this.lastLine[e.depth] ?? 0;
      const before = this.lineBefore[e.depth] ?? 0;
      this.lineBefore[e.depth] = prev;
      this.lastLine[e.depth] = e.line;
      this.mid = false;

      // The reads are those of the line that just ran.
      const hits = this.readHits(m.takeReads());
      if (hits.length > 0) {
        const { w, read } = hits[0]!;
        this.stopBy = w;
        // gdb stops in the middle of the line that read, unless a call already left it.
        const midLine = read.depth === e.depth;
        if (midLine) {
          this.mid = true;
          this.lastLine[e.depth] = prev;
          this.lineBefore[e.depth] = before;
          this.replay = { event: e, prev: read.line };
        }
        const bp = midLine ? undefined : this.breakpointAt(e.line, prev, out);
        done([
          ...hits.flatMap((h) => ["", watchTitle(h.w), "", `Value = ${h.w.old}`]),
          ...(bp !== undefined ? this.breakpointStop(bp, e.line) : this.location(0, this.mid)),
        ]);
        return false;
      }

      for (const w of this.watches) {
        if (!w.enabled || e.depth < w.depth) continue;
        const now = this.watchValue(w);
        if (now !== null && now !== w.old) {
          const old = w.old;
          w.old = now;
          // A read watchpoint follows writes without stopping.
          if (w.mode === "rwatch" || !this.hitsWatch(w)) continue;
          this.stopBy = w;
          // A `for` header writes in its init or step, and gdb stops in the middle of that line.
          const inHeader =
            prev > 0 && prev !== e.line && /^\s*for\s*\(/.test(this.source[prev - 1] ?? "");
          if (inHeader) {
            // The step (coming back from the body) stops mid-line; the init at its start.
            this.mid = before > prev;
            this.lastLine[e.depth] = prev;
            this.lineBefore[e.depth] = before;
            this.replay = { event: e, prev };
          }
          const bp = inHeader ? undefined : this.breakpointAt(e.line, prev, out);
          done([
            "",
            watchTitle(w),
            "",
            `Old value = ${old}`,
            `New value = ${now}`,
            ...(bp !== undefined ? this.breakpointStop(bp, e.line) : this.location(0, this.mid)),
          ]);
          return false;
        }
      }

      const bp = this.breakpointAt(e.line, prev, out);
      if (bp !== undefined) {
        done(this.breakpointStop(bp, e.line));
        return false;
      }

      switch (goal.kind) {
        case "continue":
          break;
        case "until":
        case "advance":
          if (e.line === goal.line && (goal.kind === "advance" || e.depth <= depth)) {
            done(this.location(0, false));
            return false;
          }
          break;
        default:
          if (entering && e.depth === depth + 1) {
            return reached(this.location(0, false));
          }
          if (e.depth !== depth) break;
          if (returned !== null) {
            done(this.location(0, false));
            return false;
          }
          if (goal.kind !== "finish" && e.line !== line) {
            const sameFrame = m.frame(0).func === origin.func && e.depth === origin.depth;
            return reached(sameFrame ? [this.src(e.line)] : this.location(0, false));
          }
      }
    }
  }

  /** The breakpoint that stops the program as it enters `line` (coming from `prev`), if any. */
  private breakpointAt(line: number, prev: number, out: string[]): Breakpoint | undefined {
    if (line <= prev && prev !== 0) return undefined;
    // Every breakpoint on the line counts the hit; the lowest number names the stop.
    const stopping = this.bps.filter(
      (b) => b.enabled && b.line === line && this.hitsBreakpoint(b, out),
    );
    return stopping[0];
  }

  /** What gdb prints for a breakpoint stop; a temporary breakpoint is deleted. */
  private breakpointStop(bp: Breakpoint, line: number): string[] {
    if (bp.temporary) this.bps = this.bps.filter((b) => b !== bp);
    else this.stopBy = bp;
    return [
      "",
      `${bp.temporary ? "Temporary breakpoint" : "Breakpoint"} ${String(bp.id)}, ${this.frameText(0, false)}`,
      this.src(line),
    ];
  }

  private hitsBreakpoint(b: Breakpoint, out: string[]): boolean {
    const test = b.cond === null ? true : this.evalCondition(b.cond);
    if (test === false) return false;
    if (test !== true) {
      // gdb reports the error and stops, as if the condition held.
      out.push(`Error in testing condition for breakpoint ${String(b.id)}:`, test.error);
    }
    b.hits++;
    if (b.ignore > 0) {
      b.ignore--;
      return false;
    }
    return true;
  }

  // ---- commands ----

  private resolve(at: Location, out: string[]): { line: number; func: string } | null {
    if (at.kind === "func") {
      const f = this.funcs.get(at.func);
      if (f === undefined) {
        out.push(`Function "${at.func}" not defined.`);
        return null;
      }
      const lines = [...funcCodeLines(f)].sort((a, b) => a - b);
      const first = lines[0] ?? f.line;
      return { line: first, func: f.name };
    }
    const next = [...this.code].filter((l) => l >= at.line).sort((a, b) => a - b)[0];
    if (next === undefined) {
      out.push(`No compiled code for line ${String(at.line)} in the current file.`);
      return null;
    }
    // Every line with code belongs to a function.
    const f = [...this.funcs.values()].find((g) => next >= g.line && next <= g.endLine)!;
    return { line: next, func: f.name };
  }

  /** gdb parses a condition at the breakpoint's line: names must be in scope there. */
  private unknownName(cond: string, func: string, line: number): string | null {
    const f = this.funcs.get(func)!;
    const known = new Set([
      ...this.globals,
      ...f.params.map((p) => p.name),
      ...f.scopes
        .filter((sc) => sc.from <= line && line <= sc.to)
        .flatMap((sc) => sc.vars.map((v) => v.name)),
      "true",
      "false",
    ]);
    for (const m of cond.matchAll(/(?<![\w.]|->)[A-Za-z_]\w*/g)) {
      if (!known.has(m[0])) return m[0];
    }
    return null;
  }

  private addBreak(
    a: Extract<GdbAction, { kind: "break" }>,
    out: string[],
    cond: string | null = null,
  ): void {
    const where = this.resolve(a.at, out);
    if (where === null) return;
    const unknown = cond === null ? null : this.unknownName(cond, where.func, where.line);
    if (unknown !== null) {
      out.push(`No symbol "${unknown}" in current context.`);
      return;
    }
    this.pushBreak(where, a.temporary, cond, false, out);
  }

  /** `break` or `tbreak` without a location: the line of the selected frame. */
  private bareBreak(temporary: boolean, out: string[]): void {
    if (!this.running) {
      out.push("No default breakpoint address now.");
      return;
    }
    const where = {
      line: this.lineOf(this.selected),
      func: this.machine!.frame(this.selected).func,
    };
    this.pushBreak(where, temporary, null, true, out);
  }

  private pushBreak(
    where: { line: number; func: string },
    temporary: boolean,
    cond: string | null,
    bare: boolean,
    out: string[],
  ): void {
    const here = this.bps.filter((b) => b.line === where.line);
    if (here.length > 0) {
      const names = here.map((b) => `${String(b.id)}${b.enabled ? "" : " (disabled)"}`);
      const list =
        names.length === 1
          ? names[0]!
          : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]!}`;
      out.push(`Note: breakpoint${here.length === 1 ? "" : "s"} ${list} also set at pc ADDR.`);
    }
    const bp: Breakpoint = {
      id: this.nextId++,
      line: where.line,
      func: where.func,
      temporary,
      bare,
      cond,
      ignore: 0,
      enabled: true,
      hits: 0,
    };
    this.bps.push(bp);
    out.push(
      `${temporary ? "Temporary breakpoint" : "Breakpoint"} ${String(bp.id)} at ADDR: file ${this.file}, line ${String(bp.line)}.`,
    );
  }

  private notRunning(out: string[]): boolean {
    if (this.running) return false;
    out.push("The program is not being run.");
    return true;
  }

  private begin(out: string[]): void {
    this.launch(out);
    this.go({ kind: "continue" }, out, { func: "", depth: 0 });
  }

  private step(a: Extract<GdbAction, { kind: "step" }>, out: string[]): void {
    if (this.notRunning(out)) return;
    // step, next and until move the innermost frame, whatever frame is selected.
    this.selected = 0;
    // With a count, gdb prints only the last stop; anything else on the way ends the count.
    for (let i = 0; i < a.count; i++) {
      const m = this.machine!;
      const origin = { func: m.frame(0).func, depth: m.depth };
      if (!this.go({ kind: a.mode }, out, origin, i + 1 < a.count)) break;
    }
  }

  private frameShift(count: number, dir: 1 | -1, out: string[]): void {
    if (!this.running) {
      out.push("No stack.");
      return;
    }
    const target = this.selected + dir * count;
    const max = this.machine!.depth - 1;
    if (target > max) {
      if (this.selected === max) out.push("Initial frame selected; you cannot go up.");
      else this.selectFrame(max, out);
      return;
    }
    if (target < 0) {
      if (this.selected === 0) out.push("Bottom (innermost) frame selected; you cannot go down.");
      else this.selectFrame(0, out);
      return;
    }
    this.selectFrame(target, out);
  }

  private selectFrame(level: number, out: string[]): void {
    this.selected = level;
    this.listNext = null;
    out.push(`#${String(level)}  ${this.frameText(level, level > 0 || this.mid)}`);
    out.push(this.src(this.lineOf(level)));
  }

  private backtrace(count: number | undefined, out: string[]): void {
    if (!this.running) {
      out.push("No stack.");
      return;
    }
    const total = this.machine!.depth;
    const shown = count === undefined ? total : Math.min(count, total);
    for (let level = 0; level < shown; level++) {
      out.push(`#${String(level)}  ${this.frameText(level, level > 0 || this.mid)}`);
    }
    if (shown < total) out.push("(More stack frames follow...)");
  }

  /** What an expression sees: the selected frame, or only the globals with no process. */
  private scope() {
    const m = this.machine ?? this.prepare();
    return m.memory(this.running ? this.selected : m.depth);
  }

  private print(expr: string, out: string[]): void {
    const assignMatch = /^(?:p|print)(?:\/([a-z0-9]+))?\s+([\s\S]+)$/.exec(expr.trim());
    if (assignMatch !== null) {
      const assigned = findTopLevelAssign(assignMatch[2]!);
      if (assigned !== null) {
        const fmt = assignMatch[1] === undefined ? "" : `/${assignMatch[1]}`;
        if (fmt !== "") {
          const check = evalGdbCommand(`print${fmt} 0`, this.scope());
          if (!check.ok) {
            out.push(gdbError(check.error));
            return;
          }
        }
        if (!this.assignVar("print", assigned.target, assigned.expr, out)) return;
        expr = `print${fmt} ${assigned.target}`;
      }
    }
    const r = evalGdbCommand(expr, this.scope());
    if (!r.ok) out.push(gdbError(r.error));
    else if (r.kind === "print") out.push(`$${String(++this.history)} = ${r.output}`);
    else out.push(r.output);
  }

  private infoBreakpoints(out: string[]): void {
    if (this.bps.length + this.watches.length === 0) {
      out.push("No breakpoints, watchpoints, tracepoints, or catchpoints.");
      return;
    }
    // gdb widens the type column to the longest type listed.
    const width = Math.max(14, ...this.watches.map((w) => WATCH_TYPE[w.mode].length)) + 1;
    out.push(`Num     ${"Type".padEnd(width)}Disp Enb Address            What`);
    const rows: { id: number; text: string[] }[] = [];
    for (const b of this.bps) {
      const f = this.funcs.get(b.func);
      const sig = `${b.func}(${(f?.params ?? []).map((p) => typeName(p.type)).join(", ")})`;
      const text = [
        `${String(b.id).padEnd(8)}${"breakpoint".padEnd(width)}${(b.temporary ? "del" : "keep").padEnd(5)}${b.enabled ? "y" : "n"}   ADDR ${b.bare ? "" : `in ${sig} at `}${this.file}:${String(b.line)}`,
      ];
      if (b.cond !== null) text.push(`\tstop only if ${b.cond}`);
      if (b.hits > 0)
        text.push(`\tbreakpoint already hit ${String(b.hits)} time${b.hits === 1 ? "" : "s"}`);
      if (b.ignore > 0) text.push(`\tignore next ${String(b.ignore)} hits`);
      rows.push({ id: b.id, text });
    }
    for (const w of this.watches) {
      const text = [
        `${String(w.id).padEnd(8)}${WATCH_TYPE[w.mode].padEnd(width)}${"keep".padEnd(5)}${w.enabled ? "y" : "n"}                      ${w.label}`,
      ];
      if (w.hits > 0)
        text.push(`\tbreakpoint already hit ${String(w.hits)} time${w.hits === 1 ? "" : "s"}`);
      rows.push({ id: w.id, text });
    }
    rows.sort((a, b) => a.id - b.id);
    for (const r of rows) out.push(...r.text);
  }

  private watch(a: Extract<GdbAction, { kind: "watch" }>, out: string[]): void {
    const current = evalGdbCommand(`print ${a.expr}`, this.scope());
    if (!current.ok) {
      out.push(gdbError(current.error));
      return;
    }
    let place = { address: 0n, size: 0 };
    if (a.mode !== "watch") {
      const target = evalExpr(a.expr, this.scope());
      // Only something in memory can be read.
      if (target.kind === "synthetic-array" || target.addr === undefined) {
        out.push(`Comando "${a.mode}" não faz parte deste treino.`);
        return;
      }
      place = { address: target.addr, size: sizeOf(target.type) };
    }
    const probe = this.machine ?? this.prepare();
    const globalOnly = evalGdbCommand(`print ${a.expr}`, probe.memory(probe.depth)).ok;
    const w: Watchpoint = {
      id: this.nextId++,
      expr: a.expr,
      label: a.expr,
      mode: a.mode,
      ...place,
      depth: globalOnly || !this.running ? 0 : probe.depth - this.selected,
      old: current.output,
      enabled: true,
      hits: 0,
      ignore: 0,
      left: false,
    };
    this.watches.push(w);
    out.push(watchTitle(w));
  }

  private assignVar(commandName: string, target: string, expr: string, out: string[]): boolean {
    const refuse = (): void => {
      out.push(`Comando "${commandName}" não faz parte deste treino.`);
    };
    // Only a whole variable can be assigned: not an element, a member or a dereference.
    if (!/^[A-Za-z_]\w*$/.test(target)) {
      refuse();
      return false;
    }
    const state = this.scope();
    const binding = state.vars.get(target);
    if (binding === undefined) {
      out.push(`No symbol "${target}" in current context.`);
      return false;
    }
    if (this.notRunning(out)) return false;
    let value;
    try {
      value = evalExpr(expr, state);
    } catch (err) {
      out.push(gdbError(err instanceof Error ? err.message : String(err)));
      return false;
    }
    const { kind } = binding.type;
    if (value.kind !== "scalar" || kind === "array" || kind === "struct") {
      refuse();
      return false;
    }
    this.machine!.assign(this.selected, target, value.raw);
    // The debugger's own write is not a change for a watchpoint to report.
    for (const w of this.watches) w.old = this.watchValue(w) ?? w.old;
    return true;
  }

  private setVar(a: Extract<GdbAction, { kind: "set-var" }>, out: string[]): void {
    this.assignVar("set var", a.target, a.expr, out);
  }

  private prepare(): Machine {
    return new Machine(parseProgram(this.program), this.input, {
      stepLimit: DEFAULT_STEP_LIMIT,
      stackSize: DEFAULT_STACK_SIZE,
    });
  }

  private list(out: string[]): void {
    const centre = this.running ? this.lineOf(this.selected) : this.funcs.get("main")!.line;
    const start = this.listNext ?? Math.max(1, centre - 5);
    if (start > this.source.length) {
      out.push(
        'End of the file was already reached, use "list ." to list the current location again',
      );
      return;
    }
    const end = Math.min(start + 10, this.source.length + 1);
    for (let l = start; l < end; l++) out.push(this.src(l));
    this.listNext = end;
  }

  private dispatch(action: GdbAction, text: string, out: string[]): void {
    switch (action.kind) {
      case "run":
        this.begin(out);
        return;
      case "start":
        this.addBreak({ kind: "break", at: { kind: "func", func: "main" }, temporary: true }, out);
        this.begin(out);
        return;
      case "kill":
        if (this.running) {
          this.ended = true;
          out.push("[Inferior 1 (process N) killed]");
        } else out.push("The program is not being run.");
        return;
      case "break":
        // gdb keeps and shows the condition as typed; the parser normalizes it.
        this.addBreak(action, out, /\sif\s+(.+)$/.exec(text)?.[1]?.trim() ?? action.cond ?? null);
        return;
      case "condition": {
        const b = this.bps.find((x) => x.id === action.id);
        if (b === undefined) {
          out.push(`No breakpoint number ${String(action.id)}.`);
          return;
        }
        const cond = /^\S+\s+\d+\s+(.+)$/.exec(text)?.[1]?.trim() ?? action.cond;
        const unknown = this.unknownName(cond, b.func, b.line);
        if (unknown !== null) out.push(`No symbol "${unknown}" in current context.`);
        else b.cond = cond;
        return;
      }
      case "ignore": {
        const b = [...this.bps, ...this.watches].find((x) => x.id === action.id);
        if (b === undefined) {
          out.push(`No breakpoint number ${String(action.id)}.`);
          return;
        }
        b.ignore = action.count;
        out.push(ignoreText(b.id, action.count));
        return;
      }
      case "bp-op": {
        const known = [...this.bps, ...this.watches].map((x) => x.id);
        for (const id of action.ids) {
          if (!known.includes(id)) out.push(`No breakpoint number ${String(id)}.`);
        }
        const hit = (id: number) => action.ids.length === 0 || action.ids.includes(id);
        if (action.op === "delete") {
          this.bps = this.bps.filter((b) => !hit(b.id));
          this.watches = this.watches.filter((w) => !hit(w.id));
        } else {
          for (const b of this.bps) if (hit(b.id)) b.enabled = action.op === "enable";
          for (const w of this.watches) if (hit(w.id)) w.enabled = action.op === "enable";
          // gdb reports a watchpoint whose frame is gone twice as it is enabled.
          const left = this.watches.filter((w) => w.left && w.enabled);
          this.watches = this.watches.filter((w) => !left.includes(w));
          for (const w of left) out.push(...leftBlockDisabled(w), ...leftBlockDisabled(w));
        }
        return;
      }
      case "info":
        if (action.topic === "breakpoints") this.infoBreakpoints(out);
        else if (action.topic === "display") {
          if (this.displays.length === 0) out.push("There are no auto-display expressions now.");
          else {
            out.push("Auto-display expressions now in effect:", "Num Enb Expression");
            for (const d of this.displays) out.push(`${String(d.id)}:   y  ${d.expr}`);
          }
        } else if (!this.running) out.push("No frame selected.");
        else this.infoVars(action.topic, out);
        return;
      case "step":
        this.step(action, out);
        return;
      case "continue":
        if (this.notRunning(out)) return;
        if (!/^\S+\s+\S/.test(text)) out.push("Continuing.");
        else if (this.stopBy === null)
          out.push("Not stopped at any breakpoint; argument ignored.", "Continuing.");
        else {
          this.stopBy.ignore = action.count - 1;
          out.push(`${ignoreText(this.stopBy.id, action.count - 1)}  Continuing.`);
        }
        this.go({ kind: "continue" }, out, { func: "", depth: 0 });
        return;
      case "finish": {
        if (this.notRunning(out)) return;
        const m = this.machine!;
        if (m.depth - this.selected <= 1) {
          out.push('"finish" not meaningful in the outermost frame.');
          return;
        }
        out.push(
          `Run till exit from #${String(this.selected)}  ${this.frameText(this.selected, this.selected > 0 || this.mid)}`,
        );
        this.go({ kind: "finish", depth: m.depth - this.selected }, out, { func: "", depth: 0 });
        return;
      }
      case "until":
      case "advance": {
        if (this.notRunning(out)) return;
        if (action.at === undefined) {
          this.step({ kind: "step", mode: "next", count: 1 }, out);
          return;
        }
        const where = this.resolve(action.at, out);
        if (where === null) return;
        this.go({ kind: action.kind, line: where.line }, out, { func: "", depth: 0 });
        return;
      }
      case "frame":
        if (!this.running) out.push("No registers.");
        else if (action.index >= this.machine!.depth)
          out.push("No frame at level " + String(action.index) + ".");
        else this.selectFrame(action.index, out);
        return;
      case "frame-shift":
        this.frameShift(action.count, action.dir === "up" ? 1 : -1, out);
        return;
      case "backtrace":
        this.backtrace(action.count, out);
        return;
      case "print":
      case "call":
        // A prefix such as "insp" or "cal": run it as print, keeping any /format.
        this.print(text.replace(/^[a-z]+/, "print"), out);
        return;
      case "display": {
        const r = evalGdbCommand(`print ${action.expr}`, this.scope());
        if (!r.ok) {
          out.push(gdbError(r.error));
          return;
        }
        const d: Display = { id: this.nextDisplay++, expr: action.expr };
        this.displays.push(d);
        out.push(`${String(d.id)}: ${d.expr} = ${r.output}`);
        return;
      }
      case "undisplay":
        for (const id of action.ids) {
          if (!this.displays.some((d) => d.id === id)) out.push(`No display number ${String(id)}.`);
        }
        this.displays =
          action.ids.length === 0 ? [] : this.displays.filter((d) => !action.ids.includes(d.id));
        return;
      case "watch":
        this.watch(action, out);
        return;
      case "list":
        this.list(out);
        return;
      case "set-var": {
        const resolved = resolveCommandName(text.split(/\s+/)[0]!);
        if (resolved.ok && (resolved.command === "print" || resolved.command === "call")) {
          this.print(text.replace(/^[a-z]+/, "print"), out);
        } else {
          this.setVar(action, out);
        }
        return;
      }
      case "catch":
      case "quit":
      case "launch":
      case "repeat": {
        out.push(`Comando "${text.split(/\s+/)[0]!}" não faz parte deste treino.`);
        return;
      }
    }
  }

  private infoVars(topic: "locals" | "args", out: string[]): void {
    const m = this.machine!;
    const f = m.frame(this.selected);
    const state = m.memory(this.selected);
    const fn = this.funcs.get(f.func)!;
    const names =
      topic === "args"
        ? fn.params.map((p) => p.name)
        : fn.scopes
            .filter((s) => s.from <= f.line && f.line <= s.to)
            .flatMap((s) => s.vars.map((v) => v.name))
            .filter((n) => !fn.params.some((p) => p.name === n))
            .reverse();
    if (names.length === 0) {
      out.push(topic === "args" ? "No arguments." : "No locals.");
      return;
    }
    for (const n of names) {
      const r = evalGdbCommand(`print ${n}`, state);
      if (r.ok) out.push(`${n} = ${r.output}`);
    }
  }

  exec(line: string): string {
    const text = line.trim();
    if (text === "") return "";
    this.commandCount++;
    const out: string[] = [];
    try {
      const headMatch = /^([a-z]+)(?:\/([a-z0-9]+))?(?:\s+([\s\S]+))?$/.exec(text);
      const resolvedHead = headMatch !== null ? resolveCommandName(headMatch[1]!) : null;
      const isPrintPrefix =
        headMatch !== null &&
        (headMatch[2] !== undefined || headMatch[3] !== undefined) &&
        resolvedHead?.ok === true &&
        (resolvedHead.command === "print" || resolvedHead.command === "call");
      const printLike =
        isPrintPrefix ||
        /^(?:p|print|inspect|call|x|whatis|ptype)(?:\/[a-z0-9]+)?(?:\s|$)/.test(text);
      const output = /^output\s+(.+)$/.exec(text);
      if (output !== null) {
        const r = evalGdbCommand(`print ${output[1]!}`, this.scope());
        out.push(r.ok ? r.output : gdbError(r.error));
      } else if (printLike) {
        this.print(isPrintPrefix ? text.replace(/^[a-z]+/, "print") : text, out);
      } else if (/^f(?:rame)?$/.test(text)) {
        if (this.running) this.selectFrame(this.selected, out);
        else out.push("No stack.");
      } else if (text === "display") {
        if (this.running) this.showDisplays(out, this.selected);
      } else {
        const parsed = parseCommand(text);
        // The drill parser wants a location; gdb takes `break` alone as "here".
        const bare = /^\S+$/.test(text) ? parseCommand(`${text} 1`) : null;
        if (!parsed.ok && bare?.ok === true && bare.action.kind === "break")
          this.bareBreak(bare.action.temporary, out);
        else if (!parsed.ok) out.push(parsed.error);
        else this.dispatch(parsed.action, text, out);
      }
    } catch (err) {
      out.push(err instanceof Error ? err.message : String(err));
    }
    return out.join("\n");
  }
}

/** Loads `source` (as `sol.cpp`) with `input` on stdin; the program is not running yet. */
export function createGdbSession(source: string, input: string): GdbSession {
  return new Engine(source, input, "sol.cpp");
}

/** Masks a real gdb transcript: addresses, process number and program path. */
export function maskTranscript(text: string): string {
  return text
    .replace(/0x[0-9a-f]+/g, "ADDR")
    .replace(/process \d+/g, "process N")
    .replace(/^Starting program: .*$/gm, "Starting program: ./sol");
}

/** Brings a freshly loaded program to the state the exercise shows. */
function restoreStop(engine: Engine, stop: GdbCommandExercise["stop"]): void {
  // A crash is reached by running into it: a breakpoint would stop the program earlier.
  const crashes = stop.signal !== undefined;
  const marks = crashes ? [] : stop.breakpoints;
  for (const b of marks) {
    const condition = b.cond === undefined ? "" : ` if ${b.cond}`;
    engine.exec(`break ${String(b.line)}${condition}`);
    if (!b.enabled) engine.exec(`disable ${String(b.id)}`);
  }
  // `stop.line` is the selected frame; the program stops on the innermost one.
  const line = stop.frames[0]?.line ?? stop.line;
  if (!crashes && line !== null && !marks.some((b) => b.enabled && b.line === line)) {
    engine.exec(`tbreak ${String(line)}`);
  }
  if (!stop.running) return;
  engine.exec("run");
  if (stop.currentFrame > 0) engine.exec(`frame ${String(stop.currentFrame)}`);
  for (const d of stop.displays) engine.exec(`display ${d.expr}`);
}

/** Aprender "executar" mode: runs `typed` from the exercise stop; null outside the T27 subset. */
export function executeLessonCommand(
  exercise: GdbCommandExercise,
  typed: string,
  program: GdbProgram = programById(exercise.programId),
): string | null {
  if (!parseCommand(typed).ok) return null;
  let engine: Engine;
  try {
    engine = new Engine(program.lines.join("\n") + "\n", program.stdin ?? "", program.file);
  } catch {
    return null;
  }
  restoreStop(engine, exercise.stop);
  return engine.exec(typed);
}

/** Lesson programs rewritten into the T27 subset (T121): their command exercises run in Aprender. */
export const EXECUTABLE_PROGRAM_IDS: readonly string[] = [
  "sum-loop",
  "dfs-tree",
  "two-pointers",
  "segfault-ptr",
];

/** True for command exercises whose program is in `EXECUTABLE_PROGRAM_IDS` (T121 AC-1). */
export function isExecutableExercise(exercise: GdbLessonExercise): boolean {
  return exercise.mode !== "output" && EXECUTABLE_PROGRAM_IDS.includes(exercise.programId);
}
