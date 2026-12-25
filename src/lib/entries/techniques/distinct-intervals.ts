import type { LibraryDraft } from "../../model";
import code from "./distinct-intervals.cpp?raw";
import example from "./distinct-intervals.example.cpp?raw";

export const distinctIntegers: LibraryDraft = {
  id: "distinct-intervals",
  group: "techniques",
  title: "Inteiros distintos em intervalos",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Dar a cada intervalo um inteiro dele, sem repetir: tarefas de duração 1 com liberação e prazo, ou lugares numa fila. Guloso: da esquerda para a direita, atenda o aberto que acaba antes.",
  whenNot:
    "Se os candidatos não formam um intervalo, é emparelhamento bipartido. Se as tarefas têm durações diferentes, este guloso não basta.",
  io: "Entrada: intervalos `[l, r)`, com coordenadas até 1e18 em módulo.\nSaída: `x[i]` em `[l_i, r_i)`, todos diferentes, na ordem de entrada, ou vazio se impossível.\nBordas: um intervalo vazio torna o pedido impossível. Pela condição de Hall, há resposta quando todo trecho contém no máximo tantos intervalos quantos inteiros.\nEfeitos: nenhum.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: {
    title: "Quatro intervalos, um deles longe, e três disputando dois inteiros",
    code: example,
  },
  visuals: [
    {
      kind: "steps",
      title: "Intervalos [1,4) [1,2) [2,4)",
      columns: ["inteiro", "abertos", "atendido"],
      rows: [
        { cells: ["1", "[1,4) [1,2)", "[1,2)"] },
        { cells: ["2", "[1,4) [2,4)", "[1,4)"] },
        { cells: ["3", "[2,4)", "[2,4)"] },
      ],
    },
  ],
  pitfalls: [
    "diz impossível quando há resposta → atender o que começa antes → atenda o que acaba antes",
    "tempo estourado com coordenadas grandes → percorrer todos os inteiros → sem abertos, salte para o próximo começo, sem percorrer o vão",
    "respostas trocadas → `x` preenchido na ordem ordenada → grave em `x[i]`, o índice original",
  ],
  stress: "techniques/distinct-intervals.cpp",
};
