// Parser and type checker of the C++ subset (ADR-T27-1 section 1). The layout
// rules put every statement on its own line, so the parser works line by line:
// each construct must use up the tokens of its line.
import {
  T_BOOL,
  T_CHAR,
  T_INT,
  T_LONG,
  alignOf,
  arrayType,
  pointerType,
  sizeOf,
  structLayout,
  type CType,
  type PrimitiveType,
  type StructField,
  type StructType,
} from "../memory";
import type {
  ArithOp,
  CinTarget,
  CompareOp,
  CoutItem,
  Expr,
  ExprNode,
  ExprType,
  FunctionDef,
  IfBranch,
  InitWrite,
  Initializer,
  ProgramAst,
  Scope,
  SimpleStmt,
  Stmt,
  VarDecl,
} from "./ast";
import { CompileError } from "./errors";
import { tokenize, type Token } from "./lexer";
import { commonType, isCharType, isInteger, maxValue, promote, sameType } from "./types";

/** Largest object a program may declare, so a typo cannot exhaust memory. */
const MAX_OBJECT_BYTES = 1 << 24;

const TYPE_WORDS = new Set([
  "void",
  "bool",
  "char",
  "signed",
  "unsigned",
  "short",
  "int",
  "long",
]);

const NAMED_TYPES: ReadonlyMap<string, PrimitiveType> = new Map<string, PrimitiveType>([
  ["bool", T_BOOL],
  ["char", T_CHAR],
  ["signed char", { kind: "int", name: "signed char" }],
  ["unsigned char", { kind: "int", name: "unsigned char" }],
  ["short", { kind: "int", name: "short" }],
  ["unsigned short", { kind: "int", name: "unsigned short" }],
  ["int", T_INT],
  ["unsigned int", { kind: "int", name: "unsigned int" }],
  ["unsigned", { kind: "int", name: "unsigned int" }],
  ["long", T_LONG],
  ["unsigned long", { kind: "int", name: "unsigned long" }],
  ["long long", { kind: "int", name: "long long" }],
  ["unsigned long long", { kind: "int", name: "unsigned long long" }],
]);

/** Words that cannot name a variable, function, struct or field. */
const KEYWORDS = new Set([
  ...TYPE_WORDS,
  ..."if else for while do switch case default goto break continue return".split(" "),
  ..."struct class enum union typedef template typename using namespace".split(" "),
  ..."const static auto sizeof new delete true false nullptr".split(" "),
  ..."float double string cin cout endl std".split(" "),
]);

const ASSIGN_OPS: ReadonlyMap<string, ArithOp | null> = new Map<string, ArithOp | null>([
  ["=", null],
  ["+=", "+"],
  ["-=", "-"],
  ["*=", "*"],
  ["/=", "/"],
  ["%=", "%"],
]);

/** Binary operators from the loosest to the tightest level. */
const LEVELS: readonly (readonly string[])[] = [
  ["||"],
  ["&&"],
  ["==", "!="],
  ["<", "<=", ">", ">="],
  ["+", "-"],
  ["*", "/", "%"],
];
/** `<<` and `>>` of streams bind looser than `+`, and tighter than `<`. */
const STREAM_OPERAND_LEVEL = 4;

const INCLUDE_LINE = /^\s*#\s*include\s*<iostream>\s*$/;

/** The tokens of one source line, read left to right. */
class Line {
  private pos = 0;

  constructor(
    readonly no: number,
    private readonly tokens: readonly Token[],
  ) {}

  peek(offset = 0): Token | undefined {
    return this.tokens[this.pos + offset];
  }

  /** The operator or word at `offset`; literals never match. */
  word(offset = 0): string | undefined {
    const token = this.peek(offset);
    return token?.kind === "punct" || token?.kind === "ident" ? token.text : undefined;
  }

  take(): Token {
    const token = this.peek();
    if (token === undefined) this.fail("unexpected end of line");
    this.pos++;
    return token;
  }

  match(text: string): boolean {
    if (this.word() !== text) return false;
    this.pos++;
    return true;
  }

