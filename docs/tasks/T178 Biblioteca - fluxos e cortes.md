---
id: T178
title: Biblioteca - fluxos e cortes
status: review
branch: task/T178-library-graphs-5
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T178 Biblioteca - fluxos e cortes

## Goal

A biblioteca ganha 5 verbetes: push-relabel, Edmonds-Karp, circulação com
limites inferiores, corte mínimo global e árvore de Gomory-Hu.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `push-relabel` | `algorithm` | `PushRelabel(n)`: `addEdge(u, v, cap)`, `flow(s, t)`, `flowOn(id)` e `minCut()`, com a heurística do rótulo mais alto e a do vão, em O(V² √E) |
  | `edmonds-karp` | `algorithm` | `EdmondsKarp(n)`: o mesmo contrato de `dinic`, com BFS por caminho aumentante em O(V · E²) |
  | `bounded-flow` | `algorithm` | `BoundedFlow(n)`: `addEdge(u, v, lo, hi)`; `feasible()` para circulação; `flow(s, t)` para o fluxo máximo com limites, `-1` se inviável; `flowOn(id)` |
  | `global-min-cut` | `algorithm` | `globalMinCut(w)`: valor e um dos lados do menor corte de um grafo não dirigido com pesos não negativos, em O(n³) (Stoer-Wagner) |
  | `gomory-hu` | `algorithm` | `gomoryHu(n, arestas)`: o pai e o peso de cada vértice numa árvore em que o menor peso no caminho entre `u` e `v` é o corte mínimo entre eles, com `n − 1` fluxos |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T178 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `push-relabel`: casos que derrubam o Dinic; excesso preso e volta à origem; no dia a dia, use
    `dinic`;
  - `edmonds-karp`: o mais simples de lembrar; por que a BFS limita os aumentos; para grafo grande,
    use `dinic`;
  - `bounded-flow`: a transformação com fonte e sorvedouro extras; a aresta `t → s`; sem limite
    inferior, use `dinic`;
  - `global-min-cut`: não há `s` nem `t` fixos; grafo desconexo dá 0; `n ≥ 2`; com `s` e `t`, use
    `dinic`;
  - `gomory-hu`: só grafo não dirigido; a árvore dá o valor de todos os pares, não o corte de cada
    um nesta forma; para um par só, use `dinic`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T178 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T178 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `push-relabel`: contra o verbete `dinic` e o corte mínimo por força bruta, com arestas
    paralelas, laços e capacidade 0;
  - `edmonds-karp`: contra o corte mínimo por força bruta em até 8 vértices;
  - `bounded-flow`: contra a enumeração de todos os fluxos inteiros em grafos minúsculos; confere
    limites e conservação;
  - `global-min-cut`: contra todas as bipartições em até 9 vértices;
  - `gomory-hu`: contra um fluxo por par em grafos pequenos, inclusive desconexos.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T178.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Assinaturas

`T` é `long long` por padrão. Cada template tem uma só linha SPDX.

```cpp
template <class T = long long> struct PushRelabel {
    PushRelabel(int n);
    int addEdge(int u, int v, T cap);      // dirigida; devolve o id (0, 1, …)
    T flow(int s, int t);                  // s != t; devolve o fluxo acrescentado
    T flowOn(int id) const;
    vector<char> minCut();                 // side[v]: alcançável de s no residual
};
template <class T = long long> struct EdmondsKarp {
    EdmondsKarp(int n);
    int addEdge(int u, int v, T cap);
    T flow(int s, int t, T limit = numeric_limits<T>::max());
    T flowOn(int id) const;
    vector<char> minCut();
};
template <class T = long long> struct BoundedFlow {  // embute Dinic
    BoundedFlow(int n);
    int addEdge(int u, int v, T lo, T hi); // 0 <= lo <= hi
    bool feasible();                       // circulação
    T flow(int s, int t);                  // s != t; -1 se inviável
    T flowOn(int id) const;                // fluxo da última chamada viável
};
pair<long long, vector<int>> globalMinCut(vector<vector<long long>> w);
    // w n×n simétrica, n >= 2; {valor, vértices de um lado}; diagonal ignorada
vector<pair<int, long long>> gomoryHu(int n, const vector<tuple<int, int, long long>>& edges);
    // embute Dinic; r[v] = {pai, peso}; raiz 0 = {-1, 0}
```

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`bounded-flow` e `gomory-hu` embutem `dinic`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/graphs/index.ts`,
`src/lib/entries/graphs/outputs.ts` e `src/lib/entries/graphs/graphs.test.ts`
com as outras da fila `graphs` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T177`, a anterior da mesma fila (se ela for cortada, da que vier antes).
Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/graphs/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/graphs/graphs.test.ts`: os testes do grupo
- `src/lib/stress/graphs/*`: os estresses novos
- `src/lib/guard/pending/T178.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T178): specify graph algorithms 5`
- [x] tests — `test(T178): add failing tests for graph algorithms 5`
- [x] behaviour — `feat(T178): implement graph algorithms 5`
- [x] quality — `chore(T178): polish graph algorithms 5`
- [x] docs — `docs(T178): record graph algorithms 5 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- 2026-12-24 — UNATTENDED CHOICE: `BoundedFlow::flow(s, t)` maximiza o fluxo
  líquido de `s` para `t` entre os fluxos com líquido `>= 0` (a aresta `t → s`
  tem limite inferior 0); assim `-1` só significa inviável. Cada chamada de
  `feasible` ou `flow` recomeça do zero. A soma dos `hi` precisa caber em `T`.
- 2026-12-24 — UNATTENDED CHOICE: `globalMinCut` devolve o lado como lista de
  vértices (não vazia e própria); `gomoryHu` usa a versão de Gusfield, que dá
  uma árvore de fluxos equivalentes, com raiz no vértice 0.
- 2026-12-24 — Passos de spec e testes feitos. Sem passo de modelos: os tipos
  vêm da T144. Os testes `T178 *` e a lista do grupo falham porque os verbetes
  ainda não existem. Falta: comportamento (5 verbetes, estresses,
  `guard/pending/T178.ts`, oracle), qualidade e docs.
- 2026-12-24 — Comportamento feito: os 5 verbetes, um estresse para cada,
  `guard/pending/T178.ts` e o oracle do grupo `graphs`, num único commit.
- 2026-12-24 — Qualidade: o estresse de `bounded-flow` passou a conferir que
  uma chamada inviável mantém os fluxos da última viável. `npm run check`
  verde (416 arquivos de teste; 7256 testes passaram, 2 pulados; build ok) e
  cobertura de 100% das linhas dos `.ts` do grupo. Nenhuma tela mudou, então
  não houve E2E. A similaridade fica para a integração (ADR-T163-1).
- 2026-12-24 — Verificação manual pendente: ver os diagramas dos 5 verbetes na
  página da biblioteca, em 390 px.
