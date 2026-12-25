---
id: T179
title: Biblioteca - matching e coloração
status: review
branch: task/T179-library-graphs-6
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T179 Biblioteca - matching e coloração

## Goal

A biblioteca ganha 4 verbetes: matching bipartido por DFS, matching geral,
tamanho do matching geral por posto e coloração de arestas.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `kuhn` | `algorithm` | `kuhn(g, m)`: matching bipartido máximo por DFS, o tamanho e o par de cada vértice da direita, em O(V · E) |
  | `general-matching` | `algorithm` | `generalMatching(g)`: o par de cada vértice num matching máximo de um grafo qualquer, `-1` se livre, em O(V³) (blossom) |
  | `tutte-matching` | `algorithm` | `tutteMatchingSize(n, arestas)`: o tamanho do matching máximo de um grafo qualquer, por posto de uma matriz aleatória módulo primo, em O(n³) |
  | `edge-coloring` | `algorithm` | `edgeColoring(n, arestas)`: uma cor por aresta de um grafo simples, com no máximo Δ + 1 cores, em O(V · E) (Misra-Gries) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
Assinaturas exatas em C++ (fixadas no passo de spec):

- `kuhn`: `pair<int, vector<int>> kuhn(const vector<vector<int>>& g, int m)`, com `g[u]` os
  vizinhos à direita (`0..m-1`) do vértice `u` da esquerda; devolve o tamanho e `match`, de
  tamanho `m`, com o par à esquerda de cada vértice da direita ou `-1`.
- `general-matching`: `vector<int> generalMatching(const vector<vector<int>>& g)`, com `g` a
  lista de adjacência não dirigida (cada aresta nas duas listas).
- `tutte-matching`: `int tutteMatchingSize(int n, const vector<pair<int, int>>& edges)`, com
  seed fixa dentro da função; laços e arestas repetidas não mudam o resultado.
- `edge-coloring`: `vector<int> edgeColoring(int n, const vector<pair<int, int>>& edges)`,
  grafo simples (sem laços nem arestas repetidas); cores em `0..Δ`, na ordem de `edges`.

  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T179 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `kuhn`: o mais curto de digitar; começar com um guloso; para mais de 1e4 vértices, use
    `hopcroft-karp`;
  - `general-matching`: contração de ciclo ímpar; grafo bipartido não precisa disto; laços são
    ignorados;
  - `tutte-matching`: Monte Carlo: pode errar para menos, com chance de cerca de n / p; dá só o
    tamanho; para os pares, use `general-matching`;
  - `edge-coloring`: Vizing: Δ ou Δ + 1; o resultado não garante o mínimo; no bipartido bastam Δ
    cores.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T179 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T179 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `kuhn`: contra a busca exaustiva em grafos pequenos, com lado vazio e vértices isolados;
  - `general-matching`: contra a DP por máscara em até 12 vértices, com muitos ciclos ímpares;
    confere a validade em grafos maiores;
  - `tutte-matching`: contra a DP por máscara em até 12 vértices, com seed fixa;
  - `edge-coloring`: confere que arestas vizinhas têm cores diferentes e o limite de Δ + 1, em
    completos, ciclos ímpares e aleatórios.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T179.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/graphs/index.ts`,
`src/lib/entries/graphs/outputs.ts` e `src/lib/entries/graphs/graphs.test.ts`
com as outras da fila `graphs` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T178`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T179.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T179): specify graph algorithms 6`
- [x] tests — `test(T179): add failing tests for graph algorithms 6`
- [x] behaviour — `feat(T179): implement graph algorithms 6`
- [x] quality — `chore(T179): polish graph algorithms 6`
- [x] docs — `docs(T179): record graph algorithms 6 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** UNATTENDED CHOICE: a seed de `tutte-matching` fica fixa dentro da função (o
  contrato `tutteMatchingSize(n, arestas)` não muda), e `edge-coloring` devolve as cores a
  partir de 0.
- **2026-12-24.** Sem passo de modelos: os tipos vêm da T144. Fase 1 termina nos testes (26 falham
  por verbete ausente). Falta, um commit por verbete: `kuhn`, `general-matching`,
  `tutte-matching`, `edge-coloring`.
- **2026-12-24.** Comportamento em dois commits: `kuhn` sozinho e os outros três juntos.
  `npm run lib:oracle -- graphs` verde; nenhum teste da fase 1 foi alterado.
- **2026-12-24.** UNATTENDED CHOICE: `edge-coloring` e `tutte-matching` ficam sem `verify`. O juiz
  de coloração bipartida exige Δ cores e o de matching geral pede os pares, então os dois
  verbetes não passariam neles.
- **2026-12-24.** Na qualidade, `npm run check` verde (7281 testes, 2 pulados) e cobertura de
  100% nos arquivos `.ts` novos. Nenhuma tela mudou: sem E2E. A similaridade fica para a
  integração (`src/lib/guard/pending/T179.ts`).
- **2026-12-24.** Conferência manual: abrir os 4 verbetes e ver os diagramas de `kuhn` e
  `general-matching`.