  expect(...texts: readonly string[]): void {
    for (const text of texts) {
      if (!this.match(text)) this.fail(`expected "${text}"`);
    }
  }

  end(): void {
    if (this.peek() !== undefined) this.fail(`unexpected "${this.peek()!.text}"`);
  }

  /** Whether the whole line is exactly these tokens. */
  is(...texts: readonly string[]): boolean {
    return this.tokens.length === texts.length && texts.every((t, i) => this.word(i) === t);
  }

  fail(message: string): never {
    throw new CompileError(this.no, message);
  }
}

function groupLines(tokens: readonly Token[]): Line[] {
  const byLine = new Map<number, Token[]>();
  for (const token of tokens) {
    const list = byLine.get(token.line);
    if (list === undefined) byLine.set(token.line, [token]);
    else list.push(token);
  }
  return [...byLine].map(([no, list]) => new Line(no, list));
}

function alignUp(value: number, align: number): number {
  return Math.ceil(value / align) * align;
}

function node(type: ExprType, lvalue: boolean, data: ExprNode): Expr {
  return { ...data, type, lvalue };
}

function rvalue(type: ExprType, data: ExprNode): Expr {
  return node(type, false, data);
}

function literal(type: CType, value: bigint, isNull = false): Expr {
  return rvalue(type, { kind: "literal", value, isNull });
}

function isNull(expr: Expr): boolean {
  return expr.kind === "literal" && expr.isNull;
}

function isConstant(expr: Expr): boolean {
  if (expr.kind === "unary") return expr.op !== "!" && expr.operand.kind === "literal";
  return expr.kind === "literal";
}

class Parser {
  private readonly lines: readonly Line[];
  private next = 0;
  private cur: Line;

  private readonly structs = new Map<string, StructType>();
  private readonly functions = new Map<string, FunctionDef>();
  private readonly globals: VarDecl[] = [];
  private readonly globalInits: Initializer[] = [];
  private globalsSize = 0;

  /** Name scopes, the globals first. */
  private readonly names: Map<string, VarDecl>[] = [new Map()];
  private func: FunctionDef | null = null;
  private visible: Scope | null = null;
  private frameCursor = 0;
  private loopDepth = 0;

  constructor(lines: readonly Line[]) {
    this.lines = lines;
    this.cur = new Line(1, []);
  }

  private advance(): Line {
    const line = this.lines[this.next];
    if (line === undefined) this.cur.fail("unexpected end of file");
    this.next++;
    this.cur = line;
    return line;
  }

  // ---- top level ----

  program(): ProgramAst {
    const using = this.lines[0];
    if (using === undefined || !using.is("using", "namespace", "std", ";")) {
      throw new CompileError(1, 'expected "using namespace std;"');
    }
    this.next = 1;
    this.cur = using;
    while (this.next < this.lines.length) this.topLevel(this.advance());

    const main = this.functions.get("main");
    if (main === undefined) throw new CompileError(1, "the program has no main");
    return {
      structs: this.structs,
      globals: this.globals,
      globalInits: this.globalInits,
      globalsSize: this.globalsSize,
      functions: this.functions,
    };
  }

  private topLevel(line: Line): void {
    if (line.word() === "struct") {
      this.struct(line);
      return;
    }
    const base = this.baseType(line);
    // Look past the stars for `name (`.
    let stars = 0;
    while (line.word(stars) === "*") stars++;
    if (line.word(stars + 1) === "(") {
      this.function(line, base);
      return;
    }
    if (base === "void") line.fail("void is only a return type");
    this.declarators(line, base, this.globalInits);
    line.expect(";");
    line.end();
  }

  private struct(line: Line): void {
    line.expect("struct");
    const name = this.name(line);
    line.expect("{");
    line.end();
    if (this.isTaken(name)) line.fail(`"${name}" is already declared`);

