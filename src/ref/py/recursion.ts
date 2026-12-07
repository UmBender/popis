import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python recursion section. */
export const RECURSION_META: SectionMeta = {
  summary: "Como evitar RecursionError, segfault e TLE/MLE em recursão profunda no CPython e PyPy.",
  intro:
    "O limite padrão de recursão em Python é 1000 chamadas, insuficiente para qualquer DFS em árvore de 10^5 vértices. Mesmo aumentando `sys.setrecursionlimit` e `threading.stack_size`, frames recursivos em PyPy consomem muita memória e tempo; por isso, em grafos e árvores grandes, converter a DFS ou pós-ordem para pilha explícita costuma ser a saída mais segura.",
  comparison: {
    caption: "Alternativas para recursão profunda em Python 3.9 / PyPy3",
    head: ["Abordagem", "Limite prático", "Custo no PyPy", "Recomendação"],
    rows: [
      [
        "Recursão padrão",
        "~1000 chamadas",
        "Baixo",
        "Apenas profundidade pequena (ex.: segtree, log n)",
      ],
      [
        "sys.setrecursionlimit + thread",
        "~10^4–10^5 (risco de MLE)",
        "Alto (frames no heap)",
        "Quando reescrever iterativo for trabalhoso",
      ],
      [
        "Pilha explícita (DFS / pós-ordem)",
        "Limitado só pela RAM",
        "Mínimo e previsível",
        "Padrão para grafos e DP em árvore com 10^5 nós",
      ],
    ],
  },
};

