// Typed tree of the C++ subset (ADR-T27-1). The parser resolves names and
// types, so the machine never has to look anything up by name.
import type { CType, StructType } from "../memory";

export type ExprType = CType | "void";

/** A variable with its place: from the globals start or from the frame base. */
export type VarDecl = {
  readonly name: string;
  readonly type: CType;
  readonly global: boolean;
  readonly offset: number;
};

export type ArithOp = "+" | "-" | "*" | "/" | "%";
export type CompareOp = "==" | "!=" | "<" | "<=" | ">" | ">=";

export type ExprNode =
  /** Integer, char and bool literals, and `nullptr`. */
  | { readonly kind: "literal"; readonly value: bigint; readonly isNull: boolean }
  | { readonly kind: "var"; readonly decl: VarDecl }
  | { readonly kind: "deref"; readonly pointer: Expr }
  | { readonly kind: "index"; readonly pointer: Expr; readonly index: Expr }
  | { readonly kind: "member"; readonly object: Expr; readonly offset: number }
  /** An array used as a value: the address of its first element. */
  | { readonly kind: "decay"; readonly array: Expr }
  | { readonly kind: "address"; readonly operand: Expr }
  | { readonly kind: "unary"; readonly op: "-" | "+" | "!"; readonly operand: Expr }
  /** Integer arithmetic; both operands are converted to the result type. */
  | { readonly kind: "arith"; readonly op: ArithOp; readonly left: Expr; readonly right: Expr }
  /** `pointer + count` or `pointer - count`, in elements of `size` bytes. */
  | {
      readonly kind: "offset";
      readonly sign: 1n | -1n;
      readonly pointer: Expr;
      readonly count: Expr;
      readonly size: number;
      /** `count + pointer` evaluates the count first. */
      readonly countFirst: boolean;
    }
  | { readonly kind: "distance"; readonly left: Expr; readonly right: Expr; readonly size: number }
  | {
      readonly kind: "compare";
      readonly op: CompareOp;
      readonly left: Expr;
      readonly right: Expr;
      readonly operandType: CType;
    }
  | {
      readonly kind: "logical";
      readonly op: "&&" | "||";
      readonly left: Expr;
      readonly right: Expr;
    }
  /** `target = value`; the result is the target. */
  | { readonly kind: "assign"; readonly target: Expr; readonly value: Expr }
  /** `target op= value`, computed in `opType` and converted back. */
  | {
      readonly kind: "compound";
      readonly op: ArithOp;
      readonly target: Expr;
      readonly value: Expr;
      readonly opType: CType;
    }
  /** `++`/`--` on an integer (`step` 1) or a pointer (`step` = element size). */
  | {
      readonly kind: "increment";
      readonly target: Expr;
      readonly step: bigint;
      readonly prefix: boolean;
    }
  | {
      readonly kind: "call";
      readonly func: FunctionDef;
      readonly args: readonly Expr[];
      /** The call is a whole expression statement (matters for `finish`). */
      statementCall: boolean;
    };

export type Expr = ExprNode & { readonly type: ExprType; readonly lvalue: boolean };

/** One value written into a declared object, at `offset` bytes from its start. */
export type InitWrite = { readonly offset: number; readonly type: CType; readonly value: Expr };

export type Initializer = {
  readonly decl: VarDecl;
  /** A brace list clears the whole object before writing. */
  readonly zero: boolean;
  readonly writes: readonly InitWrite[];
};

export type CinTarget = { readonly kind: "int" | "char" | "word"; readonly target: Expr };

export type CoutItem =
  | { readonly kind: "text"; readonly text: string }
  | { readonly kind: "int" | "char" | "bool" | "cstring"; readonly value: Expr };

export type IfBranch = {
  readonly line: number;
  readonly cond: Expr;
  readonly body: readonly Stmt[];
};

export type SimpleStmt =
  /** `inits` is empty when no declarator has an initializer. */
  | { readonly kind: "decl"; readonly line: number; readonly inits: readonly Initializer[] }
  | { readonly kind: "expr"; readonly line: number; readonly expr: Expr };

export type Stmt =
  | SimpleStmt
  | {
      readonly kind: "if";
      readonly line: number;
      /** The `if` and every `else if`. */
      readonly branches: readonly IfBranch[];
      readonly elseBody: readonly Stmt[];
    }
  | {
      readonly kind: "for";
      readonly line: number;
      readonly init: SimpleStmt | null;
      readonly cond: Expr | null;
      readonly inc: Expr | null;
      readonly body: readonly Stmt[];
    }
  | {
      readonly kind: "while";
      readonly line: number;
      readonly cond: Expr;
      readonly body: readonly Stmt[];
    }
  | { readonly kind: "break" | "continue"; readonly line: number }
  | { readonly kind: "return"; readonly line: number; readonly value: Expr | null }
  | { readonly kind: "cin"; readonly line: number; readonly targets: readonly CinTarget[] }
  | { readonly kind: "cout"; readonly line: number; readonly items: readonly CoutItem[] };

/** Variables visible while a frame is on one of the lines `from`..`to`. */
export type Scope = { readonly from: number; to: number; readonly vars: VarDecl[] };

export type FunctionDef = {
  readonly name: string;
  readonly returnType: CType | "void";
  readonly params: readonly VarDecl[];
  readonly body: Stmt[];
  /** Header line. */
  readonly line: number;
  /** Line of the closing brace. */
  endLine: number;
  /** Bytes the frame reserves on the stack. */
  frameSize: number;
  /** Outer scopes come before the scopes nested in them. */
  readonly scopes: Scope[];
};

export type ProgramAst = {
  readonly structs: ReadonlyMap<string, StructType>;
  readonly globals: readonly VarDecl[];
  readonly globalInits: readonly Initializer[];
  readonly globalsSize: number;
  readonly functions: ReadonlyMap<string, FunctionDef>;
};
