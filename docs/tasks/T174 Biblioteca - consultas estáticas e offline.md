---
id: T174
title: Biblioteca - consultas estáticas e offline
status: review
branch: task/T174-library-structures-5
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T174 Biblioteca - consultas estáticas e offline

## Goal

A biblioteca ganha 5 verbetes: soma de prefixos 2D, máximo de sufixo dinâmico,
BIT 2D offline, árvore cartesiana e trie de XOR.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `structures`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `prefix-sum-2d` | `structure` | `PrefixSum2D<T>(a)`: `sum(x1, y1, x2, y2)` em `[x1, x2) × [y1, y2)`, O(1) depois de O(h · w) |
  | `suffix-max` | `structure` | `SuffixMax<K, V>`: `add(k, v)` e `query(k)`, o maior valor com chave maior ou igual a `k`, em `optional<V>` |
  | `fenwick-2d-offline` | `structure` | `OfflineFenwick2D<T>(pontos)`: recebe antes todos os pontos que serão atualizados; `add(x, y, v)`, `sum(x, y)` das coordenadas menores que `x` e `y`, e `sum(x1, y1, x2, y2)` |
  | `cartesian-tree` | `structure` | `cartesianTree(a, cmp)`: o pai de cada índice, `-1` na raiz, em O(n); em empate, o índice menor fica acima |
  | `xor-trie` | `structure` | `XorTrie<B = 30>`: multiconjunto de inteiros em `[0, 2^B)`: `insert(x)`, `erase(x)` (falso se não há), `size()`, `minXor(x)`, `maxXor(x)`, `kth(x, k)` (o `k`-ésimo menor valor de XOR com `x`) e `countLess(x, y)` (quantos têm XOR com `x` menor que `y`) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. Assinaturas em C++:

  - `template <class T> struct PrefixSum2D`:
    `PrefixSum2D(const vector<vector<T>> &a)`, `a[x][y]` com linhas do mesmo
    tamanho, e `T sum(int x1, int y1, int x2, int y2) const`;
  - `template <class K, class V> struct SuffixMax`: `void add(K k, V v)` e
    `optional<V> query(K k) const`;
  - `template <class T> struct OfflineFenwick2D`:
    `OfflineFenwick2D(const vector<pair<long long, long long>> &pts)`,
    `void add(long long x, long long y, T v)`,
    `T sum(long long x, long long y) const` e
    `T sum(long long x1, long long y1, long long x2, long long y2) const`;
  - `template <class T, class Cmp = less<T>>`
    `vector<int> cartesianTree(const vector<T> &a, Cmp cmp = Cmp())`;
  - `template <int B = 30> struct XorTrie`, com chaves `long long` e `B` de 1 a
    63: `void insert(long long x)`, `bool erase(long long x)`, `int size() const`,
    `long long minXor(long long x) const`, `long long maxXor(long long x) const`,
    `long long kth(long long x, int k) const` (`k` a partir de 0) e
    `int countLess(long long x, long long y) const` (`y ≥ 0`; com `y ≥ 2^B`
    devolve `size()`).

  `minXor` e `maxXor` pedem o multiconjunto não vazio, e `kth` pede
  `0 ≤ k < size()`.
  *Teste:* `src/lib/outputs.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T174 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `prefix-sum-2d`: a inclusão e exclusão dos quatro cantos; matriz vazia; com atualizações, use
    `fenwick-2d`;
  - `suffix-max`: fronteira de Pareto num `map`; amortização das remoções; para prefixo, negue a
    chave; para intervalo qualquer, use `segtree`;
  - `fenwick-2d-offline`: coordenadas até 1e9 com memória O(n log n); atualizar ponto não registrado
    é erro de uso; em grade pequena, use `fenwick-2d`;
  - `cartesian-tree`: equivalência entre mínimo de intervalo e LCA; empates; vetor vazio; para só
    consultar o mínimo, use `sparse-table`;
  - `xor-trie`: XOR de um par; já o XOR de um subconjunto é `xor-basis`; memória B · n; `B = 63`
    para `long long`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/outputs.test.ts` —
  `T174 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T174 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/structures/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `prefix-sum-2d`: contra a soma direta de todos os retângulos de matrizes pequenas, inclusive
    vazios;
  - `suffix-max`: contra a varredura de todos os pares, com chaves e valores repetidos;
  - `fenwick-2d-offline`: contra um `map` de pontos, com coordenadas negativas, repetidas e
    consultas fora dos pontos;
  - `cartesian-tree`: contra a construção recursiva pelo mínimo do intervalo, com muitos empates;
  - `xor-trie`: contra um `multiset` percorrido inteiro, com repetidos, remoções e `B = 1`.

  `npm run lib:oracle -- structures` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T174.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/structures/index.ts`,
`src/lib/entries/structures/outputs.ts` e `src/lib/outputs.test.ts` com as
outras da fila `structures` de [[Cobertura da biblioteca - KACTL e notebook]].
No batch, esta task parte de `after:T173`, a anterior da mesma fila (se ela for
cortada, da que vier antes). Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/structures/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/outputs.test.ts`: os testes do grupo
- `src/lib/stress/structures/*`: os estresses novos
- `src/lib/guard/pending/T174.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T174): specify library structures 5`
- [x] tests — `test(T174): add failing tests for library structures 5`
- [x] behaviour — `feat(T174): implement library structures 5`
- [x] quality — `chore(T174): polish library structures 5`
- [x] docs — `docs(T174): record library structures 5 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Sem passo de modelos (os tipos vêm da T144). Fase 1 pronta:
  spec e testes vermelhos (28 falhas em `src/lib/outputs.test.ts`, todas pela
  falta dos 5 verbetes). Falta, a partir do passo 5: `prefix-sum-2d`,
  `suffix-max`, `fenwick-2d-offline`, `cartesian-tree`, `xor-trie`.
- **2026-12-25.** O batch parou a task porque a sessão criou a branch
  `task/T174-library-queries`, e não a do campo `branch` desta nota. Os três
  commits foram recriados em `task/T174-library-structures-5`, a partir da `main`
  já com a T173. A próxima sessão continua do passo 5 nesta branch, que já
  existe. No batch, a base passa a ser `main`.
- **2026-12-25.** Qualidade: `npm run check` verde (416 arquivos, 7916 testes
  passam, 2 pulados) e cobertura de 100% em `src/lib/entries/structures` e
  `src/lib/guard/pending`. Nada no código precisou mudar neste passo, e nenhum
  limiar mudou. Nenhuma tela mudou, então não houve E2E.
- **2026-12-25.** Comportamento pronto: os 5 verbetes, num commit, com os
  estresses (cada um em cerca de 1 s ou menos) e as saídas gravadas por
  `npm run lib:oracle -- structures`. Os ids estão em
  `src/lib/guard/pending/T174.ts`. Sem desvios do spec nem de *Files owned*, e
  sem ADR novo. Status para `review`.
- **2026-12-25.** Conferências para o dono: `npm run lib:similarity` na
  integração; textos e diagramas dos 5 verbetes em Referência → Biblioteca a
  390 px. Nenhum dos verbetes tem link `verify`.
