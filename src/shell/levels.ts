import type { LevelTipItem } from "../ui/common/LevelPicker";
import { SHELL_DRILL_KINDS, type ShellDrillItem, type ShellDrillKind } from "./drill";

/** The 5 cumulative levels of Shell Comandos (ADR-T99-1). */
export type ShellLevel = 1 | 2 | 3 | 4 | 5;

/** Either a level 1..5 or "all" for uniform draw across all 9 kinds. */
export type ShellSelection = ShellLevel | "all";

export const SHELL_LEVELS: readonly ShellLevel[] = [1, 2, 3, 4, 5];

export const SHELL_LEVEL_NAMES: Readonly<Record<ShellLevel, string>> = {
  1: "Arquivos e compilar",
  2: "Rodar e comparar",
  3: "Stress e limites",
  4: "Texto",
  5: "Setup e scripts",
};

export const SHELL_LEVEL_KINDS: Readonly<Record<ShellLevel, readonly ShellDrillKind[]>> = {
  1: ["arquivos", "compilar"],
  2: ["rodar", "comparar"],
  3: ["stress", "limites"],
  4: ["texto"],
  5: ["setup", "scripts"],
};

export const SHELL_LEVEL_DETAILS: Readonly<Record<ShellLevel, string>> = {
  1: "navegar, manipular arquivos e compilar com g++ (-O2, gnu++20, avisos e sanitizers)",
  2: "redirecionar entrada/saída, medir tempo, timeout e comparar com diff/cmp",
  3: "laços de stress com || break e limites de pilha/memória com ulimit",
  4: "fatiar, contar, ordenar e buscar em arquivos com head, tail, wc, sort, uniq e grep",
  5: "aliases/funções no ~/.bashrc, source e scripts bash com testes, laços e exit",
};

export const SHELL_LEVEL_TIP_ITEMS: Readonly<Record<ShellLevel, readonly LevelTipItem[]>> = {
  1: [
    { code: "arquivos", text: "ls, cd, mkdir, cp, mv, cat e rm" },
    { code: "compilar", text: "g++ com -O2, -std=gnu++20, avisos e sanitizers" },
  ],
  2: [
    { code: "rodar", text: "<, >, 2>, tee, time e timeout" },
    { code: "comparar", text: "diff, -Z, -w, cmp -s e <(...)" },
  ],
  3: [
    { code: "stress", text: "laços for/while com || break" },
    { code: "limites", text: "ulimit -s, -v e -a" },
  ],
  4: [{ code: "texto", text: "head, tail, wc, sort, uniq e grep" }],
  5: [
    { code: "setup", text: "alias, função e source ~/.bashrc" },
    { code: "scripts", text: "testes [[ ]], if, for, funções e exit" },
  ],
};

export function kindsForShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  void level;
  throw new Error("todo");
}

export function kindsBeforeShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  void level;
  throw new Error("todo");
}

export function kindsUpToShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  void level;
  throw new Error("todo");
}

export function shellLevelOfKind(kind: ShellDrillKind): ShellLevel {
  void kind;
  throw new Error("todo");
}

export function isShellLevel(value: unknown): value is ShellLevel {
  void value;
  return false;
}

export function isShellSelection(value: unknown): value is ShellSelection {
  void value;
  return false;
}

export function shellSelectionLabel(selection: ShellSelection): string {
  void selection;
  throw new Error("todo");
}

export function generateShellItemForLevel(
  seed: number,
  index: number,
  selection: ShellSelection,
): ShellDrillItem {
  void seed;
  void index;
  void selection;
  void SHELL_DRILL_KINDS;
  throw new Error("todo");
}