    const fields: StructField[] = [];
    // Registered before its fields, so that they may point to it.
    const type: StructType = { kind: "struct", name, fields };
    this.structs.set(name, type);
    for (let field: Line = this.advance(); !field.is("}", ";"); field = this.advance()) {
      const base = this.baseType(field);
      if (base === "void") field.fail("void is only a return type");
      do {
        const declared = this.declarator(field, base);
        if (this.holds(declared.type, type)) field.fail(`struct ${name} cannot contain itself`);
        if (fields.some((f) => f.name === declared.name)) {
          field.fail(`field "${declared.name}" is declared twice`);
        }
        fields.push(declared);
        this.checkSize(field, type);
      } while (field.match(","));
      field.expect(";");
      field.end();
    }
  }

  private holds(type: CType, struct: StructType): boolean {
    return type.kind === "array" ? this.holds(type.elem, struct) : type === struct;
  }

  private function(line: Line, base: CType | "void"): void {
    let returnType = base;
    while (line.match("*")) {
      if (returnType === "void") line.fail("void pointers are not supported");
      returnType = pointerType(returnType);
    }
    if (returnType !== "void" && returnType.kind === "struct") {
      line.fail("returning a struct is not supported");
    }
    const name = this.name(line);
    if (this.isTaken(name)) line.fail(`"${name}" is already declared`);

    const params: VarDecl[] = [];
    const scope: Scope = { from: line.no, to: line.no, vars: [] };
    const func: FunctionDef = {
      name,
      returnType,
      params,
      body: [],
      line: line.no,
      endLine: line.no,
      frameSize: 0,
      scopes: [scope],
    };
    this.func = func;
    this.visible = scope;
    this.frameCursor = 0;
    this.names.push(new Map());

    line.expect("(");
    if (!line.match(")")) {
      do {
        params.push(this.param(line));
      } while (line.match(","));
      line.expect(")");
    }
    line.expect("{");
    line.end();
    const isMain = returnType !== "void" && sameType(returnType, T_INT) && params.length === 0;
    if (name === "main" && !isMain) line.fail("main must be int main()");
    // Registered before its body, so that it may call itself.
    this.functions.set(name, func);

    const closer = this.statements(func.body);
    closer.end();
    func.endLine = closer.no;
    scope.to = closer.no;
    // The frame holds the variables plus 16 bytes, in 16-byte steps.
    func.frameSize = alignUp(this.frameCursor + 16, 16);

    this.names.pop();
    this.func = null;
    this.visible = null;
  }

  private param(line: Line): VarDecl {
    const base = this.baseType(line);
    if (base === "void") line.fail("void is only a return type");
    let type: CType = base;
    while (line.match("*")) type = pointerType(type);
    const name = this.name(line);
    if (line.match("[")) {
      line.expect("]");
      type = pointerType(type);
    }
    return this.declare(line, name, type);
  }

  // ---- types and declarations ----

  private startsType(line: Line): boolean {
    const word = line.word();
    if (word === undefined) return false;
    return TYPE_WORDS.has(word) || (this.structs.has(word) && this.lookup(word) === undefined);
  }

  private baseType(line: Line): CType | "void" {
    const struct = this.structs.get(line.word() ?? "");
    if (struct !== undefined) {
      line.take();
      return struct;
    }
    const words: string[] = [];
    while (TYPE_WORDS.has(line.word() ?? "")) words.push(line.take().text);
    const spelled = words.join(" ");
    if (spelled === "void") return "void";
    const named = NAMED_TYPES.get(spelled);
    if (named === undefined) {
      line.fail(`unknown type "${spelled || (line.peek()?.text ?? "")}"`);
    }
    return named;
  }

  private declarator(line: Line, base: CType): { name: string; type: CType } {
    let type = base;
    while (line.match("*")) type = pointerType(type);
    const name = this.name(line);
    const dims: number[] = [];
    while (line.match("[")) {
      const size = line.take();
      const length = Number(size.text);
      if (size.kind !== "number" || length === 0) {
        line.fail("an array size must be a positive integer literal");
      }
      dims.push(length);
      line.expect("]");
    }
    if (dims.length > 2) line.fail("arrays have at most two dimensions");
    type = dims.reduceRight<CType>(arrayType, type);
    this.checkSize(line, type);
    return { name, type };
  }

  private checkSize(line: Line, type: CType): void {
    if (sizeOf(type) > MAX_OBJECT_BYTES) line.fail("object is too large");
  }

