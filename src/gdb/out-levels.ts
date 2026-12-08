import { createRng, deriveSeed } from "../core/rng";
import type { LevelTipItem } from "../ui/common/LevelPicker";
import {
  GDB_OUT_KINDS,
  GDB_OUT_LEVELS,
  generateOutputItem,
  type GdbOutKind,
  type GdbOutLevel,
  type GdbOutputItem,
} from "./out-drill";

/** The 6 cumulative levels of GDB Saída (ADR-T98-1). */
export type GdbOutDrillLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Either a level 1..6 or "all" for uniform draw across all 9 kinds × 3 internal degrees. */
export type GdbOutSelection = GdbOutDrillLevel | "all";

export const GDB_OUT_DRILL_LEVELS: readonly GdbOutDrillLevel[] = [1, 2, 3, 4, 5, 6];

export const GDB_OUT_LEVEL_NAMES: Readonly<Record<GdbOutDrillLevel, string>> = {
  1: "Formatos",
  2: "Expressões",
  3: "Arrays e strings",
  4: "Structs e ponteiros",
  5: "Memória",
  6: "Avançado",
};

export const GDB_OUT_LEVEL_KINDS: Readonly<Record<GdbOutDrillLevel, readonly GdbOutKind[]>> = {
  1: ["formato", "char"],
  2: ["expressao"],
  3: ["array", "string"],
  4: ["struct", "ponteiro"],
  5: ["sizeof", "memoria"],
  6: GDB_OUT_KINDS,
};

export const GDB_OUT_LEVEL_DETAILS: Readonly<Record<GdbOutDrillLevel, string>> = {
  1: "formatos p/x, p/u, p/t, p/o, complemento de dois e caracteres com p/c",
  2: "expressões em C, divisão inteira truncada, casts e promoções de sinal",
  3: "arrays, fatias com @, <repeats> e strings char[] com \\000",
  4: "structs, ponteiros *, ->, whatis e ponteiro nulo",
  5: "sizeof com alinhamento/padding e x/Nfu em little-endian",
  6: "graus internos 2–3 de todos os 9 tipos",
};

export const GDB_OUT_LEVEL_TIP_ITEMS: Readonly<Record<GdbOutDrillLevel, readonly LevelTipItem[]>> =
  {
    1: [
      { code: "formato", text: "p/x, p/u, p/t, p/o e complemento de dois" },
      { code: "char", text: "caracteres com p e p/c" },
    ],
    2: [{ code: "expressao", text: "divisão inteira C, resto, casts e promoções" }],
    3: [
      { code: "array", text: "fatias com @ e compactação <repeats>" },
      { code: "string", text: "char[] com \\000 e leitura de strings" },
    ],
    4: [
      { code: "struct", text: "campos nomeados e structs aninhadas" },
      { code: "ponteiro", text: "navegação com * e ->, whatis e nullptr" },
    ],
    5: [
      { code: "sizeof", text: "tamanho em bytes com alinhamento e padding" },
      { code: "memoria", text: "x/Nxb, x/Ndw e x/s em little-endian" },
    ],
    6: [{ code: "graus 2–3", text: "todos os 9 tipos com maior profundidade" }],
  };

export function kindsForGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[] {
  return GDB_OUT_LEVEL_KINDS[level];
}

export function kindsBeforeGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[] {
  if (level === 1) return [];
  const out: GdbOutKind[] = [];
  for (let lv = 1; lv < level; lv += 1) {
    out.push(...GDB_OUT_LEVEL_KINDS[lv as GdbOutDrillLevel]);
  }
  return out;
}

export function kindsUpToGdbOutLevel(level: GdbOutDrillLevel): readonly GdbOutKind[] {
  if (level === 6) return GDB_OUT_KINDS;
  const out: GdbOutKind[] = [];
  for (let lv = 1; lv <= level; lv += 1) {
    out.push(...GDB_OUT_LEVEL_KINDS[lv as GdbOutDrillLevel]);
  }
  return out;
}

export function gdbOutLevelOfKind(kind: GdbOutKind): GdbOutDrillLevel {
  for (const lv of [1, 2, 3, 4, 5] as const) {
    if (GDB_OUT_LEVEL_KINDS[lv].includes(kind)) return lv;
  }
  throw new Error(`Unknown GDB output kind: ${String(kind)}`);
}

export function isGdbOutDrillLevel(value: unknown): value is GdbOutDrillLevel {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 6;
}

export function isGdbOutSelection(value: unknown): value is GdbOutSelection {
  return value === "all" || isGdbOutDrillLevel(value);
}

export function gdbOutSelectionLabel(selection: GdbOutSelection): string {
  if (selection === "all") return "Todos";
  return `Nível ${selection} · ${GDB_OUT_LEVEL_NAMES[selection]}`;
}

export function generateOutputItemForLevel(
  seed: number,
  index: number,
  selection: GdbOutSelection,
): GdbOutputItem {
  const rng = createRng(deriveSeed(deriveSeed(seed, index), 1));
  let kind: GdbOutKind;
  let degree: GdbOutLevel;

  if (selection === "all") {
    kind = rng.pick(GDB_OUT_KINDS);
    degree = rng.pick(GDB_OUT_LEVELS);
  } else if (selection === 1) {
    kind = rng.pick(kindsForGdbOutLevel(1));
    degree = 1;
  } else if (selection === 6) {
    kind = rng.pick(GDB_OUT_KINDS);
    degree = rng.pick([2, 3] as const);
  } else if (rng.next() < 0.5) {
    kind = rng.pick(kindsForGdbOutLevel(selection));
    degree = 1;
  } else {
    kind = rng.pick(kindsBeforeGdbOutLevel(selection));
    degree = rng.pick([1, 2] as const);
  }

  return generateOutputItem(seed, index, degree, [kind]);
}
