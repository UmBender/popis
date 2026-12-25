import type { LibraryDraft } from "../../model";
import code from "./hash-map.cpp?raw";
import example from "./hash-map.example.cpp?raw";

export const hashMap: LibraryDraft = {
  id: "hash-map",
  group: "structures",
  title: "Tabela hash rápida",
  archetype: "structure",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Muitas inserções e buscas por chave inteira ou par, sem precisar de ordem, onde o `unordered_map` fica lento ou pode ser derrubado por um ataque de chaves escolhidas.",
  whenNot:
    "Para poucas chaves pequenas (até alguns milhões de valores possíveis), use um vetor indexado pela chave. Se precisa de ordem ou de sucessor, use `map`.",
  io: "Entrada: chaves inteiras ou `pair` de inteiros.\nSaída: a interface de um mapa: `[]`, `find`, `erase`, `size` e percurso.\nBordas: `[]` cria a chave ausente; `find` devolve `end()`.\nEfeitos: a semente vem do relógio, então a ordem de percurso muda a cada execução.",
  complexity: { time: "O(1) esperado por operação", memory: "O(n)" },
  example: { title: "Frequências e chaves em par", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "Colisão: a chave vai para outra casa",
      caption:
        "O hash com semente decide a primeira casa de 2^40; como o 7 já a ocupa, a tabela testa outra. Sem a semente, quem conhece o hash do `unordered_map` faz todas as chaves colidirem (ataque).",
      diagram: {
        type: "memory",
        cells: [{ value: "7" }, { value: "2^40" }, { value: "-" }],
        ranges: [
          { from: 0, to: 1, label: "h(2^40)", position: "top", halfOpen: true },
          { from: 1, to: 2, label: "fica", position: "bottom", halfOpen: true },
        ],
      },
    },
  ],
  pitfalls: [
    "tempo estourado só com alguns testes → ataque ao hash fixo do `unordered_map`, com chaves que colidem → use o hash com semente aleatória",
    "valor lido errado depois de inserir → o rehash move os elementos e invalida referências e iteradores → guarde a chave e busque de novo",
    "resposta que muda entre execuções → a ordem de percurso depende da semente → ordene as chaves antes de imprimir",
    "chaves a mais na tabela → `[]` cria a chave ausente → consulte com `find`",
  ],
  stress: "structures/hash-map.cpp",
};
