---
id: T177
title: Biblioteca - grafos, caminhos e estrutura
status: review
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

  **Assinaturas** (fixadas no passo de spec):

  ```cpp
  // floyd-warshall
  constexpr long long FW_INF = LLONG_MAX, FW_NEG_INF = LLONG_MIN;
  struct AllPairs {
      vector<vector<long long>> dist;  // FW_INF, FW_NEG_INF ou o menor peso
      vector<vector<int>> next;        // vértice seguinte a u no caminho até v
      vector<int> path(int u, int v) const;  // u..v; vazio se a distância não é finita
  };
  AllPairs floydWarshall(vector<vector<long long>> d);

  // min-mean-cycle: aresta (u, v, peso); resposta {p, q} reduzida, com q > 0
  optional<pair<long long, long long>> minMeanCycle(int n, const vector<tuple<int, int, long long>> &edges);

  // functional-graph
  struct FunctionalGraph {
      vector<vector<int>> cycles;  // cycles[c], na ordem de f
      vector<int> cyc, dist, pos;  // ciclo de v, passos até ele, posição de entrada
      FunctionalGraph(const vector<int> &f);
      int jump(int v, long long k) const;  // f aplicada k vezes, 0 <= k <= 1e18
  };

  // complement-components
  vector<vector<int>> complementComponents(const vector<vector<int>> &g);

  // triangles
  template <class F> void triangles(const vector<vector<int>> &g, F &&f);
  ```

  - `floydWarshall`: `d` é n × n, `d[u][v]` é o menor peso de u a v ou `FW_INF`
    sem aresta; a diagonal de entrada guarda os laços (vale `min(0, d[u][u])`).
    `n · |peso| ≤ 10¹⁸`. `dist[u][v]` é `FW_NEG_INF` quando algum passeio de u a
    v passa por um ciclo negativo. `path(u, u)` com distância finita é `{u}`.
  - `minMeanCycle`: laços e arestas paralelas valem; `n · |peso| ≤ 10¹⁸`; a
    média 0 sai como `{0, 1}`.
  - `FunctionalGraph`: `pos[v]` é o índice em `cycles[cyc[v]]` do primeiro
    vértice do ciclo que v alcança. A ordem dos ciclos e o começo de cada um são
    livres.
  - `complementComponents`: `g` simples e não dirigido (cada aresta nas duas
    listas). Componentes em ordem do menor vértice, que abre a sua lista; a ordem
    do resto é livre.
  - `triangles`: `g` como acima. A ordem das chamadas e a de u, v, w são livres.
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

- [x] spec — `docs(T177): specify graph algorithms 4`
- [x] tests — `test(T177): add failing tests for graph algorithms 4`
- [x] behaviour — `feat(T177): implement graph algorithms 4`
- [x] quality — `chore(T177): polish graph algorithms 4`
- [x] docs — `docs(T177): record graph algorithms 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Sem passo de modelos (os tipos vêm da T144). A fase 1
  termina aqui: 38 testes novos falham porque os 5 verbetes não existem. Falta:
  `floyd-warshall`, `min-mean-cycle`, `functional-graph`,
  `complement-components`, `triangles` (cada um com `.cpp`, exemplo, `.ts`,
  estresse, registro em `index.ts`, id em `guard/pending/T177.ts` e oráculo).
- **2026-12-24.** Os 5 verbetes entraram no grupo `graphs`, com estresse, saída
  gravada e id em `guard/pending/T177.ts`, em um único commit de comportamento.
  No passo de qualidade, só foram renomeadas duas variáveis locais que
  escondiam `std::floor` e `std::less`.
- **2026-12-24.** UNATTENDED CHOICE: o AC-2 pede no texto de `min-mean-cycle`
  "O(n · m) e memória O(n · m)", mas a tabela de Karp usada é O(n²). O verbete
  diz o valor exato, O(n · (n + m)) de tempo e O(n²) de memória, e que os dois
  ficam dentro de O(n · m) quando m ≥ n.
- **2026-12-24.** Verificação: `npm run check` verde (416 arquivos, 7222
  testes, 2 pulados por condição já existente), `npm run test:e2e -- library`
  verde (2 testes) e 100% das linhas de `src/lib/entries/graphs/*.ts`.
- **Verificação manual (dono):** abrir os 5 verbetes em 390 px e conferir os
  diagramas (setas e rótulos das arestas dos três grafos dirigidos). Na
  integração, `npm run lib:similarity` para os ids pendentes (ADR-T163-1).
