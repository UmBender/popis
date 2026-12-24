import type { LibraryDraft } from "../../model";
import code from "./solve-linear-binary.cpp?raw";
import example from "./solve-linear-binary.example.cpp?raw";

export const solveLinearBinary: LibraryDraft = {
  id: "solve-linear-binary",
  group: "math",
  title: "Sistema linear binário",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Equações em que a soma é XOR: luzes e interruptores, paridades e escolha de um subconjunto com XOR dado, com centenas ou milhares de variáveis.",
  whenNot:
    "Para outros corpos (`double`, módulo primo maior que 2), use `gaussian-elimination`. Só o máximo ou a contagem de XORs de números de 64 bits: `xor-basis`.",
  io: "Entrada: uma linha `bitset<M>` por equação, o lado direito `b` em 0/1 e o número `m <= M` de variáveis.\nSaída: `rank`, `ok`, uma solução `x` e a base `basis` do núcleo; o número de soluções é 2^(m − posto).\nBordas: sem equações, todas as variáveis são livres; sem solução, `x` é zero.\nEfeitos: as linhas são copiadas.",
  complexity: { time: "O(n m² / 64)", memory: "O(n m / 64)" },
  example: { title: "Luzes e interruptores", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Três lâmpadas, alvo 1 0 1",
      caption: "Somar linhas é XOR. No fim cada pivô lê o seu valor direto do lado direito.",
      columns: ["passo", "linhas (x0 x1 x2 | b)"],
      rows: [
        { cells: ["início", "110|1, 111|0, 011|1"] },
        { cells: ["pivô x0", "110|1, 001|1, 011|1"] },
        { cells: ["pivô x1", "101|0, 011|1, 001|1"] },
        { cells: ["pivô x2", "100|1, 010|0, 001|1"] },
      ],
    },
  ],
  pitfalls: [
    "solução errada → `bitset` escrito com o bit 0 à direita → o bit `j` é a variável `x_j`",
    "variáveis ignoradas → `m` menor que o número usado → passe `m` com todas as colunas e `M >= m`",
    "estouro na contagem → 2^(m − posto) passa de 64 bits → reduza pelo módulo pedido",
  ],
  verify: "https://judge.yosupo.jp/problem/matrix_rank_mod_2",
  stress: "math/solve-linear-binary.cpp",
};
