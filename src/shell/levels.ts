import { createRng, deriveSeed } from "../core/rng";
import type { LevelTipItem } from "../ui/common/LevelPicker";
import {
  generateShellItem,
  SHELL_DRILL_KINDS,
  type ShellDrillItem,
  type ShellDrillKind,
} from "./drill";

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

const LEVEL_BY_KIND = new Map<ShellDrillKind, ShellLevel>(
  SHELL_LEVELS.flatMap((level) =>
    SHELL_LEVEL_KINDS[level].map((kind) => [kind, level] as const),
  ),
);

export function kindsForShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  return SHELL_LEVEL_KINDS[level];
}

export function kindsBeforeShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  return SHELL_LEVELS.filter((lv) => lv < level).flatMap((lv) => SHELL_LEVEL_KINDS[lv]);
}

export function kindsUpToShellLevel(level: ShellLevel): readonly ShellDrillKind[] {
  return SHELL_LEVELS.filter((lv) => lv <= level).flatMap((lv) => SHELL_LEVEL_KINDS[lv]);
}

export function shellLevelOfKind(kind: ShellDrillKind): ShellLevel {
  return LEVEL_BY_KIND.get(kind)!;
}

export function isShellLevel(value: unknown): value is ShellLevel {
  return SHELL_LEVELS.includes(value as ShellLevel);
}

export function isShellSelection(value: unknown): value is ShellSelection {
  return value === "all" || isShellLevel(value);
}

export function shellSelectionLabel(selection: ShellSelection): string {
  return selection === "all"
    ? "Todos"
    : `Nível ${String(selection)} · ${SHELL_LEVEL_NAMES[selection]}`;
}

/**
 * Generates one Shell Comandos item for `selection` deterministically by `(seed, index, selection)`.
 * Level 1 draws uniformly from level 1; levels 2..5 draw ~50% from level N and ~50% from 1..N-1;
 * "all" draws uniformly across all 9 kinds (ADR-T99-1).
 */
export function generateShellItemForLevel(
  seed: number,
  index: number,
  selection: ShellSelection,
): ShellDrillItem {
  const rng = createRng(deriveSeed(deriveSeed(seed, index), 1));
  let pool: readonly ShellDrillKind[];
  if (selection === "all") {
    pool = SHELL_DRILL_KINDS;
  } else if (selection === 1) {
    pool = kindsForShellLevel(1);
  } else {
    pool = rng.next() < 0.5 ? kindsForShellLevel(selection) : kindsBeforeShellLevel(selection);
  }
  const kind = rng.pick(pool);
  return generateShellItem(seed, index, [kind]);
}
