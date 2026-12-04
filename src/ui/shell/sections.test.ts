import { describe, expect, it } from "vitest";
import { MODE_IDS } from "../../modes";
import {
  folderOf,
  GROUPS,
  groupOf,
  ITEMS,
  itemById,
  itemByShortcut,
  SECTIONS,
  type ItemId,
} from "./sections";

// T18 AC-2: one table holds the tree: folders, items, order and shortcuts.
// T79 AC-1: the folders sit in six groups; the shortcuts 1-9 do not change.

/** The shortcuts of before T79, digit by digit. */
const SHORTCUTS: readonly ItemId[] = [
  "arithmetic",
  "algebra",
  "factoring",
  "sums",
  "division",
  "estimation",
  "primes",
  "review",
  "data",
];

function expectShortcuts(): void {
  expect(ITEMS.filter((i) => i.shortcut !== null).map((i) => [i.shortcut, i.id])).toEqual(
    expect.arrayContaining(SHORTCUTS.map((id, n) => [n + 1, id])),
  );
  expect(ITEMS.filter((i) => i.shortcut !== null)).toHaveLength(9);
  SHORTCUTS.forEach((id, n) => {
    expect(itemByShortcut(n + 1)?.id).toBe(id);
  });
}

/** Every screen that is not a mode of MODES. */
const SCREENS: readonly ItemId[] = [
  "daily",
  "data",
  "progress",
  "typing",
  "text",
  "typing-weak",
  "vim-learn",
  "vim-motion",
  "vim-edit",
  "gdb-learn",
  "gdb-commands",
  "gdb-output",
  "shell-learn",
  "shell-commands",
  "regex-learn",
  "regex-practice",
  "compile-read",
  "wa-hunt",
  "stl",
  "icpc",
  "guide",
  "ref-cpp",
  "ref-py",
  "ref-kactl",
  "contests",
];

