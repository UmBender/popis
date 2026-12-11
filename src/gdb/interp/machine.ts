// Executes a parsed program with the semantics of ADR-T27-1 sections 2 and 3.
// Each function call is a generator; `run` keeps them on an explicit stack, so
// that deep recursion in the program never deepens the JavaScript stack.
import { formatCharLiteral, formatValue } from "../format";
import {
  isSignedType,
  readLittleEndian,
  sizeOf,
  writeLittleEndian,
  type CType,
  type MemoryState,
  type VariableBinding,
} from "../memory";
import type {
  ArithOp,
  CinTarget,
  CompareOp,
  CoutItem,
  Expr,
  FunctionDef,
  Initializer,
  ProgramAst,
  SimpleStmt,
  Stmt,
  VarDecl,
} from "./ast";
import { InputReader } from "./input";
import type { ExitStatus, FrameInfo, SessionOptions, Signal } from "./run";
import { convert, minValue } from "./types";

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

/** A read of program memory by the program itself (ADR-T126-1). */
export type MemoryRead = {
  readonly address: bigint;
  readonly size: number;
  /** The line being run by the activation that read. */
  readonly line: number;
  readonly depth: number;
};

/** A scalar argument, or the bytes of a struct passed by value. */
type ArgValue = bigint | Uint8Array;

/** What the code of a function asks of the machine. */
type Request =
  | { readonly kind: "line"; readonly line: number }
  | {
      readonly kind: "invoke";
      readonly func: FunctionDef;
      readonly args: readonly ArgValue[];
      readonly statementCall: boolean;
    };

/** Code that may pause; it is resumed with the value a call returned. */
type Eval<T> = Generator<Request, T, bigint>;

type Flow = "normal" | "break" | "continue" | { readonly result: bigint };

type Activation = {
  readonly func: FunctionDef;
  /** Offset of the frame in memory; its locals are above it. */
  readonly base: number;
  readonly code: Eval<bigint>;
  readonly statementCall: boolean;
  line: number;
};

const BASE_ADDR = 0x10000n;
const FRAME_ALIGN = 16;
/** Far more than one line can read: past it, nobody is taking the log. */
const READ_LOG_LIMIT = 1000;

class Fault extends Error {
  constructor(readonly signal: Signal) {
    super(signal);
  }
}

function alignDown(value: number): number {
  return Math.floor(value / FRAME_ALIGN) * FRAME_ALIGN;
}

function arithmetic(op: ArithOp, left: bigint, right: bigint, type: CType): bigint {
  const a = convert(left, type);
  const b = convert(right, type);
  if (op === "/" || op === "%") {
    // x86 traps on both, for the quotient and for the remainder.
    const overflows = isSignedType(type) && b === -1n && a === minValue(type);
    if (b === 0n || overflows) throw new Fault("SIGFPE");
  }
  switch (op) {
    case "+":
      return convert(a + b, type);
    case "-":
      return convert(a - b, type);
    case "*":
      return convert(a * b, type);
    case "/":
      return convert(a / b, type);
    case "%":
      return convert(a % b, type);
  }
}

function compare(op: CompareOp, a: bigint, b: bigint): boolean {
  switch (op) {
    case "==":
      return a === b;
    case "!=":
      return a !== b;
    case "<":
      return a < b;
    case "<=":
      return a <= b;
    case ">":
      return a > b;
    case ">=":
      return a >= b;
  }
}

/** Executes a parsed program, pausing at every event. */
export class Machine {
  private readonly bytes: Uint8Array;
  /** Where the stack ends: a frame below this does not fit. */
  private readonly stackStart: number;
  private readonly stack: Activation[] = [];
  private readonly input: InputReader;
  private readonly stepLimit: number;
  private written = "";
  private reads: MemoryRead[] = [];

  constructor(
    private readonly program: ProgramAst,
    input: string,
    options: Required<SessionOptions>,
  ) {
    this.input = new InputReader(input);
    this.stepLimit = options.stepLimit;
    // Between the globals and the stack there is room for the one frame that
    // overflows, so that its arguments can still be read.
    const frames = [...program.functions.values()].map((f) => f.frameSize);
    const guard = Math.max(...frames) + FRAME_ALIGN;
    this.stackStart = alignDown(program.globalsSize + guard + FRAME_ALIGN - 1);
    this.bytes = new Uint8Array(this.stackStart + options.stackSize);
    for (const init of program.globalInits) {
      // Constant initializers never pause.
      this.initialize(init, 0).next();
    }
  }