/** Section 3: recursion limits, thread stack size and iterative alternatives. */
export const RECURSION: readonly EntryDraft[] = [
  {
    id: "setrecursionlimit",
    title: "sys.setrecursionlimit",
    signature: "sys.setrecursionlimit(200_000)",
    complexity: "O(profundidade) de pilha",
    example: p`import sys
sys.setrecursionlimit(10_000)
def fact_mod(n):
    return 1 if n == 0 else n * fact_mod(n - 1) % 1000000007
print(sys.getrecursionlimit(), fact_mod(10))`,
    pitfalls: [
      "O limite padrão é 1000, que estoura com RecursionError em qualquer DFS em árvore de 10^5 nós.",
      "Subir o limite além da pilha do sistema operacional causa segfault em vez de exceção.",
    ],
    tags: ["recursão", "limite", "dfs", "pilha", "recursionerror"],
    link: `${REF}library/sys.html#sys.setrecursionlimit`,
    when: "Use quando a solução é recursiva e a profundidade passa do limite padrão de 1000.",
    examples: [
      {
        title: "Profundidade de uma cadeia",
        code: c`import sys

sys.setrecursionlimit(20000)

def prof(u, filhos):
    return 1 + max((prof(v, filhos) for v in filhos[u]), default=0)

n = 3000
filhos = [[i + 1] if i + 1 < n else [] for i in range(n)]
print(prof(0, filhos))`,
      },
    ],
    explain:
      "A cadeia de 3000 vértices gera 3000 chamadas aninhadas, além das do gerador. Com o limite padrão o programa pararia com RecursionError; aumentado, devolve a profundidade 3000.",
  },
  {
    id: "threading_stack_size",
    title: "threading.stack_size com thread",
    signature:
      "threading.stack_size(1 << 27);  t = threading.Thread(target=solve); t.start(); t.join()",
    complexity: "aumenta a pilha do SO para a thread",
    example: p`import sys, threading
sys.setrecursionlimit(100_000)
threading.stack_size(1 << 24)
out = []
t = threading.Thread(target=lambda: out.append(sum(range(5))))
t.start(); t.join(); print(out[0])`,
    pitfalls: [
      "Precisa combinar sys.setrecursionlimit com threading.stack_size para evitar segfault no Linux ou Windows.",
      "Mesmo com pilha grande, recursão funda em PyPy é lenta e gasta muita memória por frame.",
    ],
    tags: ["recursão", "thread", "stack_size", "segfault", "pilha"],
    link: `${REF}library/threading.html#threading.stack_size`,
    when: "Use quando a recursão é tão funda que o CPython quebra a pilha mesmo com o limite aumentado.",
    examples: [
      {
        title: "Recursão profunda numa thread com pilha grande",
        code: c`import sys
import threading

def soma(n):
    return 0 if n == 0 else n + soma(n - 1)

def main():
    print(soma(10000))

sys.setrecursionlimit(20000)
threading.stack_size(1 << 27)
t = threading.Thread(target=main)
t.start()
t.join()`,
      },
    ],
    explain:
      "O tamanho de pilha vale para as threads criadas depois da chamada, por isso a solução roda numa nova. São 10000 níveis, e a soma é 50005000. A profundidade que cabe depende do interpretador: no PyPy desta verificação, 50000 níveis já estouravam, então prefira a versão iterativa quando passar muito disso.",
  },
  {
    id: "iterative_dfs_stack",
    title: "DFS iterativa com pilha explícita",
    signature: "stack = [raiz];  while stack: u = stack.pop()",
    complexity: "O(V + E)",
    example: p`adj, vis, st, order = [[1, 2], [3], [], []], [False] * 4, [0], []
while st:
    u = st.pop()
    if not vis[u]:
        vis[u] = True; order.append(u); st.extend(adj[u])
print(len(order), sorted(order))`,
    pitfalls: [
      "No PyPy, DFS recursiva em 2·10^5 nós costuma levar TLE ou MLE, então prefira pilha explícita.",
      "A ordem dos vizinhos sai invertida porque a pilha é LIFO; se a ordem importar, empilhe reversed(adj[u]).",
    ],
    tags: ["dfs", "iterativo", "pilha", "grafo", "recursão", "pypy"],
    pair: "cpp/lambda_rec",
    link: `${REF}tutorial/datastructures.html#using-lists-as-stacks`,
    when: "Use no lugar da DFS recursiva em grafos grandes.",
    examples: [
      {
        title: "Contar componentes",
        code: c`n = 7
adj = [[] for _ in range(n)]
for a, b in [(0, 1), (1, 2), (3, 4), (5, 5)]:
    adj[a].append(b)
    adj[b].append(a)
comp = [-1] * n
c = 0
for s in range(n):
    if comp[s] >= 0:
        continue
    comp[s] = c
    pilha = [s]
    while pilha:
        u = pilha.pop()
        for v in adj[u]:
            if comp[v] < 0:
                comp[v] = c
                pilha.append(v)
    c += 1
print(c, comp)`,
        explain:
          "Marcar `comp[v] = c` antes de empilhar garante que cada vértice entre na pilha no máximo uma vez.",
        annotations: [
          {
            code: "comp[s] = c; pilha = [s]",
            note: "Inicia um novo componente marcando a raiz antes do laço.",
          },
          {
            code: "if comp[v] < 0: comp[v] = c; pilha.append(v)",
            note: "Marca na descoberta para evitar duplicatas na pilha.",
          },
        ],
      },
    ],
    visuals: [
      {
        kind: "steps",
        title: "Evolução da pilha explícita na DFS (0 → 1, 2; 1 → 3)",
        caption: "Os vizinhos entram na ordem de adj[u] e saem pelo topo (LIFO).",
        columns: ["Passo", "Pop", "Pilha após push", "Ordem visitada"],
        rows: [
          { cells: ["1", "—", "[0]", "[]"] },
          { cells: ["2", "0", "[1, 2]", "[0]"] },
          { cells: ["3", "2", "[1]", "[0, 2]"] },
          { cells: ["4", "1", "[3]", "[0, 2, 1]"] },
          { cells: ["5", "3", "[]", { text: "[0, 2, 1, 3]", tone: "correct" }] },
        ],
      },
    ],
    explain:
      "A pilha explícita faz o papel das chamadas. Marcar o vértice na hora de empilhar impede que entre duas vezes. São 4 componentes, e o laço no vértice 5 não muda nada.",
  },
  {
    id: "iterative_postorder",
    title: "Pós-ordem iterativa em árvore",
    signature: "order = [];  for u in reversed(order): ...",
    complexity: "O(n)",
    example: p`adj, par, sub, order, st = [[1, 2], [3], [], []], [-1] * 4, [1] * 4, [], [0]
while st:
    u = st.pop(); order.append(u)
    for v in adj[u]: par[v] = u; st.append(v)
for u in reversed(order[1:]): sub[par[u]] += sub[u]
print(sub)`,
    pitfalls: [
      "Percorrer order ao contrário processa filhos antes do pai sem precisar de recursão nem pilha de estados.",
      "Em árvore não direcionada, ignore v == par[u] ao empilhar para não voltar ao pai.",
    ],
    tags: ["árvore", "dp em árvore", "subárvore", "pós-ordem", "iterativo"],
    link: `${REF}library/functions.html#reversed`,
    when: "Use quando o valor de um vértice depende dos filhos, numa árvore grande demais para recursão.",
    examples: [
      {
        title: "Altura de cada subárvore",
        code: c`pai = [-1, 0, 0, 1, 1, 3]
n = len(pai)
filhos = [[] for _ in range(n)]
for v in range(1, n):
    filhos[pai[v]].append(v)
ordem = [0]
for u in ordem:
    ordem.extend(filhos[u])
alt = [0] * n
for u in reversed(ordem[1:]):
    alt[pai[u]] = max(alt[pai[u]], alt[u] + 1)
print(ordem)
print(alt)`,
      },
    ],
    explain:
      "A lista cresce enquanto é percorrida e coloca cada pai antes dos filhos. Percorrida ao contrário, todo filho é processado antes do pai, e a raiz termina com altura 3.",
  },
  {
    id: "recursion_pypy_cost",
    title: "Custo de recursão no PyPy",
    signature: "troque recursão de cauda ou DP top-down por laço iterativo",
    complexity: "O(n) iterativo evita frames e aquece o JIT",
    example: p`n = 10
a, b = 0, 1
for _ in range(n):
    a, b = b, a + b
print(a)`,
    pitfalls: [
      "O JIT do PyPy otimiza laços muito melhor do que funções recursivas, que quebram os traços compilados.",
      "Em DP de 10^5 estados, bottom-up com lista plana costuma ser 5x mais rápido que @lru_cache recursivo.",
    ],
    tags: ["pypy", "recursão", "jit", "dp", "iterativo", "tle"],
    link: `${REF}library/sys.html#sys.getrecursionlimit`,
    when: "Consulte quando uma DP com memoização em PyPy está lenta ou estourando a pilha.",
    examples: [
      {
        title: "Mochila de baixo para cima",
        code: c`itens = [(3, 4), (4, 5), (5, 8), (2, 3)]
cap = 9
dp = [0] * (cap + 1)
for peso, valor in itens:
    for c in range(cap, peso - 1, -1):
        v = dp[c - peso] + valor
        if v > dp[c]:
            dp[c] = v
print(dp[cap])`,
      },
    ],
    explain:
      "A tabela é preenchida por laços, sem nenhuma chamada recursiva, o formato que o JIT otimiza melhor. Percorrer a capacidade de cima para baixo usa cada item no máximo uma vez, e o melhor valor é 13.",
  },
];
