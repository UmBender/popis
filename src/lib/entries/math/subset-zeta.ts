import type { LibraryDraft } from "../../model";
import code from "./subset-zeta.cpp?raw";
import example from "./subset-zeta.example.cpp?raw";

export const subsetZeta: LibraryDraft = {
  id: "subset-zeta",
  group: "math",
  title: "Soma sobre subconjuntos",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "DP sobre subconjuntos (SOS, *sum over subsets*): somar, para cada máscara, os valores de todos os subconjuntos ou superconjuntos (transformada zeta), desfazer a soma (Möbius) ou combinar pares pelo OR ou pelo AND.",
  whenNot:
    "Combinar pelo XOR: use `xor-convolution`. Só pares disjuntos (`t | u = s` com `t & u = 0`): use `subset-convolution`.",
  io: "Entrada: `vector<long long>` indexado por máscara, de tamanho potência de 2; as duas convoluções recebem dois do mesmo tamanho.\nSaída: as somas mudam o vetor no lugar e `inverse = true` as desfaz; `orConv` e `andConv` devolvem um vetor novo.\nBordas: vetor vazio fica vazio; nas convoluções, `soma|a| * soma|b|` deve ficar abaixo de 9,2·10^18.\nEfeitos: `subsetSum` e `supersetSum` sobrescrevem a entrada; as convoluções recebem cópias.",
  complexity: { time: "O(B · 2^B)", memory: "O(2^B)" },
  example: { title: "Máscaras de 2 bits", code: example },
  visuals: [
    {
      kind: "steps",
      title: "subsetSum de {1, 2, 3, 4}",
      caption: "Um bit por vez: cada máscara com o bit ligado soma a máscara sem ele.",
      columns: ["passo", "a[00], a[01], a[10], a[11]"],
      rows: [
        { cells: ["início", "1, 2, 3, 4"] },
        { cells: ["bit 0", "1, 3, 3, 7"] },
        { cells: ["bit 1", "1, 3, 4, 10"] },
      ],
    },
  ],
  pitfalls: [
    "acesso fora do vetor ou soma faltando → tamanho que não é potência de 2 → complete com zeros até 2^B",
    "resultado dobrado ou errado → laço de máscaras por fora e de bits por dentro → processe um bit por vez para todas as máscaras",
    "soma dos subconjuntos no lugar da dos superconjuntos → funções trocadas → `subsetSum` acumula para cima e `supersetSum` para baixo",
  ],
  verify: "https://judge.yosupo.jp/problem/bitwise_and_convolution",
  stress: "math/subset-zeta.cpp",
};
