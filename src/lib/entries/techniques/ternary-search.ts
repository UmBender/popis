import type { LibraryDraft } from "../../model";
import code from "./ternary-search.cpp?raw";
import example from "./ternary-search.example.cpp?raw";

export const ternarySearch: LibraryDraft = {
  id: "ternary-search",
  group: "techniques",
  title: "Busca ternária inteira",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Achar o índice que maximiza uma função de inteiros que cresce e depois decresce. Ela tem de crescer e decrescer estritamente; um platô só é aceito no máximo, e a resposta é o primeiro índice dele. Para minimizar, passe `-f`.",
  whenNot:
    "Com platô fora do máximo, dois valores iguais não dizem para que lado ir e a resposta pode sair errada. Se `f` só cresce até uma condição, use `binary-search`. Em reais, use `golden-section-search`.",
  io: "Entrada: os inteiros `lo` e `hi` e `f(i)`, comparável com `<`, para `i` em `[lo, hi)`.\nSaída: o primeiro índice que atinge o máximo.\nBordas: `lo >= hi` devolve `hi` sem chamar `f`; um só índice devolve `lo` sem chamar `f`.\nEfeitos: nenhum além das chamadas de `f`.",
  complexity: { time: "O(log(hi - lo)) chamadas de f", memory: "O(1)" },
  example: { title: "Máximo com platô e vértice de uma parábola", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Busca em 1 4 9 9 7 2",
      caption:
        "Comparar `f(m)` com `f(m + 1)` diz se o meio ainda está subindo. Cada passo descarta metade do intervalo.",
      columns: ["intervalo", "m", "f(m) e f(m + 1)", "sobra"],
      rows: [
        { cells: ["[0, 5]", "2", "9 e 9", "[0, 2]"] },
        { cells: ["[0, 2]", "1", "4 e 9", "[2, 2]"] },
      ],
    },
  ],
  pitfalls: [
    "laço que erra o pico → comparar dois pontos a um terço e a dois terços pede cuidado com os intervalos pequenos → compare `f(m)` com `f(m + 1)`, que é mais seguro",
    "resposta fora do máximo → platô fora do máximo (valores iguais na subida ou na descida) → o platô só pode estar no máximo; senão, teste todos os índices",
    "laço errado com intervalo enorme → `hi - lo` estoura o tipo → use `long long` em `lo` e `hi`",
    "valores sem sentido → `f` estoura `int` → faça `f` devolver `long long`",
  ],
  stress: "techniques/ternary-search.cpp",
};
