import type { LibraryDraft } from "../../model";
import code from "./knuth-dp.cpp?raw";
import example from "./knuth-dp.example.cpp?raw";

export const knuthDp: LibraryDraft = {
  id: "knuth-dp",
  group: "techniques",
  title: "DP de Knuth",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "DP de intervalos que junta vizinhos (juntar pilhas, árvore de busca ótima) e é lenta demais em O(n³). Vale quando o custo cumpre a desigualdade quadrangular, para `a <= b < c <= d`: `cost(a, c) + cost(b, d) <= cost(a, d) + cost(b, c)`, e a monotonicidade: o custo não diminui quando o intervalo cresce. Então o melhor corte de `[l, r)` fica entre os de `[l, r - 1)` e `[l + 1, r)`.",
  whenNot:
    "Sem a condição, a resposta sai errada em silêncio: não há erro, só um mínimo maior que o verdadeiro. Juntar duas pilhas quaisquer (não vizinhas) é Huffman. Para cortar em exatamente `k` trechos, use `dnc-dp`.",
  io: "Entrada: `n` e `cost(l, r)` em `long long`, o custo de juntar o intervalo `[l, r)` com pelo menos dois elementos.\nSaída: o menor custo total de juntar `[0, n)`.\nBordas: `n <= 1` dá 0. Na árvore de busca ótima de `k` chaves, `n = k + 1` (as lacunas) e a raiz de `[l, r)` é a chave `m - 1`.\nEfeitos: nenhum além das chamadas de `cost`.",
  complexity: { time: "O(n²), com O(n²) chamadas de cost", memory: "O(n²)" },
  example: { title: "Juntar pilhas e árvore de busca ótima", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Juntando 10 20 30 40",
      caption:
        "O custo de um trecho é a sua soma. Cada linha só testa os cortes entre os melhores dos dois trechos um elemento menores.",
      columns: ["trecho", "cortes testados", "melhor corte", "custo"],
      rows: [
        { cells: ["[0, 2)", "1", "1", "30"] },
        { cells: ["[1, 3)", "2", "2", "50"] },
        { cells: ["[2, 4)", "3", "3", "70"] },
        { cells: ["[0, 3)", "1 2", "2", "90"] },
        { cells: ["[1, 4)", "2 3", "3", "140"] },
        { cells: ["[0, 4)", "2 3", "3", "190"] },
      ],
    },
  ],
  pitfalls: [
    "resposta maior que a certa → o custo não cumpre a desigualdade quadrangular ou não é monótono → confira contra a DP O(n³) em entradas pequenas",
    "memória estourada → as duas tabelas são n × n → com `n` acima de poucos milhares, procure outra técnica",
    "lixo na resposta → o total passa de `int` → faça `cost` devolver `long long`",
    "tempo estourado → `cost` percorre o trecho → use somas de prefixo",
  ],
  stress: "techniques/knuth-dp.cpp",
};