  get output(): string {
    return this.written;
  }

  *run(): Generator<ExecEvent, ExitStatus> {
    let steps = 0;
    let resume = 0n;
    const main = this.program.functions.get("main")!;
    if (!this.push(main, [], false)) return yield* this.crash("SIGSEGV");

    for (;;) {
      const top = this.stack[this.stack.length - 1]!;
      let request: IteratorResult<Request, bigint>;
      try {
        request = top.code.next(resume);
      } catch (err) {
        if (!(err instanceof Fault)) throw err;
        return yield* this.crash(err.signal);
      }

      if (request.done === true) {
        const depth = this.stack.length;
        this.stack.pop();
        if (depth === 1) return { kind: "exited", code: Number(request.value & 0xffn) };
        resume = request.value;
        const value = this.returnedText(top.func, resume);
        yield { kind: "return", depth, value, statementCall: top.statementCall };
      } else if (request.value.kind === "line") {
        if (++steps > this.stepLimit) return { kind: "step-limit", limit: this.stepLimit };
        top.line = request.value.line;
        if (this.reads.length > READ_LOG_LIMIT) this.reads = [];
        yield { kind: "line", line: top.line, depth: this.stack.length };
      } else {
        const { func, args, statementCall } = request.value;
        const fits = this.push(func, args, statementCall);
        yield { kind: "call", depth: this.stack.length };
        if (!fits) return yield* this.crash("SIGSEGV");
      }
    }
  }

  private *crash(signal: Signal): Generator<ExecEvent, ExitStatus> {
    yield { kind: "fault", signal };
    return { kind: "signaled", signal };
  }

  /** Reserves a frame and stores the arguments; false on a stack overflow. */
  private push(func: FunctionDef, args: readonly ArgValue[], statementCall: boolean): boolean {
    const caller = this.stack[this.stack.length - 1];
    const base = alignDown((caller?.base ?? this.bytes.length) - func.frameSize);
    this.bytes.fill(0, base, base + func.frameSize);
    func.params.forEach((param, i) => {
      this.store(this.addressOf(param, base), param.type, args[i]!);
    });
    const code = this.body(func, base);
    this.stack.push({ func, base, code, statementCall, line: func.line });
    return base >= this.stackStart;
  }

  // ---- memory ----

  private addressOf(decl: VarDecl, base: number): bigint {
    return BASE_ADDR + BigInt(decl.global ? decl.offset : base + decl.offset);
  }

  /** The offset of `size` bytes at `address`, which must be mapped. */
  private locate(address: bigint, size: number): number {
    const offset = address - BASE_ADDR;
    if (offset < 0n || offset + BigInt(size) > BigInt(this.bytes.length)) {
      throw new Fault("SIGSEGV");
    }
    return Number(offset);
  }

  /** A read by the program, which a read watchpoint can see. */
  private load(address: bigint, type: CType): bigint {
    const value = this.peek(address, type);
    this.logRead(address, sizeOf(type));
    return value;
  }

  private logRead(address: bigint, size: number): void {
    const depth = this.stack.length;
    const { line } = this.stack[depth - 1]!;
    this.reads.push({ address, size, line, depth });
  }

  /** A read that leaves no trace: the debugger's own. */
  private peek(address: bigint, type: CType): bigint {
    const size = sizeOf(type);
    const offset = this.locate(address, size);
    const raw = readLittleEndian(this.bytes, offset, size, isSignedType(type));
    return type.kind === "bool" ? convert(raw, type) : raw;
  }

  private store(address: bigint, type: CType, value: ArgValue): void {
    const size = sizeOf(type);
    const offset = this.locate(address, size);
    if (typeof value === "bigint") {
      writeLittleEndian(this.bytes, offset, size, convert(value, type));
    } else {
      this.bytes.set(value, offset);
    }
  }

  /** The value of an expression, as it is passed or copied: structs by bytes. */
  private *evaluate(expr: Expr, base: number): Eval<ArgValue> {
    const type = expr.type as CType;
    if (type.kind !== "struct") return yield* this.value(expr, base);
    const address = yield* this.address(expr, base);
    const offset = this.locate(address, sizeOf(type));
    this.logRead(address, sizeOf(type));
    return this.bytes.slice(offset, offset + sizeOf(type));
  }