  private name(line: Line): string {
    const token = line.take();
    if (token.kind !== "ident" || KEYWORDS.has(token.text)) {
      line.fail(`"${token.text}" is not a name`);
    }
    return token.text;
  }

  private isTaken(name: string): boolean {
    return this.structs.has(name) || this.functions.has(name) || this.names[0]!.has(name);
  }

  private lookup(name: string): VarDecl | undefined {
    for (let i = this.names.length - 1; i >= 0; i--) {
      const found = this.names[i]!.get(name);
      if (found !== undefined) return found;
    }
    return undefined;
  }

  private declare(line: Line, name: string, type: CType): VarDecl {
    const scope = this.names[this.names.length - 1]!;
    const global = this.func === null;
    if (scope.has(name) || (global && this.isTaken(name))) {
      line.fail(`"${name}" is already declared`);
    }
    let offset: number;
    if (global) {
      // Placed like `buildMemoryState` places its variables.
      offset = alignUp(this.globalsSize, Math.max(8, alignOf(type)));
      this.globalsSize = offset + sizeOf(type);
      if (this.globalsSize > MAX_OBJECT_BYTES) line.fail("the globals are too large");
    } else {
      offset = alignUp(this.frameCursor, alignOf(type));
      this.frameCursor = offset + sizeOf(type);
      if (this.frameCursor > MAX_OBJECT_BYTES) line.fail("the local variables are too large");
    }
    const decl: VarDecl = { name, type, global, offset };
    scope.set(name, decl);
    if (global) this.globals.push(decl);
    else this.visible!.vars.push(decl);
    return decl;
  }

  /** `d1, d2 = e, d3[2] = {…}`; only initialized variables go into `inits`. */
  private declarators(line: Line, base: CType, inits: Initializer[]): void {
    do {
      const { name, type } = this.declarator(line, base);
      const decl = this.declare(line, name, type);
      if (!line.match("=")) continue;
      const writes: InitWrite[] = [];
      const zero = line.word() === "{";
      if (zero) this.braceList(line, type, 0, writes);
      else writes.push(this.initWrite(line, type, 0));
      if (decl.global && !writes.every((w) => isConstant(w.value))) {
        line.fail("a global initializer must be constant");
      }
      inits.push({ decl, zero, writes });
    } while (line.match(","));
  }

  private initWrite(line: Line, type: CType, offset: number): InitWrite {
    return { offset, type, value: this.convertible(line, type, this.expression(line)) };
  }

  private braceList(line: Line, type: CType, offset: number, writes: InitWrite[]): void {
    line.expect("{");
    let slots: readonly { type: CType; offset: number }[] | null = null;
    if (type.kind === "struct") slots = structLayout(type).fields;
    else if (type.kind !== "array") slots = [{ type, offset: 0 }];
    for (let i = 0; !line.match("}"); i++) {
      let slot = slots?.[i];
      if (type.kind === "array" && i < type.length) {
        slot = { type: type.elem, offset: i * sizeOf(type.elem) };
      }
      if (slot === undefined) line.fail("too many initializers");
      if (line.word() === "{") this.braceList(line, slot.type, offset + slot.offset, writes);
      else writes.push(this.initWrite(line, slot.type, offset + slot.offset));
      if (!line.match(",")) {
        line.expect("}");
        break;
      }
    }
  }

  // ---- statements ----

  /** Parses statements up to the line that starts with `}`, and returns it. */
  private statements(into: Stmt[]): Line {
    for (let line = this.advance(); ; line = this.advance()) {
      if (line.match("}")) return line;
      into.push(this.statement(line));
    }
  }

  /** A nested block opened on line `open`, with its own variables. */
  private block(open: number): { body: Stmt[]; closer: Line } {
    return this.scoped(open + 1, (scope) => {
      const body: Stmt[] = [];
      const closer = this.statements(body);
      scope.to = closer.no - 1;
      return { body, closer };
    });
  }

