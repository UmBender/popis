import type { EditKind } from "./drills/edit";

/** The 7 cumulative levels of the Vim edit drill (ADR-T92-1). */
export type EditLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Either a level 1..7 or "all" for uniform draw across all 36 kinds. */
export type EditSelection = EditLevel | "all";

export const EDIT_LEVELS: readonly EditLevel[] = [1, 2, 3, 4, 5, 6, 7];

export const EDIT_LEVEL_NAMES: Readonly<Record<EditLevel, string>> = {
  1: "Operadores",
  2: "Objetos",
  3: "Inserção",
  4: "Visual",
  5: "Linhas",
  6: "Registradores",
  7: "Macros",
};

export const EDIT_LEVEL_KINDS: Readonly<Record<EditLevel, readonly EditKind[]>> = {
  1: [
    "delete-word",
    "change-word",
    "delete-to-char",
    "delete-line",
    "duplicate-line",
    "swap-lines",
    "replace-digit",
    "change-operator",
  ],
  2: ["change-parens", "change-brackets", "change-braces", "change-quotes", "change-type"],
  3: ["append-semicolon", "comment-line", "open-line", "delete-to-end", "fix-index"],
  4: ["comment-block", "uncomment-block", "indent-lines", "append-semicolons"],
  5: [
    "indent-block",
    "dedent-block",
    "join-lines",
    "rename-variable",
    "rename-in-function",
    "replace-endl",
  ],
  6: ["copy-block", "delete-debug-line", "paste-saved-text"],
  7: [
    "number-lines",
    "declarations-to-cin",
    "array-initializer",
    "swap-columns",
    "increment-indexes",
  ],
};

export const EDIT_LEVEL_DETAILS: Readonly<Record<EditLevel, string>> = {
  1: "apagar e trocar palavra, apagar até um caractere, apagar, duplicar e trocar linhas, trocar dígito e operador",
  2: "conteúdo de ( ), [ ], { } e aspas, trocar int por long long",
  3: "; no fim, comentar linha, abrir linha, apagar até o fim, corrigir índice",
  4: "comentar e descomentar bloco, indentar linhas, ; em várias linhas",
  5: "indentar e desindentar { }, juntar linhas, renomear, trocar endl",
  6: "copiar bloco, apagar sem perder a cópia, colar trecho guardado",
  7: "gerar 1…n, leituras com cin, inicializador, trocar colunas, incrementar índices",
};

const LEVEL_BY_KIND = new Map<EditKind, EditLevel>(
  EDIT_LEVELS.flatMap((level) => EDIT_LEVEL_KINDS[level].map((kind) => [kind, level] as const)),
);

export function kindsForEditLevel(level: EditLevel): readonly EditKind[] {
  return EDIT_LEVEL_KINDS[level];
}

export function kindsBeforeEditLevel(level: EditLevel): readonly EditKind[] {
  return EDIT_LEVELS.filter((l) => l < level).flatMap((l) => EDIT_LEVEL_KINDS[l]);
}

export function kindsUpToEditLevel(level: EditLevel): readonly EditKind[] {
  return EDIT_LEVELS.filter((l) => l <= level).flatMap((l) => EDIT_LEVEL_KINDS[l]);
}

export function editLevelOfKind(kind: EditKind): EditLevel {
  const level = LEVEL_BY_KIND.get(kind);
  if (level === undefined) throw new Error(`Unknown edit kind: ${kind}`);
  return level;
}

export function isEditLevel(value: unknown): value is EditLevel {
  return EDIT_LEVELS.includes(value as EditLevel);
}

export function isEditSelection(value: unknown): value is EditSelection {
  return value === "all" || isEditLevel(value);
}

export function editSelectionLabel(selection: EditSelection): string {
  return selection === "all"
    ? "Todos"
    : `Nível ${String(selection)} · ${EDIT_LEVEL_NAMES[selection]}`;
}
