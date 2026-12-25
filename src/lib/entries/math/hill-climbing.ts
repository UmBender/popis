import type { LibraryDraft } from "../../model";
import code from "./hill-climbing.cpp?raw";
import example from "./hill-climbing.example.cpp?raw";

export const hillClimbing: LibraryDraft = {
  id: "hill-climbing",
  group: "math",
  title: "Descida por vizinhança",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Minimizar uma função contínua de poucas variáveis sem derivada: mediana geométrica, melhor ponto para uma antena, ajuste de 2 ou 3 parâmetros.",
  whenNot:
    "Muitas dimensões (são 3^D − 1 vizinhos) ou mínimo que exige exatidão combinatória, como o menor círculo que cobre os pontos.",
  io: "Entrada: `f` sobre `array<double, D>`, o ponto inicial, o primeiro passo e o passo final `eps`.\nSaída: um mínimo local. Ele só é o global em função convexa.\nBordas: `step ≤ eps` devolve o ponto inicial; `f` sem mínimo não termina.\nEfeitos: nenhum além das chamadas a `f`.",
  complexity: {
    time: "O(3^D) avaliações por rodada, O(log(step/eps)) reduções do passo",
    memory: "O(D)",
  },
  example: { title: "Mediana geométrica de quatro cidades", code: example },
  visuals: [
    {
      kind: "steps",
      title: "Minimizando (x − 3)² a partir de 0, passo 4",
      caption: "Anda enquanto melhora; sem vizinho melhor, o passo cai pela metade.",
      columns: ["x", "f", "passo", "ação"],
      rows: [
        { cells: ["0", "9", "4", "vai para 4"] },
        { cells: ["4", "1", "4", "metade"] },
        { cells: ["4", "1", "2", "metade"] },
        { cells: ["4", "1", "1", "vai para 3"] },
      ],
    },
  ],
  pitfalls: [
    "valor pior que o esperado → mínimo local numa função não convexa → recomece de vários pontos e guarde o melhor",
    "para antes do mínimo em função com quinas, como um máximo de distâncias → nenhuma das direções da grade melhora → use busca aninhada ou um algoritmo próprio",
    "demora demais → ponto inicial muito longe para o passo, ou `eps` minúsculo → comece com um passo do tamanho do domínio",
  ],
  stress: "math/hill-climbing.cpp",
};
