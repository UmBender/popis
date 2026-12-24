---
id: T165
title: Biblioteca - grafos, segunda ampliação
status: review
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
  Assinaturas:

  - `BellmanFord bellmanFord(int n, const vector<array<long long, 3>> &edges, int s)`, arestas
    `{u, v, peso}`; campos `dist` e `par` (vértice pai; `-1` na origem e nos inalcançáveis; sem
    garantia nos vértices de ciclo negativo). `dist` vale `LLONG_MAX` se inalcançável e
    `LLONG_MIN` se alcançado por ciclo negativo.
  - `vector<int> eulerianWalk(int n, const vector<pair<int, int>> &edges, bool directed, int start)`:
    o passeio começa em `start` (fechado ou aberto); sem arestas, devolve vazio.
  - `BlockCutTree(const vector<vector<int>> &g)`, lista de adjacência; campos `cut`
    (articulação ou não), `blocks` (vértices de cada bloco), `tree` (nós `0..B-1` são os blocos,
    os demais as articulações) e `id` (nó da árvore de cada vértice: o da articulação, ou o do
    único bloco).
  - `pair<long long, vector<int>> hungarian(const vector<vector<long long>> &a)`; sem linhas,
    `{0, {}}`.
  - `pair<vector<int>, vector<int>> virtualTree(vector<int> vs, const vector<int> &tin, F lca)`:
    vértices em ordem de `tin` e o vértice pai de cada um (`-1` na raiz); repetidos em `vs`
    contam uma vez; `vs` vazio devolve vazio.

  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — `graphs hold the seventeen entries in page
  order`, `T165 AC-1 entry %s defines its template` e `T165 AC-1 virtual-tree template embeds
  no lca`.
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
  `T165 AC-2 entry %s has a visual that fits 390 px` (a largura vale só para diagramas),
  `T165 AC-2 entry %s is complete for its archetype` e `T165 AC-2 entry %s text covers %s`.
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

- [x] spec — `docs(T165): specify more graph algorithms`
- [x] tests — `test(T165): add failing tests for more graph algorithms`
- [x] behaviour — `feat(T165): implement more graph algorithms`
- [x] quality — `chore(T165): polish more graph algorithms`
- [x] docs — `docs(T165): record more graph algorithms log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-24.** UNATTENDED CHOICE: assinaturas do AC-1 (sentinelas `LLONG_MAX`/`LLONG_MIN` no
  Bellman-Ford; `start` obrigatório no caminho euleriano; `id` da árvore bloco-corte; pai como
  vértice na árvore virtual).
- **2026-12-24.** Passo 4 (modelos) sem código: os tipos dos verbetes vêm da T144. Fase 1
  encerrada; os 28 casos novos de `graphs.test.ts` falham pela ausência dos verbetes e o
  typecheck passa. Próximo passo: comportamento (5).
- **2026-12-24.** Passo 5 em três commits: Bellman-Ford e caminho euleriano; árvore bloco-corte e
  árvore virtual; húngaro. Os cinco ids estão em `src/lib/guard/pending/T165.ts`.
  `npm run lib:oracle -- graphs` verde.
- **2026-12-24.** Passo 6: `npm run check` verde (414 arquivos, 7110 testes, 2 pulados);
  cobertura dos arquivos `.ts` novos em 100%. O único ajuste depois do `check` foi uma frase do
  contrato do `bellman-ford`, com formato e testes da biblioteca rodados de novo. Sem E2E: nenhuma
  tela mudou. Nenhum ADR novo.
- **2026-12-24.** Desvio da ordem sugerida no *Spec*: a árvore virtual saiu junto da árvore
  bloco-corte, e o húngaro por último. O exemplo e o estresse da árvore virtual usam um LCA
  ingênuo, sem o verbete `lca`.
- **Manual checks** (para o dono): `npm run lib:similarity` na integração; textos e diagramas em
  Referência → Biblioteca; os links `verify` de `eulerian-walk`, `block-cut-tree` e `hungarian`
  foram escritos de memória e não foram abertos.