describe("sections", () => {
  it("sections list the folders and items in the default order", () => {
    expect(SECTIONS.map((f) => [f.label, f.items.map((i) => i.label)])).toEqual([
      ["Hoje", ["Treino do dia", "Revisar", "Dados", "Evolução"]],
      [
        "Cálculo",
        [
          "Aritmética",
          "Álgebra",
          "Fatoração",
          "Somatórios",
          "Divisão inteira",
          "Estimativa",
          "Primos",
        ],
      ],
      ["Digitação", ["Código", "Texto", "Pontos fracos"]],
      ["Vim", ["Aprender", "Movimento", "Edição"]],
      ["GDB", ["Aprender", "Comandos", "Saída"]],
      ["Shell", ["Aprender", "Comandos"]],
      ["Regex", ["Aprender", "Prática"]],
      ["Maratona", ["Ler o erro", "Caça ao WA", "STL", "Placar", "Guia"]],
      ["Referência", ["C++", "Python", "KACTL"]],
      ["Agenda", ["Contests"]],
    ]);
  });

  it("Referência folder follows Maratona with C++, Python and KACTL on touch screens", () => {
    const maratonaIdx = SECTIONS.findIndex((f) => f.id === "maratona");
    const refIdx = SECTIONS.findIndex((f) => f.id === "referencia");
    expect(refIdx).toBe(maratonaIdx + 1);
    const ref = SECTIONS[refIdx];
    expect(ref?.id).toBe("referencia");
    expect(ref?.label).toBe("Referência");
    expect(ref?.items.map((i) => [i.id, i.label, i.touch, i.shortcut])).toEqual([
      ["ref-cpp", "C++", true, null],
      ["ref-py", "Python", true, null],
      ["ref-kactl", "KACTL", true, null],
    ]);
    expectShortcuts();
  });

  it("Agenda folder closes the tree with Contests on touch screens and keeps shortcuts 1-9", () => {
    const last = SECTIONS[SECTIONS.length - 1];
    expect(last?.id).toBe("agenda");
    expect(last?.label).toBe("Agenda");
    expect(last?.items.map((i) => [i.id, i.label, i.touch, i.shortcut])).toEqual([
      ["contests", "Contests", true, null],
    ]);
    expectShortcuts();
  });

  it("Maratona folder places Caça ao WA right after Ler o erro, then STL, Placar and Guia, and keeps shortcuts 1-9", () => {
    const regexIdx = SECTIONS.findIndex((f) => f.id === "regex");
    const maratonaIdx = SECTIONS.findIndex((f) => f.id === "maratona");
    expect(maratonaIdx).toBe(regexIdx + 1);
    const maratona = SECTIONS[maratonaIdx];
    expect(maratona?.label).toBe("Maratona");
    expect(maratona?.items.map((i) => [i.id, i.label, i.touch, i.shortcut])).toEqual([
      ["compile-read", "Ler o erro", true, null],
      ["wa-hunt", "Caça ao WA", true, null],
      ["stl", "STL", true, null],
      ["icpc", "Placar", true, null],
      ["guide", "Guia", true, null],
    ]);
    expectShortcuts();
  });

  it("GDB folder follows Vim and keeps shortcuts 1-9", () => {
    const vimIdx = SECTIONS.findIndex((f) => f.id === "vim");
    const gdbIdx = SECTIONS.findIndex((f) => f.id === "gdb");
    expect(gdbIdx).toBe(vimIdx + 1);
    const gdb = SECTIONS[gdbIdx];
    expect(gdb?.label).toBe("GDB");
    expect(gdb?.items.map((i) => [i.id, i.label, i.touch, i.shortcut])).toEqual([
      ["gdb-learn", "Aprender", true, null],
      ["gdb-commands", "Comandos", true, null],
      ["gdb-output", "Saída", true, null],
    ]);
    expectShortcuts();
  });

  it("Shell folder follows GDB, stays visible on touch and keeps shortcuts 1-9", () => {
    const gdbIdx = SECTIONS.findIndex((f) => f.id === "gdb");
    const shellIdx = SECTIONS.findIndex((f) => f.id === "shell");
    expect(shellIdx).toBe(gdbIdx + 1);
    const shell = SECTIONS[shellIdx];
    expect(shell?.label).toBe("Shell");
    expect(shell?.items.map((i) => [i.id, i.label, i.ariaLabel, i.touch, i.shortcut])).toEqual([
      ["shell-learn", "Aprender", "Aprender (Shell)", true, null],
      ["shell-commands", "Comandos", "Comandos (Shell)", true, null],
    ]);
    expectShortcuts();
  });

  it("Regex folder follows Shell, stays visible on touch screens and keeps shortcuts 1-9", () => {
    const shellIdx = SECTIONS.findIndex((f) => f.id === "shell");
    const regexIdx = SECTIONS.findIndex((f) => f.id === "regex");
    expect(regexIdx).toBe(shellIdx + 1);
    const regex = SECTIONS[regexIdx];
    expect(regex?.label).toBe("Regex");
    expect(regex?.items.map((i) => [i.id, i.label, i.ariaLabel, i.touch, i.shortcut])).toEqual([
      ["regex-learn", "Aprender", "Aprender (Regex)", true, null],
      ["regex-practice", "Prática", undefined, true, null],
    ]);
    expectShortcuts();
  });

  it("sections hold every mode and every screen exactly once", () => {
    const ids = ITEMS.map((i) => i.id);
    for (const id of [...MODE_IDS, ...SCREENS]) {
      expect(
        ids.filter((x) => x === id),
        id,
      ).toHaveLength(1);
    }
    expect(ids).toHaveLength(MODE_IDS.length + SCREENS.length);
  });

  it("sections place Treino do dia at the top and keep shortcuts 1 to 9 for the modes and tools", () => {
    expect(ITEMS[0]?.id).toBe("daily");
    expect(ITEMS[0]?.shortcut).toBeNull();
    expectShortcuts();
    expect(itemByShortcut(3)?.id).toBe("factoring");
    expect(itemByShortcut(8)?.id).toBe("review");
    expect(itemByShortcut(10)).toBeUndefined();
  });

  it("sections keep Aprender visible on touch screens and hide typing, weak points, motion and edit", () => {
    const hidden = ITEMS.filter((i) => !i.touch).map((i) => i.id);
    expect(hidden).toEqual(["typing", "typing-weak", "vim-motion", "vim-edit"]);
  });

  it("folderOf finds the folder of an item", () => {
    expect(folderOf("primes").label).toBe("Cálculo");
    expect(folderOf("data").label).toBe("Hoje");
    expect(folderOf("vim-edit").label).toBe("Vim");
  });

  it("itemById and folderOf throw on an unknown item", () => {
    expect(() => itemById("missing" as ItemId)).toThrow();
    expect(() => folderOf("missing" as ItemId)).toThrow();
  });
});

