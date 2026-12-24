import type { LibraryDraft } from "../../model";
import code from "./line-container.cpp?raw";
import example from "./line-container.example.cpp?raw";

export const lineContainer: LibraryDraft = {
  id: "line-container",
  group: "structures",
  title: "Line container",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-23",
  code,
  when: "O máximo de `k·x + m` sobre um conjunto de retas que cresce, com inclinações e consultas em qualquer ordem. O uso típico é otimizar uma DP da forma `dp[i] = max_j (k_j x_i + m_j)` sem escolher um intervalo de `x`.",
  whenNot:
    "Para segmentos (retas que só valem num trecho), use `li-chao`. Remover retas não é suportado. Para o mínimo, negue `k` e `m` ao inserir e negue a resposta.",
  io: "Entrada: retas `(k, m)` e inteiros `x`, todos `long long`.\nSaída: `query(x)` devolve o máximo de `k·x + m`.\nBordas: consulta sem nenhuma reta é erro de uso; o valor `k·x + m` precisa caber em `long long`.\nEfeitos: `add` descarta as retas que deixaram de vencer em algum `x` inteiro.",
  complexity: { time: "O(log n) amortizado por `add` e O(log n) por `query`", memory: "O(n)" },
  example: { title: "Três retas, três consultas", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "A envoltória em ordem de inclinação",
      caption:
        "Para -x+8, 5 e x, cada reta guarda o último x em que é a escolhida: 3, 5 e infinito. query(4) procura o primeiro last ≥ 4 e avalia a reta 5.",
      diagram: {
        type: "memory",
        cells: [
          { value: "-x+8", label: "≤ 3" },
          { value: "5", label: "≤ 5", state: "active" },
          { value: "x", label: "∞" },
        ],
      },
    },
  ],
  pitfalls: [
    "mínimo saindo como máximo → a estrutura só calcula máximo → insira `(-k, -m)` e negue o resultado",
    "lixo ou crash na primeira consulta → não há reta inserida → insira o caso base antes de consultar",
    "valores com sinal trocado → `k·x + m` estoura `long long` → confira `|k|·max|x| + |m|` antes de usar",
  ],
  verify: "https://judge.yosupo.jp/problem/line_add_get_min",
  stress: "structures/line-container.cpp",
};