  private *initialize({ decl, zero, writes }: Initializer, base: number): Eval<void> {
    const values: ArgValue[] = [];
    for (const write of writes) values.push(yield* this.evaluate(write.value, base));
    const start = this.addressOf(decl, base);
    if (zero) {
      const offset = this.locate(start, sizeOf(decl.type));
      this.bytes.fill(0, offset, offset + sizeOf(decl.type));
    }
    writes.forEach((write, i) => {
      this.store(start + BigInt(write.offset), write.type, values[i]!);
    });
  }

  // ---- statements ----

  private *body(func: FunctionDef, base: number): Eval<bigint> {
    const flow = yield* this.block(func.body, base);
    yield { kind: "line", line: func.endLine };
    return typeof flow === "object" ? flow.result : 0n;
  }

  private *block(statements: readonly Stmt[], base: number): Eval<Flow> {
    for (const statement of statements) {
      const flow = yield* this.statement(statement, base);
      if (flow !== "normal") return flow;
    }
    return "normal";
  }

  private *statement(stmt: Stmt, base: number): Eval<Flow> {
    switch (stmt.kind) {
      case "decl":
        // A declaration without initializers has no code.
        if (stmt.inits.length === 0) return "normal";
        yield { kind: "line", line: stmt.line };
        yield* this.simple(stmt, base);
        return "normal";
      case "expr":
        yield { kind: "line", line: stmt.line };
        yield* this.simple(stmt, base);
        return "normal";
      case "if":
        for (const branch of stmt.branches) {
          yield { kind: "line", line: branch.line };
          if ((yield* this.value(branch.cond, base)) !== 0n) {
            return yield* this.block(branch.body, base);
          }
        }
        return yield* this.block(stmt.elseBody, base);
      case "for":
      case "while":
        return yield* this.loop(stmt, base);
      case "break":
      case "continue":
        yield { kind: "line", line: stmt.line };
        return stmt.kind;
      case "return": {
        yield { kind: "line", line: stmt.line };
        const result = stmt.value === null ? 0n : yield* this.value(stmt.value, base);
        const { returnType } = this.stack[this.stack.length - 1]!.func;
        return { result: returnType === "void" ? 0n : convert(result, returnType) };
      }
      case "cin":
        yield { kind: "line", line: stmt.line };
        for (const target of stmt.targets) yield* this.read(target, base);
        return "normal";
      case "cout":
        yield { kind: "line", line: stmt.line };
        for (const item of stmt.items) yield* this.write(item, base);
        return "normal";
    }
  }

  private *loop(stmt: Stmt & { kind: "for" | "while" }, base: number): Eval<Flow> {
    const header: Request = { kind: "line", line: stmt.line };
    yield header;
    if (stmt.kind === "for" && stmt.init !== null) yield* this.simple(stmt.init, base);
    for (;;) {
      if (stmt.cond !== null && (yield* this.value(stmt.cond, base)) === 0n) return "normal";
      const flow = yield* this.block(stmt.body, base);
      if (flow === "break") return "normal";
      if (typeof flow === "object") return flow;
      // The increment and the next check share the header line.
      yield header;
      if (stmt.kind === "for" && stmt.inc !== null) yield* this.discard(stmt.inc, base);
    }
  }

  private *simple(stmt: SimpleStmt, base: number): Eval<void> {
    if (stmt.kind === "expr") {
      yield* this.discard(stmt.expr, base);
      return;
    }
    for (const init of stmt.inits) yield* this.initialize(init, base);
  }

  /** Runs an expression for its effects only. */
  private *discard(expr: Expr, base: number): Eval<void> {
    if (expr.lvalue) yield* this.address(expr, base);
    else yield* this.value(expr, base);
  }

  private *read({ kind, target }: CinTarget, base: number): Eval<void> {
    const address = yield* this.address(target, base);
    const type = target.type as CType;
    if (kind === "int") {
      const value = this.input.integer(type);
      if (value !== null) this.store(address, type, value);
    } else if (kind === "char") {
      const ch = this.input.char();
      if (ch !== null) this.store(address, type, BigInt(ch.charCodeAt(0)));
    } else {
      const word = this.input.word();
      if (word === null) return;
      // No bounds check, as in C: only unmapped memory stops it.
      const data = new TextEncoder().encode(`${word}\0`);
      this.bytes.set(data, this.locate(address, data.length));
    }
  }

