import type { LibraryDraft } from "../../model";
import code from "./fast-input.cpp?raw";
import example from "./fast-input.example.cpp?raw";

export const fastInput: LibraryDraft = {
  id: "fast-input",
  group: "infra",
  title: "Leitura rápida",
  archetype: "infra",
  origin: "popis",
  author: "Gustavo Bender",
  date: "2026-12-25",
  code,
  when: "Entrada com milhões de números em que `cin`, mesmo com `sync_with_stdio(false)` e `cin.tie(nullptr)`, ainda não basta.",
  whenNot: "Entrada pequena, números reais, leitura por linha ou problema interativo: use `cin`.",
  io: "Entrada: inteiros com sinal e palavras separados por brancos, de `stdin` ou de outro `FILE*`.\nSaída: `readInt()` devolve o inteiro e `readWord()` a palavra; `done()` diz se a entrada acabou.\nBordas: no fim, `readInt()` devolve 0 e `readWord()` a string vazia; vale até `LLONG_MIN`.\nEfeitos: consome o arquivo em blocos de 64 KiB.",
  complexity: { time: "O(tamanho da entrada)", memory: "O(1): um buffer de 64 KiB" },
  example: {
    title: "Soma de números e palavras até o fim",
    code: example,
    input: "3\n10 -4 7\nfim da lista\n",
  },
  visuals: [],
  pitfalls: [
    "dados somem → misturar `FastInput` com `cin` ou `scanf`, que têm outro buffer → leia tudo por um só",
    "o programa parece travado no terminal → `fread` só volta com o buffer cheio ou no fim da entrada → redirecione um arquivo ou mande o fim da entrada (Ctrl-D)",
    "lixo ao ler um real ou um `+5` → `readInt()` só entende `-` e dígitos → leia com `readWord()` e converta",
  ],
  stress: "infra/fast-input.cpp",
};
