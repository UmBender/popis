import type { OutputCheckKind } from "../check-output";
import type { MemoryState, StructType, VariableSpec } from "../memory";

export const GDB_OUT_KINDS = [
  "formato",
  "char",
  "expressao",
  "array",
  "string",
  "struct",
  "ponteiro",
  "sizeof",
  "memoria",
] as const;

export type GdbOutKind = (typeof GDB_OUT_KINDS)[number];
export type GdbOutLevel = 1 | 2 | 3;

export const GDB_OUT_LEVELS: readonly GdbOutLevel[] = [1, 2, 3];

export const GDB_OUT_KIND_LABELS: Readonly<Record<GdbOutKind, string>> = {
  formato: "Formatos (p/x, /d, /u, /o, /t)",
  char: "Caractere (char e p/c)",
  expressao: "Expressões (divisão C, casts)",
  array: "Arrays (fatias @ e <repeats>)",
  string: "Strings (char[] e \\000)",
  struct: "Structs (campos e aninhamento)",
  ponteiro: "Ponteiros (*, ->, nullptr, whatis)",
  sizeof: "sizeof e padding",
  memoria: "Memória (x/Nfu e endianness)",
};

export type OutputLocal = {
  readonly name: string;
  readonly value: string;
};

export type GdbOutputItem = {
  readonly seed: number;
  readonly index: number;
  readonly level: GdbOutLevel;
  readonly kind: GdbOutKind;
  readonly kc: `gdb.out.${GdbOutKind}`;
  readonly file: string;
  readonly lines: readonly string[];
  readonly stopLine: number;
  readonly locals: readonly OutputLocal[];
  readonly command: string;
  readonly commandKind: OutputCheckKind;
  readonly canonical: string;
  readonly reason: string;
  readonly state: MemoryState;
};

export type Draft = {
  readonly file?: string;
  readonly preMain?: readonly string[];
  readonly body: readonly string[];
  readonly locals: readonly OutputLocal[];
  readonly command: string;
  readonly reason: string;
  readonly vars: readonly VariableSpec[];
  readonly extraTypes?: readonly StructType[];
};

export function cppCharLit(code: number): string {
  switch (code) {
    case 0:
      return "'\\0'";
    case 9:
      return "'\\t'";
    case 10:
      return "'\\n'";
    case 34:
      return "'\"'";
    case 39:
      return "'\\''";
    case 92:
      return "'\\\\'";
    default:
      if (code >= 32 && code <= 126) return `'${String.fromCharCode(code)}'`;
      return String(code);
  }
}

export function hexLit(n: number): string {
  return `0x${(n >>> 0).toString(16)}`;
}
