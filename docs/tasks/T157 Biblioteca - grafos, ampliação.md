---
id: T157
title: Biblioteca - grafos, ampliação
status: in-progress
branch: task/T157-library-graphs-2
depends_on: [T147]
adrs: []
tags: [task]
---

# T157 Biblioteca - grafos, ampliação

## Goal

A biblioteca ganha 6 verbetes de grafos e árvores: HLD, centroid decomposition,
pontes, 2-SAT, matching bipartido e fluxo de custo mínimo.

## Spec

- **AC-1** — **Verbetes**, depois de `lca` e nesta ordem:

  | `id` | `origin` | Arquétipo | O template define |
  |------|----------|-----------|-------------------|
  | `hld` | `tree/hld.cpp` | `structure` | `HLD` |
  | `centroid-decomposition` | `tree/centroid-decomp.cpp` | `structure` | `CentroidTree` |
  | `bridges` | `graph/bridges.cpp` | `algorithm` | `TwoEdgeCC` |
  | `two-sat` | `graph/2-sat.cpp` | `algorithm` | `SCC`, `TwoSat` |
  | `hopcroft-karp` | `graph/hopcroft-karp.cpp` | `algorithm` | `HopcroftKarp` |
  | `min-cost-flow` | `graph/mcf.cpp` | `algorithm` | `MinCostFlow` |

  Os `.cpp` são os do dono com a linha SPDX. O `code` de `two-sat` embute o SCC
  antes, como o casco convexo faz com `Point`, com uma só linha SPDX.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — `graphs hold the twelve
  entries in page order`, `T157 AC-1 entry %s defines its template`, `two-sat
  template carries SCC once and before TwoSat`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144):
  `when`, `whenNot` com a alternativa, `io` com as 4 linhas, complexidade de
  tempo e memória, exemplo, visual do arquétipo e armadilhas no formato
  `sintoma → causa → como evitar`. O texto cobre pelo menos:

  - `hld`: valor em aresta (`edges = true`) e operação não comutativa
    (`path`); se só precisa do LCA, use o verbete `lca`;
  - `centroid-decomposition`: a altura O(log n) da árvore de centroides; se a
    consulta é em caminho com atualização, use HLD;
  - `bridges`: arestas paralelas não são ponte; em grafo dirigido, use SCC;
  - `two-sat`: só cláusulas de 2 literais;
  - `hopcroft-karp`: o grafo precisa ser bipartido; a cobertura mínima só vale
    depois de `maxMatching`; com custos, use fluxo de custo mínimo;
  - `min-cost-flow`: custo negativo pode, ciclo negativo não; sem custos, use
    Dinic.

  `hld` e `centroid-decomposition` usam o diagrama `tree`; os outros 4 usam o
  `graph`, dentro de 390 px.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`;
  `src/lib/entries/graphs/graphs.test.ts` — `T157 AC-2 entry %s has a diagram
  that fits 390 px`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, cópia do teste do dono em
  `~/.config/nvim/tests/`, mudando só os `#include`. `npm run lib:oracle --
  graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Guarda contra cópia:** os 6 passam sem exceção nova em `allowed.ts`.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Guarda contra cópia

Se um verbete passar do limiar da guarda (T145), a task para em
`blocked-owner`, com o trecho e a similaridade no *Log*. A sessão não reescreve
o código para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Matching em grafo geral, árvore de blocos e cortes, link-cut tree.
- Alterar os 6 verbetes que já existem no grupo.

## Files owned

- `src/lib/entries/graphs/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `graphs.test.ts`
- `src/lib/stress/graphs/*`: os estresses novos

## Subtasks (one commit each)

- [ ] spec — `docs(T157): specify more library graphs`
- [ ] tests — `test(T157): add failing tests for more library graphs`
- [ ] behaviour — `feat(T157): implement more library graphs`
- [ ] quality — `chore(T157): polish more library graphs`
- [ ] docs — `docs(T157): record more library graphs log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-22.** Nota criada a pedido do dono, na ampliação da biblioteca. O
  código vem de `~/.config/nvim/lib`.
- **2026-12-22.** Na lib de origem, os testes dos 6 passam (g++ `-O2`, sem
  sanitizers; o oráculo do popis os liga). Guarda, no
  código (o 2-SAT já com o SCC): HLD 38, centroid 0, pontes 0, 2-SAT 34,
  Hopcroft-Karp 54, min-cost flow 36; o limite é 100.
- **2026-12-23.** Execução em batch. UNATTENDED CHOICE: o SCC do `two-sat` é
  embutido por um auxiliar próprio em `src/lib/entries/graphs/`, à maneira de
  `with-point.ts`, reusando `scc.cpp` sem cópia.