  private *write(item: CoutItem, base: number): Eval<void> {
    if (item.kind === "text") {
      this.written += item.text;
      return;
    }
    const value = yield* this.value(item.value, base);
    switch (item.kind) {
      case "int":
        this.written += value.toString();
        break;
      case "bool":
        this.written += value === 0n ? "0" : "1";
        break;
      case "char":
        this.written += String.fromCharCode(Number(value & 0xffn));
        break;
      case "cstring": {
        const start = this.locate(value, 1);
        const end = this.bytes.indexOf(0, start);
        // Without a terminator the read runs off the end of memory.
        if (end < 0) throw new Fault("SIGSEGV");
        this.logRead(value, end - start + 1);
        this.written += new TextDecoder().decode(this.bytes.subarray(start, end));
        break;
      }
    }
  }

  // ---- expressions ----

  /** The address of an lvalue, after any effect the expression has. */
  private *address(expr: Expr, base: number): Eval<bigint> {
    const type = expr.type as CType;
    switch (expr.kind) {
      case "var":
        return this.addressOf(expr.decl, base);
      case "deref":
        return yield* this.value(expr.pointer, base);
      case "index": {
        const pointer = yield* this.value(expr.pointer, base);
        const index = yield* this.value(expr.index, base);
        return BigInt.asUintN(64, pointer + index * BigInt(sizeOf(type)));
      }
      case "member":
        return (yield* this.address(expr.object, base)) + BigInt(expr.offset);
      case "assign": {
        // C++17 evaluates the right side of an assignment first.
        const value = yield* this.evaluate(expr.value, base);
        const target = yield* this.address(expr.target, base);
        this.store(target, type, value);
        return target;
      }
      case "compound": {
        const value = yield* this.value(expr.value, base);
        const target = yield* this.address(expr.target, base);
        const old = this.load(target, type);
        const { op, opType } = expr;
        const result =
          opType.kind === "pointer"
            ? old + (op === "-" ? -value : value) * BigInt(sizeOf(opType.to))
            : arithmetic(op, old, value, opType);
        this.store(target, type, result);
        return target;
      }
      case "increment": {
        const target = yield* this.address(expr.target, base);
        this.store(target, type, this.load(target, type) + expr.step);
        return target;
      }
      default:
        throw new Error(`${expr.kind} is not an lvalue`);
    }
  }

  /** The value of a scalar expression, normalized to its type. */
  private *value(expr: Expr, base: number): Eval<bigint> {
    const type = expr.type as CType;
    if (expr.lvalue) return this.load(yield* this.address(expr, base), type);
    switch (expr.kind) {
      case "literal":
        return expr.value;
      case "decay":
        return yield* this.address(expr.array, base);
      case "address":
        return yield* this.address(expr.operand, base);
      case "unary": {
        const operand = yield* this.value(expr.operand, base);
        if (expr.op === "!") return operand === 0n ? 1n : 0n;
        return convert(expr.op === "-" ? -operand : operand, type);
      }
      case "arith": {
        const left = yield* this.value(expr.left, base);
        const right = yield* this.value(expr.right, base);
        return arithmetic(expr.op, left, right, type);
      }
      case "offset": {
        const first = yield* this.value(expr.countFirst ? expr.count : expr.pointer, base);
        const second = yield* this.value(expr.countFirst ? expr.pointer : expr.count, base);
        const [pointer, count] = expr.countFirst ? [second, first] : [first, second];
        return BigInt.asUintN(64, pointer + expr.sign * count * BigInt(expr.size));
      }
      case "distance": {
        const left = yield* this.value(expr.left, base);
        const right = yield* this.value(expr.right, base);
        return (left - right) / BigInt(expr.size);
      }
      case "compare": {
        const left = convert(yield* this.value(expr.left, base), expr.operandType);
        const right = convert(yield* this.value(expr.right, base), expr.operandType);
        return compare(expr.op, left, right) ? 1n : 0n;
      }
      case "logical": {
        const left = (yield* this.value(expr.left, base)) !== 0n;
        // Short circuit: the right side runs only if it can change the result.
        if (left === (expr.op === "||")) return left ? 1n : 0n;
        return (yield* this.value(expr.right, base)) !== 0n ? 1n : 0n;
      }
      case "increment": {
        const target = yield* this.address(expr.target, base);
        const old = this.load(target, type);
        this.store(target, type, old + expr.step);
        return old;
      }
      case "call": {
        const args = new Array<ArgValue>(expr.args.length);
        // g++ on x86-64 evaluates arguments from the last to the first.
        for (let i = expr.args.length - 1; i >= 0; i--) {
          args[i] = yield* this.evaluate(expr.args[i]!, base);
        }
        const { func, statementCall } = expr;
        return yield { kind: "invoke", func, args, statementCall };
      }
      default:
        throw new Error(`${expr.kind} has no value`);
    }
  }