  private scoped<T>(from: number, parse: (scope: Scope) => T): T {
    const outer = this.visible;
    // Pushed before its contents, so that nested scopes come after it.
    const scope: Scope = { from, to: from, vars: [] };
    this.func!.scopes.push(scope);
    this.visible = scope;
    this.names.push(new Map());
    const result = parse(scope);
    this.names.pop();
    this.visible = outer;
    return result;
  }

  private statement(line: Line): Stmt {
    switch (line.word()) {
      case "if":
        return this.ifStatement(line);
      case "for":
        return this.forStatement(line);
      case "while":
        return this.whileStatement(line);
      case "break":
      case "continue": {
        const kind = line.take().text as "break" | "continue";
        if (this.loopDepth === 0) line.fail(`${kind} outside a loop`);
        line.expect(";");
        line.end();
        return { kind, line: line.no };
      }
      case "return":
        return this.returnStatement(line);
      case "cin":
        return this.cinStatement(line);
      case "cout":
        return this.coutStatement(line);
      default: {
        const stmt = this.simpleStatement(line);
        line.expect(";");
        line.end();
        return stmt;
      }
    }
  }

  /** A declaration or an expression, without its `;`. */
  private simpleStatement(line: Line): SimpleStmt {
    if (this.startsType(line)) {
      const base = this.baseType(line);
      if (base === "void") line.fail("void is only a return type");
      const inits: Initializer[] = [];
      this.declarators(line, base, inits);
      return { kind: "decl", line: line.no, inits };
    }
    const expr = this.expression(line);
    if (expr.kind === "call") expr.statementCall = true;
    return { kind: "expr", line: line.no, expr };
  }

  private parenthesizedCondition(line: Line): Expr {
    line.expect("(");
    const cond = this.condition(line, this.expression(line));
    line.expect(")", "{");
    line.end();
    return cond;
  }

  private ifStatement(line: Line): Stmt {
    line.expect("if");
    const branches: IfBranch[] = [];
    let head = line;
    for (;;) {
      const cond = this.parenthesizedCondition(head);
      const { body, closer } = this.block(head.no);
      branches.push({ line: head.no, cond, body });
      if (closer.peek() === undefined) {
        return { kind: "if", line: line.no, branches, elseBody: [] };
      }
      closer.expect("else");
      if (closer.match("if")) {
        head = closer;
        continue;
      }
      closer.expect("{");
      closer.end();
      const last = this.block(closer.no);
      last.closer.end();
      return { kind: "if", line: line.no, branches, elseBody: last.body };
    }
  }

  private loopBody(open: number): { body: Stmt[]; closer: Line } {
    this.loopDepth++;
    const loop = this.block(open);
    loop.closer.end();
    this.loopDepth--;
    return loop;
  }

  private forStatement(line: Line): Stmt {
    // The variables of the `init` part are visible from the `for` line on.
    return this.scoped(line.no, (scope): Stmt => {
      line.expect("for", "(");
      let init: SimpleStmt | null = null;
      if (!line.match(";")) {
        init = this.simpleStatement(line);
        line.expect(";");
      }
      let cond: Expr | null = null;
      if (!line.match(";")) {
        cond = this.condition(line, this.expression(line));
        line.expect(";");
      }
      let inc: Expr | null = null;
      if (!line.match(")")) {
        inc = this.expression(line);
        line.expect(")");
      }
      line.expect("{");
      line.end();
      const { body, closer } = this.loopBody(line.no);
      scope.to = closer.no - 1;
      return { kind: "for", line: line.no, init, cond, inc, body };
    });
  }

  private whileStatement(line: Line): Stmt {
    line.expect("while");
    const cond = this.parenthesizedCondition(line);
    return { kind: "while", line: line.no, cond, body: this.loopBody(line.no).body };
  }

  private returnStatement(line: Line): Stmt {
    line.expect("return");
    const returnType = this.func!.returnType;
    let value: Expr | null = null;
    if (!line.match(";")) {
      if (returnType === "void") line.fail("a void function returns no value");
      value = this.convertible(line, returnType, this.expression(line));
      line.expect(";");
    } else if (returnType !== "void") {
      line.fail("return needs a value");
    }
    line.end();
    return { kind: "return", line: line.no, value };
  }

