import type { LibraryDraft } from "../../model";
import code from "./file-hash.cpp?raw";
import example from "./file-hash.example.cpp?raw";

export const fileHash: LibraryDraft = {
  id: "file-hash",
  group: "infra",
  title: "Hash de arquivo",
  archetype: "infra",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "Para conferir que um template redigitado do papel é igual ao original: os dois hashes têm de bater.",
  whenNot:
    "Para segurança ou integridade contra alteração intencional: FNV-1a não é criptográfico. Use SHA-256.",
  io: "Entrada: o fonte inteiro.\nSaída: 8 dígitos hex minúsculos.\nBordas: fonte vazio dá `811c9dc5`; comentários e todo espaço em branco, até dentro de literais, são ignorados.\nEfeitos: nenhum.",
  complexity: { time: "O(n)", memory: "O(1)" },
  example: {
    title: "Hash de um fonte com comentário",
    code: example,
    input: "int main() {\n    return 0;  // fim\n}\n",
  },
  visuals: [
    {
      kind: "steps",
      title: "O que entra no hash",
      columns: ["trecho", "entra"],
      rows: [
        { cells: ["int x; // eixo", "intx;"] },
        { cells: ["a /* b */ c", "ac"] },
        { cells: ['"a//b"', '"a//b"'] },
        { cells: ["1'000 + 2", "1'000+2"] },
      ],
    },
  ],
  pitfalls: [
    "hashes iguais para literais diferentes → espaços dentro de strings também saem → confira literais com espaço no olho",
    'hash diferente entre máquinas com raw string → `R"(...)"` não é reconhecida → evite raw strings no template',
  ],
  stress: "infra/file-hash.cpp",
};