  // ---- what the debugger sees ----

  private returnedText(func: FunctionDef, value: bigint): string | undefined {
    const type = func.returnType;
    if (type === "void") return undefined;
    return formatValue({ kind: "scalar", type, raw: value }, this.state([]), undefined, {
      topLevel: true,
    });
  }

  /** An argument the way gdb's `bt` shows it. */
  private argumentText(param: VarDecl, base: number): string {
    const { type } = param;
    if (type.kind === "struct") return "...";
    const raw = this.peek(this.addressOf(param, base), type);
    const text = formatValue({ kind: "scalar", type, raw }, this.state([]), undefined, {
      topLevel: false,
    });
    const isString = type.kind === "pointer" && type.to.kind === "int" && type.to.name === "char";
    return isString && raw !== 0n ? `${text} ${this.quoted(raw)}` : text;
  }

  private quoted(address: bigint): string {
    const offset = address - BASE_ADDR;
    if (offset < 0n || offset >= BigInt(this.bytes.length)) {
      return "<error: Cannot access memory at address ADDR>";
    }
    const start = Number(offset);
    const end = this.bytes.indexOf(0, start);
    const text = this.bytes.subarray(start, end < 0 ? this.bytes.length : end);
    return `"${Array.from(text, (byte) => formatCharLiteral(byte, '"')).join("")}"`;
  }

  /** Number of frames on the stack. */
  get depth(): number {
    return this.stack.length;
  }

  private activation(level: number): Activation | undefined {
    return this.stack[this.stack.length - 1 - level];
  }

  /** The frame at `level`, which must be on the stack. */
  frame(level: number): FrameInfo {
    const { func, line, base } = this.activation(level)!;
    return {
      level,
      func: func.name,
      line,
      args: func.params.map((p) => ({ name: p.name, value: this.argumentText(p, base) })),
    };
  }

  /** The line the innermost frame is on. */
  get line(): number {
    return this.activation(0)!.line;
  }

  frames(): FrameInfo[] {
    return this.stack.map((_activation, level) => this.frame(level));
  }

  private state(bindings: readonly VariableBinding[]): MemoryState {
    return {
      baseAddr: BASE_ADDR,
      bytes: this.bytes,
      // A later binding wins, so an inner name hides an outer one.
      vars: new Map(bindings.map((binding) => [binding.name, binding])),
      types: this.program.structs,
    };
  }

  /** The program's reads since the last call, oldest first; empties the log. */
  takeReads(): MemoryRead[] {
    const reads = this.reads;
    this.reads = [];
    return reads;
  }

  /** `set var`: stores `value`, converted to the variable's type; false when `name` is not in scope. */
  assign(level: number, name: string, value: bigint): boolean {
    const binding = this.memory(level).vars.get(name);
    if (binding === undefined) return false;
    this.store(binding.addr, binding.type, value);
    return true;
  }

  /** Memory of the frame at `level`; with no frame left, only the globals. */
  memory(level: number): MemoryState {
    const frame = this.activation(level);
    const bind = (decl: VarDecl, base: number): VariableBinding => ({
      name: decl.name,
      type: decl.type,
      addr: this.addressOf(decl, base),
    });
    const globals = this.program.globals.map((decl) => bind(decl, 0));
    if (frame === undefined) return this.state(globals);
    const { func, line, base } = frame;
    const locals = func.scopes
      .filter((scope) => scope.from <= line && line <= scope.to)
      .flatMap((scope) => scope.vars.map((decl) => bind(decl, base)));
    return this.state([...globals, ...locals]);
  }
}
