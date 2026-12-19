import type { LibraryDraft } from "../../model";
import code from "./binary-search.cpp?raw";
import example from "./binary-search.example.cpp?raw";

export const binarySearch: LibraryDraft = {
  id: "binary-search",
  group: "techniques",
  title: "Busca binária na resposta",
  archetype: "algorithm",
  origin: "dsa/binary-search.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: 'A pergunta "x basta?" é monótona: falsa até um ponto e verdadeira depois (ou o contrário).',
  whenNot:
    "Se o predicado não é monótono, a busca erra em silêncio; para funções unimodais use busca ternária, e num vetor ordenado `lower_bound` já resolve.",
  io: "Entrada: o intervalo `[lo, hi)` e o predicado.\nSaída: o primeiro (`firstTrue`) ou o último (`lastTrue`) valor em que ele vale.\nBordas: sem valor verdadeiro, `firstTrue` devolve `hi` e `lastTrue` devolve `lo - 1`.\nEfeitos: chama o predicado O(log) vezes.",
  complexity: { time: "O(log(hi - lo)) chamadas do predicado", memory: "O(1)" },
  example: { title: "Posição num vetor e capacidade mínima", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Primeiro i com a[i] >= 7 em 1 3 5 7 9 11",
      columns: ["lo", "hi", "mid", "a[mid] >= 7"],
      rows: [
        { cells: ["0", "6", "3", "sim: hi = 3"] },
        { cells: ["0", "3", "1", "não: lo = 2"] },
        { cells: ["2", "3", "2", "não: lo = 3"] },
        { cells: ["3", "3", "-", "resposta: 3"] },
      ],
    },
  ],
  pitfalls: [
    "resposta um a menos que o esperado → `hi` é exclusivo → passe o maior candidato mais um quando ele pode falhar",
    "erro de tipos ao compilar → `lo` e `hi` de tipos diferentes → use `0LL` junto de `long long`",
  ],
  stress: "techniques/binary-search.cpp",
};