  private cinStatement(line: Line): Stmt {
    line.expect("cin", ">>");
    const targets: CinTarget[] = [];
    do {
      targets.push(this.cinTarget(line, this.binary(line, STREAM_OPERAND_LEVEL)));
    } while (line.match(">>"));
    line.expect(";");
    line.end();
    return { kind: "cin", line: line.no, targets };
  }

  private cinTarget(line: Line, target: Expr): CinTarget {
    const { type } = target;
    if (target.lvalue && type !== "void") {
      if (type.kind === "array" && sameType(type.elem, T_CHAR)) return { kind: "word", target };
      if (type.kind === "int") return { kind: isCharType(type) ? "char" : "int", target };
    }
    line.fail("cin reads integers, chars and char arrays");
  }

  private coutStatement(line: Line): Stmt {
    line.expect("cout", "<<");
    const items: CoutItem[] = [];
    do {
      items.push(this.coutItem(line));
    } while (line.match("<<"));
    line.expect(";");
    line.end();
    return { kind: "cout", line: line.no, items };
  }

  private coutItem(line: Line): CoutItem {
    if (line.peek()?.kind === "string") return { kind: "text", text: line.take().text };
    if (line.match("endl")) return { kind: "text", text: "\n" };
    const value = this.value(line, this.binary(line, STREAM_OPERAND_LEVEL));
    const type = value.type as CType;
    if (type.kind === "bool") return { kind: "bool", value };
    if (type.kind === "int") return { kind: isCharType(type) ? "char" : "int", value };
    if (type.kind === "pointer" && sameType(type.to, T_CHAR) && !isNull(value)) {
      return { kind: "cstring", value };
    }
    line.fail("cout writes integers, chars, bools and strings");
  }

  // ---- type checking ----

  /** The expression used as a value: not `void`, and arrays decay. */
  private value(line: Line, expr: Expr): Expr {
    const { type } = expr;
    if (type === "void") line.fail("a void value cannot be used");
    if (type.kind !== "array") return expr;
    return rvalue(pointerType(type.elem), { kind: "decay", array: expr });
  }

  private integer(line: Line, expr: Expr): Expr & { readonly type: PrimitiveType } {
    const value = this.value(line, expr);
    if (value.type === "void" || !isInteger(value.type)) line.fail("expected an integer");
    return value as Expr & { readonly type: PrimitiveType };
  }

  private condition(line: Line, expr: Expr): Expr {
    const value = this.value(line, expr);
    const { kind } = value.type as CType;
    if (kind === "struct") line.fail("a struct is not a condition");
    return value;
  }

  /** The value of `expr`, checked to be storable in a `target`. */
  private convertible(line: Line, target: CType, expr: Expr): Expr {
    const value = this.value(line, expr);
    const type = value.type as CType;
    let ok = false;
    if (target.kind === "bool") ok = isInteger(type) || type.kind === "pointer";
    else if (target.kind === "int") ok = isInteger(type);
    else if (target.kind === "pointer") ok = isNull(value) || sameType(target, type);
    else if (target.kind === "struct") ok = sameType(target, type);
    if (!ok) line.fail("incompatible types");
    return value;
  }

  private assignable(line: Line, expr: Expr): CType {
    const { type } = expr;
    if (!expr.lvalue || type === "void" || type.kind === "array") {
      line.fail("this cannot be assigned to");
    }
    return type;
  }

  // ---- expressions ----

  private expression(line: Line): Expr {
    const left = this.binary(line, 0);
    const word = line.word() ?? "";
    const op = ASSIGN_OPS.get(word);
    if (op === undefined) return left;
    line.take();
    const right = this.expression(line);
    return op === null ? this.assign(line, left, right) : this.compound(line, op, left, right);
  }

  private assign(line: Line, target: Expr, source: Expr): Expr {
    const type = this.assignable(line, target);
    const value = this.convertible(line, type, source);
    return node(type, true, { kind: "assign", target, value });
  }

