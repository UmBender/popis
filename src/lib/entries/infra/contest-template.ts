import type { LibraryDraft } from "../../model";
import code from "./contest-template.cpp?raw";
import example from "./contest-template.example.cpp?raw";

export const contestTemplate: LibraryDraft = {
  id: "contest-template",
  group: "infra",
  title: "Template de contest",
  archetype: "infra",
  origin: "templates/cp.cpp",
  author: "Gustavo Bender",
  date: "2026-12-19",
  code,
  when: "No começo de cada problema: I/O rápida, `solve()` por caso de teste e `dbg(...)` que só imprime com `-DLOCAL`.",
  whenNot:
    "Problema com um único caso: troque `cin >> t` por nada, senão o primeiro número da entrada é engolido como `t`.",
  io: "Entrada: `t` e depois os dados de cada caso.\nSaída: o que `solve()` escrever.\nBordas: `dbg` some sem `LOCAL`, inclusive os argumentos.\nEfeitos: desliga a sincronia com stdio e o `tie` de `cin`.",
  complexity: { time: "O(1) além de `solve()`", memory: "O(1)" },
  example: { title: "Soma de cada caso", code: example, input: "2\n3 1 2 3\n2 10 -4\n" },
  visuals: [
    {
      kind: "annotated",
      title: "O que cada peça faz",
      lang: "cpp",
      rows: [
        { code: "#define dbg(...)", note: "sem LOCAL a chamada vira nada" },
        { code: "cin.tie(nullptr);", note: "ler não força o flush da saída" },
        { code: "while (t--) solve();", note: "cada caso começa com estado local" },
      ],
    },
  ],
  pitfalls: [
    "resposta errada só no juiz → efeito colateral dentro de `dbg(...)` → nunca mude estado nos argumentos",
    "saída fora de ordem → mistura de `printf` e `cout` sem sincronia → use só `cout`",
  ],
  stress: "infra/contest-template.cpp",
};
