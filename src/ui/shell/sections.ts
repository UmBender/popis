import { isMode, type Mode } from "../../modes";

/** One entry of the tree: a mode of MODES or another screen (ADR-T18-1, ADR-T24-1). */
export type ItemId =
  | Mode
  | "daily"
  | "data"
  | "progress"
  | "typing"
  | "text"
  | "typing-weak"
  | "vim-learn"
  | "vim-motion"
  | "vim-edit"
  | "gdb-learn"
  | "gdb-commands"
  | "gdb-output"
  | "shell-learn"
  | "shell-commands"
  | "regex-learn"
  | "regex-practice"
  | "compile-read"
  | "wa-hunt"
  | "stl"
  | "icpc"
  | "guide"
  | "ref-cpp"
  | "ref-py"
  | "ref-kactl"
  | "contests";

export type TreeItem = {
  readonly id: ItemId;
  /** Accessible name and visible label. */
  readonly label: string;
  /** Disambiguated accessible name when another folder has the same visible label. */
  readonly ariaLabel?: string;
  /** The digit that jumps to it, for the first nine items. */
  readonly shortcut: number | null;
  /** Shown on touch screens (code typing and Vim need a keyboard). */
  readonly touch: boolean;
};

export type Folder = {
  readonly id: string;
  readonly label: string;
  readonly items: readonly TreeItem[];
};

/** A top-level group of the menu: it opens and closes as a whole (T79). */
export type GroupId = "hoje" | "calculo" | "codigo" | "maratona" | "referencia" | "agenda";

export type Group = {
  readonly id: GroupId;
  readonly label: string;
  /** Shown under the closed group when there is no other note. */
  readonly description: string;
  readonly folders: readonly Folder[];
};

type Row = readonly [id: ItemId, label: string, touch?: false, ariaLabel?: string];

type FolderRow = readonly [id: string, label: string, rows: readonly Row[]];

const GROUP_TABLE: readonly (readonly [
  id: GroupId,
  label: string,
  description: string,
  folders: readonly FolderRow[],
])[] = [
  [
    "hoje",
    "Hoje",
    "Treino do dia, revisão e evolução",
    [
      [
        "hoje",
        "Hoje",
        [
          ["daily", "Treino do dia"],
          ["review", "Revisar"],
          ["data", "Dados"],
          ["progress", "Evolução"],
        ],
      ],
    ],
  ],
  [
    "calculo",
    "Cálculo",
    "Contas, álgebra e números",
    [
      [
        "calculo",
        "Cálculo",
        [
          ["arithmetic", "Aritmética"],
          ["algebra", "Álgebra"],
          ["factoring", "Fatoração"],
          ["sums", "Somatórios"],
          ["division", "Divisão inteira"],
          ["estimation", "Estimativa"],
          ["primes", "Primos"],
        ],
      ],
    ],
  ],
  [
    "codigo",
    "Código",
    "Digitação, Vim, GDB, Shell e Regex",
    [
      [
        "digitacao",
        "Digitação",
        [
          ["typing", "Código", false],
          ["text", "Texto"],
          ["typing-weak", "Pontos fracos", false],
        ],
      ],
      [
        "vim",
        "Vim",
        [
          ["vim-learn", "Aprender"],
          ["vim-motion", "Movimento", false],
          ["vim-edit", "Edição", false],
        ],
      ],
      [
        "gdb",
        "GDB",
        [
          ["gdb-learn", "Aprender", undefined, "Aprender (GDB)"],
          ["gdb-commands", "Comandos"],
          ["gdb-output", "Saída"],
        ],
      ],
      [
        "shell",
        "Shell",
        [
          ["shell-learn", "Aprender", undefined, "Aprender (Shell)"],
          ["shell-commands", "Comandos", undefined, "Comandos (Shell)"],
        ],
      ],
      [
        "regex",
        "Regex",
        [
          ["regex-learn", "Aprender", undefined, "Aprender (Regex)"],
          ["regex-practice", "Prática"],
        ],
      ],
    ],
  ],
  [
    "maratona",
    "Maratona",
    "Erros, WA, STL e placar",
    [
      [
        "maratona",
        "Maratona",
        [
          ["compile-read", "Ler o erro"],
          ["wa-hunt", "Caça ao WA"],
          ["stl", "STL"],
          ["icpc", "Placar"],
          ["guide", "Guia"],
        ],
      ],
    ],
  ],
  [
    "referencia",
    "Referência",
    "C++, Python e KACTL",
    [
      [
        "referencia",
        "Referência",
        [
          ["ref-cpp", "C++"],
          ["ref-py", "Python"],
          ["ref-kactl", "KACTL"],
        ],
      ],
    ],
  ],
  ["agenda", "Agenda", "Próximos contests", [["agenda", "Agenda", [["contests", "Contests"]]]]],
];

/** The digits that jump to an item (1-9); the other items have none. */
const SHORTCUTS: Readonly<Partial<Record<ItemId, number>>> = {
  arithmetic: 1,
  algebra: 2,
  factoring: 3,
  sums: 4,
  division: 5,
  estimation: 6,
  primes: 7,
  review: 8,
  data: 9,
};

/** The six groups of the menu, in order. */
export const GROUPS: readonly Group[] = GROUP_TABLE.map(([id, label, description, folders]) => ({
  id,
  label,
  description,
  folders: folders.map(([folderId, folderLabel, rows]) => ({
    id: folderId,
    label: folderLabel,
    items: rows.map(([itemId, itemLabel, touch, ariaLabel]) => ({
      id: itemId,
      label: itemLabel,
      ...(ariaLabel !== undefined ? { ariaLabel } : {}),
      shortcut: SHORTCUTS[itemId] ?? null,
      touch: touch ?? true,
    })),
  })),
}));

/** The folders of every group, in menu order. */
export const SECTIONS: readonly Folder[] = GROUPS.flatMap((g) => g.folders);

/** Every item, in tree order. */
export const ITEMS: readonly TreeItem[] = SECTIONS.flatMap((f) => f.items);

export function isItemId(value: unknown): value is ItemId {
  return ITEMS.some((i) => i.id === value);
}

export function itemById(id: ItemId): TreeItem {
  const item = ITEMS.find((i) => i.id === id);
  if (item === undefined) throw new Error(`unknown item ${id}`);
  return item;
}

export function itemByShortcut(digit: number): TreeItem | undefined {
  return ITEMS.find((i) => i.shortcut === digit);
}

export function folderOf(id: ItemId): Folder {
  const folder = SECTIONS.find((f) => f.items.some((i) => i.id === id));
  if (folder === undefined) throw new Error(`unknown item ${id}`);
  return folder;
}

/** The group holding an item; throws on an unknown id. */
export function groupOf(id: ItemId): Group {
  const group = GROUPS.find((g) => g.folders.some((f) => f.items.some((i) => i.id === id)));
  if (group === undefined) throw new Error(`unknown item ${id}`);
  return group;
}

/** The mode of a mode item, or null for the other screens. */
export function modeOf(id: ItemId): Mode | null {
  return isMode(id) ? id : null;
}