describe("groups", () => {
  it("groups list the six groups in order with their labels and descriptions", () => {
    expect(GROUPS.map((g) => [g.id, g.label, g.description])).toEqual([
      ["hoje", "Hoje", "Treino do dia, revisão e evolução"],
      ["calculo", "Cálculo", "Contas, álgebra e números"],
      ["codigo", "Código", "Digitação, Vim, GDB, Shell e Regex"],
      ["maratona", "Maratona", "Erros, WA, STL e placar"],
      ["referencia", "Referência", "C++, Python e KACTL"],
      ["agenda", "Agenda", "Próximos contests"],
    ]);
  });

  it("groups hold the folders, and SECTIONS is the folders of the groups in order", () => {
    expect(GROUPS.map((g) => [g.id, g.folders.map((f) => f.id)])).toEqual([
      ["hoje", ["hoje"]],
      ["calculo", ["calculo"]],
      ["codigo", ["digitacao", "vim", "gdb", "shell", "regex"]],
      ["maratona", ["maratona"]],
      ["referencia", ["referencia"]],
      ["agenda", ["agenda"]],
    ]);
    expect(SECTIONS).toEqual(GROUPS.flatMap((g) => g.folders));
    expect(new Set(SECTIONS.map((f) => f.id)).size).toBe(SECTIONS.length);
    expect(ITEMS).toEqual(SECTIONS.flatMap((f) => f.items));
  });

  it("Hoje group holds Treino do dia, Revisar, Dados and Evolução", () => {
    expect(GROUPS[0]?.folders[0]?.items.map((i) => i.id)).toEqual([
      "daily",
      "review",
      "data",
      "progress",
    ]);
  });

  it("Código group keeps the items, labels, aria labels and touch flags of its folders", () => {
    const codigo = GROUPS.find((g) => g.id === "codigo");
    expect(
      codigo?.folders.map((f) => [
        f.label,
        f.items.map((i) => [i.id, i.label, i.ariaLabel, i.touch]),
      ]),
    ).toEqual([
      [
        "Digitação",
        [
          ["typing", "Código", undefined, false],
          ["text", "Texto", undefined, true],
          ["typing-weak", "Pontos fracos", undefined, false],
        ],
      ],
      [
        "Vim",
        [
          ["vim-learn", "Aprender", undefined, true],
          ["vim-motion", "Movimento", undefined, false],
          ["vim-edit", "Edição", undefined, false],
        ],
      ],
      [
        "GDB",
        [
          ["gdb-learn", "Aprender", "Aprender (GDB)", true],
          ["gdb-commands", "Comandos", undefined, true],
          ["gdb-output", "Saída", undefined, true],
        ],
      ],
      [
        "Shell",
        [
          ["shell-learn", "Aprender", "Aprender (Shell)", true],
          ["shell-commands", "Comandos", "Comandos (Shell)", true],
        ],
      ],
      [
        "Regex",
        [
          ["regex-learn", "Aprender", "Aprender (Regex)", true],
          ["regex-practice", "Prática", undefined, true],
        ],
      ],
    ]);
  });

  it("groupOf finds the group of an item and throws on an unknown item", () => {
    expect(groupOf("daily").id).toBe("hoje");
    expect(groupOf("review").id).toBe("hoje");
    expect(groupOf("primes").id).toBe("calculo");
    expect(groupOf("vim-edit").id).toBe("codigo");
    expect(groupOf("regex-practice").id).toBe("codigo");
    expect(groupOf("guide").id).toBe("maratona");
    expect(groupOf("ref-kactl").id).toBe("referencia");
    expect(groupOf("contests").id).toBe("agenda");
    expect(() => groupOf("missing" as ItemId)).toThrow();
  });
});
