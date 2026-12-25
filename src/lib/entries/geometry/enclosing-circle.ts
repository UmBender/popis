import type { LibraryDraft } from "../../model";
import circumcircle from "./circumcircle.cpp?raw";
import own from "./enclosing-circle.cpp?raw";
import example from "./enclosing-circle.example.cpp?raw";
import { withPoint } from "../with-point";

const code = withPoint(`${circumcircle}\n${own.replace(/^\/\/ SPDX.*\n/, "")}`);

export const enclosingCircle: LibraryDraft = {
  id: "enclosing-circle",
  group: "geometry",
  title: "Menor círculo envolvente",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Cobrir todos os pontos com o menor raio possível, ou achar o centro que minimiza a maior distância.",
  whenNot:
    "Para o par de pontos mais distante, use `hull-diameter`: metade do diâmetro nem sempre cobre todos os pontos.",
  io: "Entrada: vetor `ps` de `Point<T>`; inteiros com |coordenadas| até 1e9.\nSaída: par (centro, raio), em `double`.\nBordas: vetor vazio devolve raio −1; um ponto devolve raio 0; pontos repetidos e colineares são aceitos.\nEfeitos: nenhum; a cópia dos pontos é embaralhada com seed fixa, então a execução se repete.",
  complexity: { time: "O(n) esperado", memory: "O(n)" },
  example: { title: "Dois pontos, três pontos, repetidos e vazio", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Quem define o círculo (Welzl incremental)",
      caption:
        "Um ponto fora do círculo atual está na borda do novo; refaz-se o círculo dos anteriores com ele fixo.",
      columns: ["passo", "fixos na borda", "o que se refaz"],
      rows: [
        { cells: ["q[i] fora", "q[i]", "círculo de q[0..i]"] },
        { cells: ["q[j] fora, j < i", "q[i], q[j]", "diâmetro q[i]q[j] e segue"] },
        { cells: ["q[k] fora, k < j", "q[i], q[j], q[k]", "circuncírculo dos três"] },
      ],
    },
  ],
  pitfalls: [
    "tempo cúbico em entrada ordenada → pontos percorridos sem embaralhar → mantenha o `shuffle` com seed fixa",
    "ponto da borda dado como fora → comparação exata em `double` → use a tolerância relativa `1e-9 * (1 + r)`",
    "raio negativo na saída → vetor vazio, que devolve raio −1 → trate esse caso antes de usar o centro",
  ],
  stress: "geometry/enclosing-circle.cpp",
};