  private compound(line: Line, op: ArithOp, target: Expr, source: Expr): Expr {
    const type = this.assignable(line, target);
    const value = this.integer(line, source);
    let opType: CType;
    if (type.kind === "pointer" && (op === "+" || op === "-")) opType = type;
    else if (isInteger(type)) opType = commonType(type, value.type);
    else line.fail(`invalid operands to ${op}=`);
    return node(type, true, { kind: "compound", op, target, value, opType });
  }

  private binary(line: Line, level: number): Expr {
    const ops = LEVELS[level];
    if (ops === undefined) return this.unary(line);
    let left = this.binary(line, level + 1);
    for (;;) {
      const op = line.word();
      if (op === undefined || !ops.includes(op)) return left;
      line.take();
      left = this.combine(line, op, left, this.binary(line, level + 1));
    }
  }

  private combine(line: Line, op: string, left: Expr, right: Expr): Expr {
    switch (op) {
      case "&&":
      case "||":
        return rvalue(T_BOOL, {
          kind: "logical",
          op,
          left: this.condition(line, left),
          right: this.condition(line, right),
        });
      case "+":
      case "-":
      case "*":
      case "/":
      case "%":
        return this.arithmetic(line, op, this.value(line, left), this.value(line, right));
      default:
        return this.compare(line, op as CompareOp, this.value(line, left), this.value(line, right));
    }
  }

  private arithmetic(line: Line, op: ArithOp, left: Expr, right: Expr): Expr {
    const a = left.type as CType;
    const b = right.type as CType;
    if (isInteger(a) && isInteger(b)) {
      return rvalue(commonType(a, b), { kind: "arith", op, left, right });
    }
    if (a.kind === "pointer" && isInteger(b) && (op === "+" || op === "-")) {
      return rvalue(a, {
        kind: "offset",
        sign: op === "+" ? 1n : -1n,
        pointer: left,
        count: right,
        size: sizeOf(a.to),
        countFirst: false,
      });
    }
    if (b.kind === "pointer" && isInteger(a) && op === "+") {
      return rvalue(b, {
        kind: "offset",
        sign: 1n,
        pointer: right,
        count: left,
        size: sizeOf(b.to),
        countFirst: true,
      });
    }
    if (a.kind === "pointer" && sameType(a, b) && op === "-") {
      return rvalue(T_LONG, { kind: "distance", left, right, size: sizeOf(a.to) });
    }
    line.fail(`invalid operands to ${op}`);
  }

  private compare(line: Line, op: CompareOp, left: Expr, right: Expr): Expr {
    const a = left.type as CType;
    const b = right.type as CType;
    let operandType: CType;
    if (isInteger(a) && isInteger(b)) operandType = commonType(a, b);
    else if (a.kind === "pointer" && (sameType(a, b) || isNull(right))) operandType = a;
    else if (b.kind === "pointer" && isNull(left)) operandType = b;
    else line.fail(`invalid operands to ${op}`);
    return rvalue(T_BOOL, { kind: "compare", op, left, right, operandType });
  }

  private unary(line: Line): Expr {
    const op = line.word();
    switch (op) {
      case "-":
      case "+": {
        line.take();
        const operand = this.integer(line, this.unary(line));
        return rvalue(promote(operand.type), { kind: "unary", op, operand });
      }
      case "!": {
        line.take();
        const operand = this.condition(line, this.unary(line));
        return rvalue(T_BOOL, { kind: "unary", op, operand });
      }
      case "&": {
        line.take();
        const operand = this.unary(line);
        if (!operand.lvalue) line.fail("cannot take this address");
        return rvalue(pointerType(operand.type as CType), { kind: "address", operand });
      }
      case "*": {
        line.take();
        return this.dereference(line, this.unary(line));
      }
      case "++":
      case "--": {
        line.take();
        return this.increment(line, op, this.unary(line), true);
      }
      default:
        return this.postfix(line);
    }
  }

  private dereference(line: Line, expr: Expr): Expr {
    const pointer = this.value(line, expr);
    const type = pointer.type as CType;
    if (type.kind !== "pointer" || isNull(pointer)) line.fail("cannot dereference this");
    return node(type.to, true, { kind: "deref", pointer });
  }

