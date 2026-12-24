import type { LibraryDraft } from "../../model";
import code from "./xor-convolution.cpp?raw";
import example from "./xor-convolution.example.cpp?raw";

export const xorConvolution: LibraryDraft = {
  id: "xor-convolution",
  group: "math",
  title: "Convolução XOR",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Contar pares (ou combinar distribuições) pelo valor de `i ^ j`, com índices até cerca de 2^20.",
  whenNot:
    "Soma de índices `i + j`: use `ntt`. Só saber quais XOR de um conjunto existem: use `xor-basis`.",
  io: "Entrada: dois `vector<long long>` do mesmo tamanho, potência de 2.\nSaída: vetor do mesmo tamanho com `c[i ^ j] += a[i] * b[j]`.\nBordas: vetores vazios dão vazio; `tamanho * soma|a| * soma|b|` deve ficar abaixo de 9,2·10^18.\nEfeitos: recebe cópias; as entradas não mudam.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Dois produtos curtos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "xorConv de {1, 2} e {3, 4}",
      caption: "c[0] = 1·3 + 2·4 = 11 e c[1] = 1·4 + 2·3 = 10.",
      columns: ["passo", "estado"],
      rows: [
        { cells: ["transformar (x+y, x−y)", "A = 3, −1; B = 7, −1"] },
        { cells: ["multiplicar", "C = 21, 1"] },
        { cells: ["transformar de novo", "22, 20"] },
        { cells: ["dividir por n = 2", "c = 11, 10"] },
      ],
    },
  ],
  pitfalls: [
    "valores sem sentido → estouro antes da divisão por `n` → limite as somas ou calcule módulo um primo",
    "resposta errada ou acesso fora do vetor → tamanhos diferentes ou que não são potência de 2 → complete os dois com zeros até a mesma potência",
    "resultado de soma e não de XOR → o problema pede `i + j` → use `ntt`",
  ],
  verify: "https://judge.yosupo.jp/problem/bitwise_xor_convolution",
  stress: "math/xor-convolution.cpp",
};
