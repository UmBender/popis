import type { LibraryDraft } from "../../model";
import code from "./subset-convolution.cpp?raw";
import example from "./subset-convolution.example.cpp?raw";

export const subsetConvolutionEntry: LibraryDraft = {
  id: "subset-convolution",
  group: "math",
  title: "Convolução de subconjuntos",
  archetype: "math",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Dividir cada conjunto em duas partes disjuntas e somar `a[t] * b[s \\ t]`: partições, coberturas exatas e contagens em DP por máscara com até cerca de 20 bits.",
  whenNot:
    "Se os dois conjuntos podem se cruzar (só importa o OR ou o AND), use `subset-zeta`, que é B vezes mais rápido.",
  io: "Entrada: dois vetores do mesmo tamanho 2^B, indexados por máscara, de `long long` ou de um inteiro modular.\nSaída: `c[s]` é a soma de `a[t] * b[s \\ t]` para `t ⊆ s`.\nBordas: vetores vazios dão vazio; com `long long`, `soma|a| * soma|b|` deve ficar abaixo de 9,2·10^18.\nEfeitos: as entradas não mudam; usa memória B · 2^B (com B = 20 e `long long`, cerca de 350 MB).",
  complexity: { time: "O(B² · 2^B)", memory: "O(B · 2^B)" },
  example: { title: "Máscaras de 2 bits", code: example },
  visuals: [
    {
      kind: "steps",
      title: "c[11] com a = {1, 2, 3, 4} e b = {5, 6, 7, 8}",
      caption:
        "O truque da camada: separando por popcount, uma união de tamanho |t| + |u| só vem de partes disjuntas.",
      columns: ["t", "s \\ t", "produto"],
      rows: [
        { cells: ["00", "11", "1·8 = 8"] },
        { cells: ["01", "10", "2·7 = 14"] },
        { cells: ["10", "01", "3·6 = 18"] },
        { cells: ["11", "00", "4·5 = 20"] },
        { cells: ["soma", "", "60"] },
      ],
    },
  ],
  pitfalls: [
    "soma de pares que se cruzam → usou `orConv` no lugar da convolução de subconjuntos → separe as camadas por popcount",
    "memória estourada → são dois vetores de 2^B para cada popcount → use um inteiro modular de 4 bytes ou reduza B",
    "valores sem sentido → estouro de `long long` → passe um inteiro modular como `ModInt`",
  ],
  verify: "https://judge.yosupo.jp/problem/subset_convolution",
  stress: "math/subset-convolution.cpp",
};
