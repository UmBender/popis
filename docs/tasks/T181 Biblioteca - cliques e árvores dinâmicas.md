---
id: T181
title: Biblioteca - cliques e árvores dinâmicas
status: todo
branch: task/T181-library-graphs-8
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T181 Biblioteca - cliques e árvores dinâmicas

## Goal

A biblioteca ganha 5 verbetes: cliques maximais, clique máxima, saltos binários,
link-cut tree e histograma de distâncias.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `maximal-cliques` | `algorithm` | `maximalCliques(g, f)`: chama `f` uma vez por clique maximal, com `g` como vetor de `bitset`, em O(3^(n/3)) (Bron-Kerbosch com pivô) |
  | `maximum-clique` | `algorithm` | `maximumClique(g)`: os vértices de uma clique máxima, com corte por coloração, e `maximumIndependentSet(g)`, a clique máxima do complementar |
  | `binary-lifting` | `algorithm` | `BinaryLifting(par)`: `kth(v, k)`, `-1` se passa da raiz, `lca(u, v)` e `firstTrue(v, pred)`, o primeiro ancestral que cumpre um predicado monótono |
  | `link-cut-tree` | `structure` | `LinkCutTree<T, op, e>(n)`: `link(u, v)` e `cut(u, v)` (falso se inválido), `connected(u, v)`, `set(u, x)` e `query(u, v)` do caminho, com `op` não comutativa |
  | `tree-distance-histogram` | `algorithm` | `distanceHistogram(g)`: quantos pares não ordenados de vértices distintos há em cada distância, em `long long`, em O(n log² n) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T181 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `maximal-cliques`: maximal não é máxima; o número de cliques explode; para só a maior, use
    `maximum-clique`;
  - `maximum-clique`: tamanho prático de cerca de 150 vértices, menos em grafos densos; no
    bipartido, o conjunto independente sai do `hopcroft-karp`;
  - `binary-lifting`: aceita floresta e pais em qualquer ordem; O(n log n) de memória; para muitos
    LCAs, use `lca`; para caminhos, `hld`;
  - `link-cut-tree`: amortização; o agregado invertido; só caminhos, sem subárvores; se a árvore não
    muda, use `hld`;
  - `tree-distance-histogram`: centroides e convolução; subtrair os pares da mesma subárvore;
    precisão da FFT até n = 2e5; para uma distância só, não precisa de convolução.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T181 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T181 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `maximal-cliques`: contra todos os subconjuntos em até 12 vértices, com o grafo vazio e o
    completo;
  - `maximum-clique`: contra todos os subconjuntos em até 14 vértices, para as duas funções;
  - `binary-lifting`: contra a subida de pai em pai, em caminhos, estrelas e florestas;
  - `link-cut-tree`: contra uma floresta percorrida por DFS, com monoide não comutativo, cortes
    inválidos e reconexões;
  - `tree-distance-histogram`: contra uma BFS por vértice, em caminhos, estrelas e árvores
    aleatórias.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T181.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

`tree-distance-histogram` embute `centroid-decomposition` e `fft`.

Quem embute outro verbete importa o `.cpp` dele com `?raw`, como `two-sat` faz
com `scc`, sem copiar o código para o arquivo novo, e o template mostrado
compila sozinho, com uma só linha SPDX.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/graphs/index.ts`,
`src/lib/entries/graphs/outputs.ts` e `src/lib/entries/graphs/graphs.test.ts`
com as outras da fila `graphs` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T180`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T181.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T181): specify graph algorithms 8`
- [ ] tests — `test(T181): add failing tests for graph algorithms 8`
- [ ] behaviour — `feat(T181): implement graph algorithms 8`
- [ ] quality — `chore(T181): polish graph algorithms 8`
- [ ] docs — `docs(T181): record graph algorithms 8 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
