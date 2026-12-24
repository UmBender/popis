---
id: T177
title: Biblioteca - grafos, caminhos e estrutura
status: todo
branch: task/T177-library-graphs-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T177 Biblioteca - grafos, caminhos e estrutura

## Goal

A biblioteca ganha 5 verbetes: Floyd-Warshall, ciclo de média mínima, grafo
funcional, componentes do complementar e triângulos.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `floyd-warshall` | `algorithm` | `floydWarshall(d)`: matriz de distâncias em `long long`, com valores próprios para inalcançável e para alcançado por ciclo negativo, e a matriz do próximo vértice para recuperar o caminho |
  | `min-mean-cycle` | `algorithm` | `minMeanCycle(n, arestas)`: a menor média de peso de um ciclo dirigido, como fração reduzida em `optional<pair<long long, long long>>`, vazio se acíclico (Karp) |
  | `functional-graph` | `algorithm` | `FunctionalGraph(f)`: para cada vértice, o ciclo da componente, a distância até ele e a posição no ciclo; `cycles` lista os vértices de cada ciclo; `jump(v, k)` com `k` até 1e18 |
  | `complement-components` | `algorithm` | `complementComponents(g)`: as componentes conexas do grafo complementar, em O(n + m), sem construí-lo |
  | `triangles` | `algorithm` | `triangles(g, f)`: chama `f(u, v, w)` uma vez por triângulo de um grafo simples não dirigido, em O(m √m) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T177 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `floyd-warshall`: ordem dos laços; diagonal; propagação do ciclo negativo; com uma origem só,
    use `dijkstra` ou `bellman-ford`;
  - `min-mean-cycle`: peso total pela quantidade de arestas; O(n · m) e memória O(n · m); grafo
    desconexo; para ciclo negativo, use `bellman-ford`;
  - `functional-graph`: todo vértice tem grau de saída 1; laço é ciclo de tamanho 1; `jump` em O(log
    n) por saltos;
  - `complement-components`: amortização da lista de não visitados; grafo sem arestas e grafo
    completo; entrada simples e não dirigida;
  - `triangles`: orientar do grau menor para o maior; por que cada triângulo sai uma vez só;
    contagem em `long long`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T177 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T177 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `floyd-warshall`: contra Bellman-Ford de cada origem, com pesos negativos, ciclos e laços;
  - `min-mean-cycle`: contra a enumeração dos ciclos simples em grafos de até 7 vértices, com laços
    e pesos negativos;
  - `functional-graph`: contra a simulação passo a passo, inclusive permutações, laços e caudas
    longas;
  - `complement-components`: contra o complementar construído, em todos os grafos pequenos e em
    aleatórios;
  - `triangles`: contra os três laços, em grafos completos, bipartidos e aleatórios.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T177.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/graphs/index.ts`,
`src/lib/entries/graphs/outputs.ts` e `src/lib/entries/graphs/graphs.test.ts`
com as outras da fila `graphs` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, ela é a primeira da
sua fila e parte de `main`. Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/graphs/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/graphs/graphs.test.ts`: os testes do grupo
- `src/lib/stress/graphs/*`: os estresses novos
- `src/lib/guard/pending/T177.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T177): specify graph algorithms 4`
- [ ] tests — `test(T177): add failing tests for graph algorithms 4`
- [ ] behaviour — `feat(T177): implement graph algorithms 4`
- [ ] quality — `chore(T177): polish graph algorithms 4`
- [ ] docs — `docs(T177): record graph algorithms 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
