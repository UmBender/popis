import { createRng, deriveSeed } from "../core/rng";
import type { LevelTipItem } from "../ui/common/LevelPicker";
import {
  GDB_CMD_KINDS,
  generateCommandItem,
  type GdbCmdKind,
  type GdbCommandItem,
} from "./cmd-drill";

/** The 7 cumulative levels of GDB Comandos (ADR-T95-1). */
export type GdbCmdLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

/** Either a level 1..7 or "all" for uniform draw across all 14 kinds. */
export type GdbCmdSelection = GdbCmdLevel | "all";

export const GDB_CMD_LEVELS: readonly GdbCmdLevel[] = [1, 2, 3, 4, 5, 6, 7];

export const GDB_CMD_LEVEL_NAMES: Readonly<Record<GdbCmdLevel, string>> = {
  1: "Paradas",
  2: "Andar",
  3: "Olhar",
  4: "Pilha",
  5: "Condições",
  6: "Vigias",
  7: "Estado e crash",
};

export const GDB_CMD_LEVEL_KINDS: Readonly<Record<GdbCmdLevel, readonly GdbCmdKind[]>> = {
  1: ["iniciar", "break-linha", "break-funcao", "tbreak", "gerir"],
  2: ["andar"],
  3: ["olhar"],
  4: ["pilha"],
  5: ["break-cond", "condition", "ignore"],
  6: ["vigia"],
  7: ["mudar", "crash"],
};

export const GDB_CMD_LEVEL_DETAILS: Readonly<Record<GdbCmdLevel, string>> = {
  1: "iniciar/encerrar, break em linha ou função, tbreak e gerir paradas",
  2: "avançar, entrar, continuar, sair de função e saltar com until/advance",
  3: "inspecionar expressões, display, variáveis locais/args e código com list",
  4: "ler e navegar pela pilha com backtrace, frame, up e down",
  5: "paradas condicionais com break ... if, condition e ignore",
  6: "vigiar escritas, leituras e endereços com watch, rwatch e awatch",
  7: "alterar variáveis com set var/call e investigar crashes com bt e catch throw",
};

export const GDB_CMD_LEVEL_TIP_ITEMS: Readonly<Record<GdbCmdLevel, readonly LevelTipItem[]>> = {
  1: [
    { code: "run / start / kill", text: "iniciar e encerrar o processo" },
    { code: "break / tbreak", text: "paradas em linha, função e temporárias" },
    { code: "info b / del / dis / en", text: "listar e gerir pontos de parada" },
  ],
  2: [
    {
      code: "next / step / finish",
      text: "andar pelo código, continuar e saltar com until/advance",
    },
  ],
  3: [
    {
      code: "print / display / info / list",
      text: "inspecionar valores, variáveis locais e código",
    },
  ],
  4: [{ code: "bt / frame / up / down", text: "ler e navegar pela pilha de chamadas" }],
  5: [
    { code: "break ... if / condition", text: "paradas condicionais" },
    { code: "ignore", text: "pular passagens de um breakpoint" },
  ],
  6: [{ code: "watch / rwatch / awatch", text: "vigiar escritas, leituras e endereços" }],
  7: [
    { code: "set var / call", text: "alterar variáveis e chamar funções na parada" },
    { code: "bt / catch throw", text: "investigar sinais de crash e exceções" },
  ],
};

const LEVEL_BY_KIND = new Map<GdbCmdKind, GdbCmdLevel>(
  GDB_CMD_LEVELS.flatMap((level) =>
    GDB_CMD_LEVEL_KINDS[level].map((kind) => [kind, level] as const),
  ),
);

export function kindsForGdbCmdLevel(level: GdbCmdLevel): readonly GdbCmdKind[] {
  return GDB_CMD_LEVEL_KINDS[level];
}

export function kindsBeforeGdbCmdLevel(level: GdbCmdLevel): readonly GdbCmdKind[] {
  return GDB_CMD_LEVELS.filter((lv) => lv < level).flatMap((lv) => GDB_CMD_LEVEL_KINDS[lv]);
}

export function kindsUpToGdbCmdLevel(level: GdbCmdLevel): readonly GdbCmdKind[] {
  return GDB_CMD_LEVELS.filter((lv) => lv <= level).flatMap((lv) => GDB_CMD_LEVEL_KINDS[lv]);
}

export function gdbCmdLevelOfKind(kind: GdbCmdKind): GdbCmdLevel {
  const level = LEVEL_BY_KIND.get(kind);
  if (level === undefined) throw new Error(`Unknown gdb command kind: ${kind}`);
  return level;
}

export function isGdbCmdLevel(value: unknown): value is GdbCmdLevel {
  return GDB_CMD_LEVELS.includes(value as GdbCmdLevel);
}

export function isGdbCmdSelection(value: unknown): value is GdbCmdSelection {
  return value === "all" || isGdbCmdLevel(value);
}

export function gdbCmdSelectionLabel(selection: GdbCmdSelection): string {
  return selection === "all"
    ? "Todos"
    : `Nível ${String(selection)} · ${GDB_CMD_LEVEL_NAMES[selection]}`;
}

/**
 * Generates one GDB Comandos item for `selection` deterministically by `(seed, index, selection)`.
 * Level 1 draws uniformly from level 1; levels 2..7 draw ~50% from level N and ~50% from 1..N-1;
 * "all" draws uniformly across all 14 kinds (ADR-T95-1).
 */
export function generateCommandItemForLevel(
  seed: number,
  index: number,
  selection: GdbCmdSelection,
): GdbCommandItem {
  const rng = createRng(deriveSeed(deriveSeed(seed, index), 1));
  let pool: readonly GdbCmdKind[];
  if (selection === "all") {
    pool = GDB_CMD_KINDS;
  } else if (selection === 1) {
    pool = kindsForGdbCmdLevel(1);
  } else {
    pool = rng.next() < 0.5 ? kindsForGdbCmdLevel(selection) : kindsBeforeGdbCmdLevel(selection);
  }
  const kind = rng.pick(pool);
  return generateCommandItem(seed, index, [kind]);
}
