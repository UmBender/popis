import type { LibraryDraft } from "../../model";
import code from "./lis-3d.cpp?raw";
import example from "./lis-3d.example.cpp?raw";

export const lis3d: LibraryDraft = {
  id: "lis-3d",
  group: "techniques",
  title: "LIS em três dimensões (CDQ)",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "A maior cadeia (ou a mais pesada) de pontos em que `x`, `y` e `z` crescem estritamente: caixas que cabem uma dentro da outra, DP com três condições. Usa CDQ: resolve a metade de menor `x`, passa dela para a outra metade varrendo `y` com uma Fenwick em `z` e só então resolve a outra metade.",
  whenNot:
    "Em uma dimensão, use `lis`. Com duas, basta ordenar por `x` e fazer a varredura com a Fenwick. Se os pontos chegam online ou a relação não é uma comparação por coordenada, o CDQ não se aplica.",
  io: "Entrada: `ps[i] = {x, y, z}` e `w[i]`, o peso de cada ponto, em `long long`.\nSaída: os índices de uma cadeia de peso máximo, na ordem da cadeia.\nBordas: coordenadas iguais não encadeiam; a cadeia vazia vale 0, então sem pontos ou só com pesos não positivos a resposta é vazia; pesos negativos nunca ajudam; com empate, serve qualquer cadeia.\nEfeitos: nenhum.",
  complexity: { time: "O(n log² n)", memory: "O(n)" },
  example: { title: "Cadeia mais pesada de cinco pontos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "O melhor antes de cada ponto",
      caption:
        "Os pontos em ordem de `x`. O total de um ponto é o seu peso mais o maior total entre os menores nas três coordenadas.",
      columns: ["ponto", "(x, y, z)", "peso", "melhor antes", "total"],
      rows: [
        { cells: ["0", "(1, 1, 1)", "1", "0", "1"] },
        { cells: ["1", "(2, 3, 2)", "5", "1", "6"] },
        { cells: ["2", "(2, 2, 2)", "1", "1", "2"] },
        { cells: ["3", "(3, 4, 3)", "1", "6", "7"] },
        { cells: ["4", "(4, 2, 5)", "3", "1", "4"] },
      ],
    },
  ],
  pitfalls: [
    "total menor que o certo → a metade da direita foi resolvida antes de receber a esquerda → a ordem é esquerda, passagem, direita",
    "cadeia com `x` repetido → a divisão cortou um grupo de `x` iguais ao meio → divida nos grupos de `x`, não nos pontos",
    "cadeia com `y` ou `z` repetido → a varredura insere ou consulta com `<=` → insira só `y` menor e consulte só os `z` abaixo",
    "resposta vazia inesperada → só há pesos negativos ou zero → se a cadeia precisa de um ponto, escolha à parte o de maior peso",
  ],
  stress: "techniques/lis-3d.cpp",
};