  private increment(line: Line, op: "++" | "--", target: Expr, prefix: boolean): Expr {
    const type = this.assignable(line, target);
    const sign = op === "++" ? 1n : -1n;
    let step: bigint;
    if (type.kind === "pointer") step = sign * BigInt(sizeOf(type.to));
    else if (type.kind === "int") step = sign;
    else line.fail(`invalid operand to ${op}`);
    return node(type, prefix, { kind: "increment", target, step, prefix });
  }

  private postfix(line: Line): Expr {
    let expr = this.primary(line);
    for (;;) {
      const op = line.word();
      switch (op) {
        case "[": {
          line.take();
          const pointer = this.value(line, expr);
          const type = pointer.type as CType;
          if (type.kind !== "pointer") line.fail("only arrays and pointers have elements");
          const index = this.integer(line, this.expression(line));
          line.expect("]");
          expr = node(type.to, true, { kind: "index", pointer, index });
          break;
        }
        case ".":
          line.take();
          expr = this.member(line, expr);
          break;
        case "->":
          line.take();
          expr = this.member(line, this.dereference(line, expr));
          break;
        case "++":
        case "--":
          line.take();
          expr = this.increment(line, op, expr, false);
          break;
        default:
          return expr;
      }
    }
  }

  private member(line: Line, object: Expr): Expr {
    const { type } = object;
    if (type === "void" || type.kind !== "struct") line.fail("only structs have fields");
    const name = this.name(line);
    const field = structLayout(type).fields.find((f) => f.name === name);
    if (field === undefined) line.fail(`struct ${type.name} has no field "${name}"`);
    return node(field.type, true, { kind: "member", object, offset: field.offset });
  }

  private primary(line: Line): Expr {
    const token = line.take();
    switch (token.kind) {
      case "number": {
        const value = BigInt(token.text);
        if (value > maxValue(T_LONG)) line.fail("integer literal is too large");
        return literal(value > maxValue(T_INT) ? T_LONG : T_INT, value);
      }
      case "char": {
        const code = token.text.charCodeAt(0);
        if (code > 127) line.fail("only ASCII char literals are supported");
        return literal(T_CHAR, BigInt(code));
      }
      case "string":
        return line.fail("string literals are only supported in cout");
      case "punct": {
        if (token.text !== "(") line.fail(`unexpected "${token.text}"`);
        const inner = this.expression(line);
        line.expect(")");
        return inner;
      }
      case "ident":
        return this.identifier(line, token.text);
    }
  }

  private identifier(line: Line, name: string): Expr {
    if (name === "true" || name === "false") return literal(T_BOOL, name === "true" ? 1n : 0n);
    if (name === "nullptr") return literal(pointerType(T_CHAR), 0n, true);
    const decl = this.lookup(name);
    if (decl !== undefined) return node(decl.type, true, { kind: "var", decl });
    const func = this.functions.get(name);
    if (func === undefined) line.fail(`"${name}" was not declared`);
    // A global initializer runs before any function can.
    if (this.func === null) line.fail("a global initializer must be constant");
    return this.call(line, func);
  }

  private call(line: Line, func: FunctionDef): Expr {
    line.expect("(");
    const args: Expr[] = [];
    if (!line.match(")")) {
      do {
        const param = func.params[args.length];
        if (param === undefined) line.fail(`too many arguments to ${func.name}`);
        args.push(this.convertible(line, param.type, this.expression(line)));
      } while (line.match(","));
      line.expect(")");
    }
    if (args.length !== func.params.length) line.fail(`too few arguments to ${func.name}`);
    return rvalue(func.returnType, { kind: "call", func, args, statementCall: false });
  }
}

/** Parses and type checks a program; throws `CompileError` outside the subset. */
export function parseProgram(source: string): ProgramAst {
  const [first = "", ...rest] = source.split("\n");
  if (!INCLUDE_LINE.test(first)) throw new CompileError(1, "expected #include <iostream>");
  return new Parser(groupLines(tokenize(["", ...rest].join("\n")))).program();
}
