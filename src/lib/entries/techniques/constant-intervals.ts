import type { LibraryDraft } from "../../model";
import code from "./constant-intervals.cpp?raw";
import example from "./constant-intervals.example.cpp?raw";

export const constantIntervals: LibraryDraft = {
  id: "constant-intervals",
  group: "techniques",
  title: "Trechos constantes",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Percorrer os trechos onde uma `f` monótona repete o valor, quando há poucos valores distintos perto do tamanho do domínio: os quocientes `n / i`, o teto de uma divisão, um prefixo que satura.",
  whenNot:
    "Se `f` muda em quase todo ponto, o laço direto é mais rápido. Para os quocientes há a fórmula `n / (n / i)`; para achar só uma fronteira, `binary-search`.",
  io: "Entrada: `[lo, hi)`, `f(x)` monótona (crescente ou decrescente) e `g(a, b, v)`.\nSaída: `g` recebe os trechos maximais `[a, b)`, da esquerda para a direita.\nBordas: `hi <= lo` não chama nada; `hi - lo` precisa caber em `long long`.\nEfeitos: só os de `f` e `g`.",
  complexity: { time: "O(k log(n / k)) avaliações", memory: "O(1)" },
  example: { title: "Os i de 1 a 20 com o mesmo quociente 20 / i", code: example },
  visuals: [
    {
      kind: "steps",
      title: "f(i) = 20 / i: galope 1, 2, 4… e depois metades",
      columns: ["início", "valor", "trecho"],
      rows: [
        { cells: ["1", "20", "[1, 2)"] },
        { cells: ["4", "5", "[4, 5)"] },
        { cells: ["7", "2", "[7, 11)"] },
        { cells: ["11", "1", "[11, 21)"] },
      ],
    },
  ],
  pitfalls: [
    "trechos sumidos, sem erro nenhum → `f` não monótona: o galope pula o que há entre dois pontos iguais → só use com `f` monótona",
    "laço que não anda → `f` com efeito ou resultado diferente a cada chamada → `f` pura",
    "fim errado em um → `g` recebe `b` exclusivo → o último ponto do trecho é `b - 1`",
  ],
  stress: "techniques/constant-intervals.cpp",
};
