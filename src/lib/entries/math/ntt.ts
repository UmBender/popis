import type { LibraryDraft } from "../../model";
import code from "./ntt.cpp?raw";
import example from "./ntt.example.cpp?raw";

export const ntt: LibraryDraft = {
  id: "ntt",
  group: "math",
  title: "Convolução por NTT",
  archetype: "algorithm",
  origin: "dsa/ntt.cpp",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Produto de polinômios ou contagem de somas `i + j` com vetores grandes e resposta módulo um número.",
  whenNot:
    "Tamanhos pequenos (poucos milhares no produto `n * m`, ou um lado minúsculo): o produto ingênuo basta.",
  io: "Entrada: vetores `a` e `b` de `long long`; `nttConv` só com primo NTT (998244353 por padrão), `convMod` para módulo qualquer abaixo de 2^31.\nSaída: os `a.size() + b.size() - 1` coeficientes, reduzidos pelo módulo.\nBordas: vetor vazio dá vetor vazio; `ntt` pede tamanho potência de 2.\nEfeitos: `ntt` transforma o vetor no lugar; as convoluções recebem cópias.",
  complexity: { time: "O(n log n); `convMod` faz 3 convoluções", memory: "O(n)" },
  example: { title: "Produtos curtos", code: example },
  visuals: [
    {
      kind: "steps",
      title: "nttConv de {1, 2, 3} e {4, 5}",
      caption: "O resultado tem 4 termos, então os dois vetores são completados até 4.",
      columns: ["passo", "estado"],
      rows: [
        { cells: ["completar", "a = 1 2 3 0, b = 4 5 0 0"] },
        { cells: ["transformar", "A = ntt(a), B = ntt(b): valores nas 4 raízes da unidade"] },
        { cells: ["multiplicar", "C[i] = A[i] * B[i]"] },
        { cells: ["inverter", "ntt inversa de C: 4 13 22 15"] },
      ],
    },
  ],
  pitfalls: [
    "coeficientes errados → `nttConv` com módulo que não é primo NTT, como 10^9 + 7 → use `convMod`",
    "resultado sem sentido → `ntt` chamada com tamanho que não é potência de 2 → complete com zeros ou use `nttConv`",
    "erro só em entradas enormes → resultado maior que 2^23 não cabe nas raízes de 998244353 → divida os vetores em blocos",
  ],
  verify: "https://judge.yosupo.jp/problem/convolution_mod",
  stress: "math/ntt.cpp",
};
