---
id: T182
title: Biblioteca - árvores
status: review
branch: task/T182-library-graphs-9
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T182 Biblioteca - árvores

## Goal

A biblioteca ganha 5 verbetes: diâmetro, matching em árvore, DP para todas as
raízes, árvore de reconstrução de Kruskal e isomorfismo.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `graphs`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `tree-diameter` | `algorithm` | `treeDiameter(g)`: o comprimento em `long long` e os vértices de um caminho máximo, com pesos não negativos |
  | `tree-matching` | `algorithm` | `treeMatching(g)`: o par de cada vértice num matching máximo de uma floresta, `-1` se livre, em O(n) |
  | `reroot-dp` | `algorithm` | `reroot<T>(g, merge, e, addVertex, addEdge)`: a resposta da DP para cada vértice como raiz, em O(n) |
  | `kruskal-tree` | `algorithm` | `KruskalTree(n, arestas)`: a árvore de reconstrução, com pai, filhos, peso e número de folhas de cada nó, e o peso da árvore geradora mínima |
  | `tree-isomorphism` | `algorithm` | `TreeIsomorphism`: `classify(g, raiz)` dá a classe de cada subárvore enraizada, comparável entre árvores da mesma instância, e `isomorphic(g, h)` para árvores sem raiz |

  Assinaturas em C++:

  ```cpp
  pair<long long, vector<int>> treeDiameter(const vector<vector<pair<int, long long>>> &g);

  vector<int> treeMatching(const vector<vector<int>> &g);

  template <class T, class Merge, class AddVertex, class AddEdge>
  vector<T> reroot(const vector<vector<int>> &g, Merge merge, const T &e,
                   AddVertex addVertex, AddEdge addEdge);

  struct KruskalTree {
      vector<int> par, leaves;
      vector<array<int, 2>> child;
      vector<long long> weight;
      long long total;
      KruskalTree(int n, const vector<tuple<int, int, long long>> &edges);
  };

  struct TreeIsomorphism {
      vector<int> classify(const vector<vector<int>> &g, int root);
      bool isomorphic(const vector<vector<int>> &g, const vector<vector<int>> &h);
  };
  ```

  - `g` é sempre simétrico, sem laços nem arestas repetidas.
  - `treeDiameter`: `g` é uma árvore; o caminho vem em ordem, de uma ponta à
    outra. Sem vértices: `{0, {}}`; um vértice: `{0, {0}}`.
  - `treeMatching` e `reroot` aceitam floresta. Em `reroot`, a DP de `v` vindo
    de `p` é `addVertex(acc, v)`, com `acc` igual a `e` combinado por
    `merge(acc, addEdge(dp(u, v), v, u))` para cada vizinho `u != p`, na ordem
    de `g[v]`; a resposta de `v` usa todos os vizinhos.
  - `KruskalTree`: os nós `0..n-1` são as folhas (os vértices) e os internos
    vêm depois, em ordem não decrescente de peso. `par` é `-1` nas raízes;
    `child` é `{-1, -1}` e `weight` é 0 nas folhas; `total` é o peso da floresta
    geradora mínima. Laços são ignorados.
  - `classify` devolve a classe de cada vértice (`-1` se `root` não o alcança);
    classes iguais, na mesma instância, são subárvores isomorfas. `isomorphic`
    compara duas árvores; duas árvores vazias são isomorfas.

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/graphs/graphs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T182 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `tree-diameter`: duas buscas; com peso negativo as duas buscas falham e é preciso DP; árvore de
    um vértice;
  - `tree-matching`: guloso das folhas para cima; por que é ótimo; com pesos precisa de DP; em grafo
    qualquer, use `general-matching`;
  - `reroot-dp`: prefixos e sufixos dos filhos, sem precisar de inversa; `merge` associativa; soma e
    máximo das distâncias como exemplo;
  - `kruskal-tree`: o peso do LCA é o menor limiar que liga duas folhas; grafo desconexo vira
    floresta; vértices alcançáveis com peso até `x`;
  - `tree-isomorphism`: classe exata, sem hash; árvore sem raiz pelos centros, que podem ser dois;
    recursão em árvore funda.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/graphs/graphs.test.ts` —
  `T182 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T182 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/graphs/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `tree-diameter`: contra todos os pares, com pesos 0 e árvores de 1 e 2 vértices;
  - `tree-matching`: contra a DP por máscara em até 14 vértices, em florestas;
  - `reroot-dp`: contra uma DFS por raiz, com soma de distâncias, altura e um hash da árvore;
  - `kruskal-tree`: contra o caminho minimax de Floyd-Warshall e contra o peso mínimo por força
    bruta, com pesos iguais;
  - `tree-isomorphism`: contra todas as permutações em até 7 vértices, com e sem raiz.

  `npm run lib:oracle -- graphs` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T182.ts` (ADR-T163-1), no commit de comportamento.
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
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T181`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T182.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T182): specify graph algorithms 9`
- [x] tests — `test(T182): add failing tests for graph algorithms 9`
- [x] behaviour — `feat(T182): implement graph algorithms 9`
- [x] quality — `chore(T182): polish graph algorithms 9`
- [x] docs — `docs(T182): record graph algorithms 9 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** UNATTENDED CHOICE: `treeMatching` e `reroot` aceitam
  floresta; `treeDiameter` pede árvore; na árvore de Kruskal as folhas têm peso
  0 e os laços são ignorados.
- **2026-12-25.** Sem passo de modelos (os tipos vêm da T144). Falta, na ordem:
  `tree-diameter`, `tree-matching`, `reroot-dp`, `kruskal-tree`,
  `tree-isomorphism`, e depois qualidade e docs.
- **2026-12-25.** Os 5 verbetes, os 5 estresses e `pending/T182.ts` entraram num
  commit; `npm run lib:oracle -- graphs` e `npm run check` verdes. Nenhum ADR
  novo e nenhum desvio do spec. A cobertura dos `.ts` novos é total; nenhuma
  tela mudou, então o E2E não rodou.
  Conferência manual: os 5 diagramas na página Referência > Biblioteca (no
  celular, 390 px). Na integração: `npm run lib:similarity`.
