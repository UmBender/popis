---
id: T165
title: Biblioteca - grafos, segunda ampliação
status: todo
branch: task/T165-library-graphs-3
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T165 Biblioteca - grafos, segunda ampliação

## Goal

A biblioteca ganha 5 verbetes de grafos e árvores: Bellman-Ford, caminho
euleriano, block-cut tree, algoritmo húngaro e árvore virtual.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `min-cost-flow`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `bellman-ford` | `algorithm` | `bellmanFord(n, edges, s)`: distâncias em `long long`, com valores próprios para inalcançável e para alcançado por ciclo negativo, e o pai de cada vértice |
  | `eulerian-walk` | `algorithm` | `eulerianWalk(n, edges, directed, start)`: os índices das arestas na ordem do passeio que usa todas, ou vazio se não existe |
  | `block-cut-tree` | `algorithm` | `BlockCutTree(g)`: articulações, blocos e a árvore bloco-corte, para grafo simples não direcionado, desconexo ou não |
  | `hungarian` | `algorithm` | `hungarian(a)`: custo mínimo em `long long` e a coluna de cada linha, com `n ≤ m` |
  | `virtual-tree` | `algorithm` | `virtualTree(vs, tin, lca)`: os vértices da árvore comprimida e o pai de cada um; recebe `tin` e uma função `lca(u, v)`, sem embutir o verbete `lca` |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada e com 5 linhas a
  mais, e `T165 AC-1 entry %s defines its template`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `bellman-ford`: ciclo negativo só importa se é alcançável; sem peso negativo, use `dijkstra`;
  - `eulerian-walk`: grau e conexidade das arestas; vértice isolado não atrapalha; grafo sem arestas;
  - `block-cut-tree`: vértice de corte não é ponte: para arestas, use `bridges`; vértice isolado forma um bloco;
  - `hungarian`: para máximo, negue os custos; com `n > m`, transponha; sem custos, use `hopcroft-karp`;
  - `virtual-tree`: soma dos `k` limitada; a aresta comprimida vale a diferença de profundidade; exemplo com o verbete `lca` ou um LCA ingênuo.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T165 AC-2 entry %s has a visual that fits 390 px` (só para diagramas).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `bellman-ford`: contra Floyd-Warshall em grafos pequenos com pesos negativos e ciclos;
  - `eulerian-walk`: valida o passeio, e a existência contra busca exaustiva, com laços e arestas paralelas;
  - `block-cut-tree`: articulações contra a remoção de cada vértice; blocos contra a definição;
  - `hungarian`: contra todas as permutações até 7 linhas, com custos negativos e `n < m`;
  - `virtual-tree`: ancestrais e distâncias contra a árvore original.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `bellman-ford`, `eulerian-walk`, `block-cut-tree`, `hungarian`, `virtual-tree` entram em
  `src/lib/guard/pending/T165.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits (caminhos; blocos e árvore virtual;
húngaro), com a lista do que falta no *Log*. Diagramas de árvore com 7 nós
passaram de 390 px na T157: use até 5 vértices por nível de largura.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.

## Files owned

- `src/lib/entries/graphs/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `graphs.test.ts`
- `src/lib/stress/graphs/*`: os estresses novos
- `src/lib/guard/pending/T165.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T165): specify more graph algorithms`
- [ ] tests — `test(T165): add failing tests for more graph algorithms`
- [ ] behaviour — `feat(T165): implement more graph algorithms`
- [ ] quality — `chore(T165): polish more graph algorithms`
- [ ] docs — `docs(T165): record more graph algorithms log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
