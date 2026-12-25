import type { LibraryDraft } from "../../model";
import code from "./push-relabel.cpp?raw";
import example from "./push-relabel.example.cpp?raw";

export const pushRelabel: LibraryDraft = {
  id: "push-relabel",
  group: "graphs",
  title: "Push-relabel (fluxo máximo)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Fluxo máximo em rede densa ou montada para atrasar quem procura caminhos: há casos que derrubam o Dinic e o push-relabel resolve.",
  whenNot:
    "No dia a dia, use `dinic`: é mais curto, aceita limite de fluxo e basta em quase todo problema.",
  io: "Entrada: `n`, arestas `addEdge(u, v, cap)`, a fonte `s` e o sorvedouro `t`.\nSaída: `flow(s, t)` devolve o fluxo acrescentado; `flowOn(id)` e `minCut()`.\nBordas: requer `s != t`, capacidades não negativas e a soma das que saem de `s` cabendo em `T`.\nEfeitos: empurra um pré-fluxo; o excesso preso, sem caminho até `t`, volta à origem antes do retorno, então o resultado é um fluxo válido.",
  complexity: { time: "O(V² √E)", memory: "O(V + E)" },
  example: { title: "Fluxo, fluxo por aresta e corte", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Fluxo/capacidade depois de flow(0, 3)",
      caption:
        "A fonte empurra tudo o que pode; o que não chega a 3 sobe de altura e volta. O valor é 5.",
      diagram: {
        type: "graph",
        nodes: [
          { id: "0", label: "0", x: 0, y: 1, note: "fonte", tone: "correct" },
          { id: "1", label: "1", x: 2, y: 0 },
          { id: "2", label: "2", x: 2, y: 2 },
          { id: "3", label: "3", x: 4, y: 1, note: "sorvedouro" },
        ],
        edges: [
          { from: "0", to: "1", label: "3/3", directed: true, tone: "warning" },
          { from: "0", to: "2", label: "2/2", directed: true, tone: "warning" },
          { from: "1", to: "2", label: "1/5", directed: true },
          { from: "1", to: "3", label: "2/2", directed: true },
          { from: "2", to: "3", label: "3/3", directed: true },
        ],
      },
    },
  ],
  pitfalls: [
    "tempo estoura em rede grande → sem a heurística do vão, vértices isolados de `t` sobem um nível por vez → mantenha a contagem por altura",
    "fluxo por aresta inválido → parou com excesso preso nos vértices → rotule até `2n` para devolvê-lo à fonte",
    "estouro → o excesso soma as capacidades que saem de `s` → use `long long`",
  ],
  stress: "graphs/push-relabel.cpp",
};
