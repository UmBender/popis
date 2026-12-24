import type { LibraryDraft } from "../../model";
import code from "./fft.cpp?raw";
import example from "./fft.example.cpp?raw";

export const fft: LibraryDraft = {
  id: "fft",
  group: "math",
  title: "FFT",
  archetype: "algorithm",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-24",
  code,
  when: "Convolução de vetores reais (probabilidades, casamento com curinga) ou de inteiros pequenos, sem módulo.",
  whenNot:
    "Resposta exata com módulo ou valores grandes: use `ntt`. Vetores pequenos: o produto ingênuo basta.",
  io: "Entrada: dois `vector<double>`; `fft` pede tamanho potência de 2.\nSaída: os `a.size() + b.size() - 1` coeficientes reais; para inteiros, arredonde com `llround`.\nBordas: uma entrada vazia dá vetor vazio; o erro é de arredondamento e cresce com o tamanho e a magnitude: inteiros são seguros enquanto os resultados ficam abaixo de cerca de 10^14.\nEfeitos: `fft` transforma o vetor no lugar; `fftConv` não muda as entradas.",
  complexity: { time: "O(n log n)", memory: "O(n)" },
  example: { title: "Inteiros e probabilidades", code: example },
  visuals: [
    {
      kind: "steps",
      title: "fftConv de {1, 2, 3} e {4, 5}",
      caption: "O resultado tem 4 termos, então os dois vetores são completados até 4.",
      columns: ["passo", "estado"],
      rows: [
        { cells: ["completar", "a = 1 2 3 0, b = 4 5 0 0"] },
        { cells: ["transformar", "A = 6, -2+2i, 2, -2-2i; B = 9, 4+5i, -1, 4-5i"] },
        { cells: ["multiplicar", "C = 54, -18-2i, -2, -18+2i"] },
        { cells: ["inverter", "c = 4 13 22 15"] },
      ],
    },
  ],
  pitfalls: [
    "inteiro errado por 1 → converter com `(long long)` trunca 21,9999 para 21 → use `llround`",
    "erro em entradas grandes → o arredondamento passa de 0,5 → divida os valores em partes ou use `ntt`",
    "resultado sem sentido → `fft` chamada com tamanho que não é potência de 2 → complete com zeros ou use `fftConv`",
  ],
  stress: "math/fft.cpp",
};
