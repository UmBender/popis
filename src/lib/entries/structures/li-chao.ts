import type { LibraryDraft } from "../../model";
import code from "./li-chao.cpp?raw";
import example from "./li-chao.example.cpp?raw";

export const liChao: LibraryDraft = {
  id: "li-chao",
  group: "structures",
  title: "Li Chao tree",
  archetype: "structure",
  origin: "dsa/li-chao.cpp",
  author: "Gustavo Bender",
  date: "2026-12-22",
  code,
  when: "Consultar o mínimo (ou máximo) de várias retas `y = a x + b`, ou segmentos de reta, num ponto `x` inteiro, com inserções e consultas intercaladas. O uso típico é otimizar uma DP da forma `dp[i] = min_j (a_j x_i + b_j)`.",
  whenNot:
    "Remover retas não é suportado: se precisar, processe offline com uma segment tree no tempo e rollback. Se as inclinações e os `x` chegam ordenados, um convex hull trick com deque é O(1) amortizado.",
  io: "Entrada: o intervalo `[lo, hi)` de `x`; retas `(a, b)` e, nos segmentos, `[l, r)`.\nSaída: `query(x)` devolve o mínimo em `x`, ou o máximo com `LiChao<T, true>`; `NONE` quando nenhuma reta cobre `x`.\nBordas: o `x` das consultas fica em `[lo, hi)`; segmentos são cortados nesse intervalo e, vazios, são ignorados; `|a x + b|` precisa caber em `T`.\nEfeitos: cada inserção aloca os nós que visita.",
  complexity: {
    time: "O(log C) por reta e por consulta, O(log² C) por segmento, com C = hi - lo",
    memory: "O(1) novo por reta, O(log C) nós novos por segmento",
  },
  example: { title: "DP do sapo nas pedras com retas", code: example },
  visuals: [
    {
      kind: "diagram",
      title: "As retas do sapo em [0, 8)",
      caption:
        "Cada nó guarda a reta que vence no meio do seu intervalo; a perdedora desce para o lado onde ainda pode ganhar. query(5) percorre [0, 8), [4, 8) e [4, 6) e fica com o menor valor, -11.",
      diagram: {
        type: "tree",
        nodes: [
          { id: "1", label: "[0,8): -2x+1" },
          { id: "2", label: "[4,8): -6x+19", parent: "1", side: "right" },
          { id: "3", label: "[4,6): -4x+11", parent: "2", side: "left" },
          { id: "4", label: "[6,8): -8x+31", parent: "2", side: "right" },
        ],
      },
    },
  ],
  pitfalls: [
    "resposta errada em consultas → `x` fora de `[lo, hi)` → passe um intervalo que cubra todos os `x`, com `hi` exclusivo",
    "valores absurdos ou com sinal trocado → `a x + b` estoura `T` nas bordas do intervalo → confira `|a|·max|x| + |b|` ou aperte `[lo, hi)`",
    "resposta enorme somada à DP → `query` devolveu `NONE` → compare com `LiChao<T>::NONE` antes de somar",
    "máximo saindo como mínimo → o padrão é mínimo → declare `LiChao<T, true>`",
  ],
  verify: "https://judge.yosupo.jp/problem/line_add_get_min",
  stress: "structures/li-chao.cpp",
};
