---
id: T196
title: Biblioteca - varreduras, árvore k-d e faces
status: review
branch: task/T196-library-geometry-7
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T196 Biblioteca - varreduras, árvore k-d e faces

## Goal

A biblioteca ganha 4 verbetes: união de retângulos, árvore geradora de
Manhattan, árvore k-d e faces de grafo planar.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `rectangle-union` | `algorithm` | `rectangleUnionArea(rs)`: a área da união de retângulos `[x1, x2) × [y1, y2)` em `__int128`, em O(n log n) |
  | `manhattan-mst` | `algorithm` | `manhattanMst(ps)`: o peso e as arestas da árvore geradora mínima com distância `\|dx\| + \|dy\|`, em O(n log n) |
  | `kd-tree` | `structure` | `KdTree(ps)`: `nearest(p)`, o índice e a distância ao quadrado do ponto mais próximo, e `nearest(p, i)`, sem contar o índice `i` |
  | `planar-faces` | `algorithm` | `planarFaces(ps, g)`: o contorno de cada face de um grafo planar simples e conexo, desenhado sem cruzamentos, com a face externa |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  Assinaturas (todas com `template <class T>` e o `Point<T>` embutido; `T` inteiro):

  - `__int128 rectangleUnionArea(const vector<pair<Point<T>, Point<T>>> &rs)`: cada par é
    `{(x1, y1), (x2, y2)}`; com `x1 ≥ x2` ou `y1 ≥ y2` o retângulo é vazio e vale 0.
    Coordenadas até 1e18 em módulo; lista vazia dá 0.
  - `pair<long long, vector<pair<int, int>>> manhattanMst(const vector<Point<T>> &ps)`:
    o peso e as `n − 1` arestas, por índices de `ps`; `n ≤ 1` dá `{0, {}}`; pontos
    repetidos se ligam com peso 0. Coordenadas até 1e9 em módulo.
  - `template <class T> struct KdTree`, construído com `vector<Point<T>>` (qualquer `n`):
    `pair<int, long long> nearest(Point<T> p, int skip = -1) const` devolve um índice de
    distância mínima a `p` e a distância ao quadrado, sem contar o índice `skip`; sem
    ponto que conte, `{-1, LLONG_MAX}`. Coordenadas (pontos e consultas) até 1e9 em
    módulo.
  - `vector<vector<int>> planarFaces(const vector<Point<T>> &ps, const vector<vector<int>> &g)`:
    `g` são as listas de adjacência (cada aresta nas duas), em qualquer ordem. Cada face
    é o ciclo dos vértices na ordem do contorno, sem repetir o primeiro no fim; cada
    meia-aresta aparece uma vez só. Faces internas saem anti-horárias (área positiva); a
    externa é a única com área ≤ 0 (zero numa árvore). Pontes e folhas repetem vértices
    no contorno. `n = 0` dá `{}` e `n = 1` dá `{{0}}`. Pontos distintos, coordenadas até
    1e9 em módulo.

  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T196 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `rectangle-union`: varredura com contagem de cobertura na segment tree; por que não precisa de
    `push`; retângulo vazio e repetido;
  - `manhattan-mst`: no máximo 4n arestas candidatas; os oito octantes; pontos repetidos; para a
    distância euclidiana, use `delaunay`;
  - `kd-tree`: O(log n) esperado e O(n) no pior caso; pontos num círculo; para o par mais próximo de
    todos, use `closest-pair`;
  - `planar-faces`: ordenar vizinhos por ângulo; Euler: V − E + F = 2; grafo desconexo é tratado por
    componente; árvore tem uma face só; a face externa tem área com sinal contrário.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T196 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T196 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `rectangle-union`: contra a pintura de uma grade pequena, com encostados, contidos e vazios;
  - `manhattan-mst`: contra Prim em todos os pares, com repetidos e pontos alinhados;
  - `kd-tree`: contra a varredura, com repetidos, alinhados e consultas longe dos pontos;
  - `planar-faces`: a fórmula de Euler, cada meia-aresta uma vez só e a soma das áreas igual a zero,
    em triangulações aleatórias com arestas removidas sem desconectar.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T196.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

### Dependências e cuidados

Todos embutem o `Point` por `src/lib/entries/with-point.ts`, com uma só linha
SPDX. Por isso a similaridade deve passar do limite na integração, como em
`convex-hull`.

### Ordem do trabalho

O comportamento pode sair em até 3 commits, com a lista do que falta no *Log*.

Esta task divide `src/lib/entries/geometry/index.ts`,
`src/lib/entries/geometry/outputs.ts` e
`src/lib/entries/geometry/geometry.test.ts` com as outras da fila `geometry` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T195`, a anterior da mesma fila (se ela for cortada, da que vier antes).
Não é dependência de código: por isso `depends_on` fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/geometry/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/geometry/geometry.test.ts`: os testes do grupo
- `src/lib/stress/geometry/*`: os estresses novos
- `src/lib/guard/pending/T196.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T196): specify library geometry 7`
- [x] tests — `test(T196): add failing tests for library geometry 7`
- [x] behaviour — `feat(T196): implement library geometry 7`
- [x] quality — `chore(T196): polish library geometry 7`
- [x] docs — `docs(T196): record library geometry 7 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** Sem passo de modelos: os tipos vêm da T144. Fase 1 encerrada com os testes
  vermelhos (falhas em `geometry.test.ts` todas por verbete ausente; typecheck verde). Falta, na
  ordem: `rectangle-union`, `manhattan-mst`, `kd-tree`, `planar-faces` (cada um com `.cpp`,
  exemplo, `.ts`, estresse, `index.ts`, `guard/pending/T196.ts` e oráculo).
- **2026-12-25.** Os 4 verbetes, os estresses, os ids em `guard/pending/T196.ts` e as saídas do
  oráculo entraram num só commit de comportamento. O passo de qualidade só formatou os `.ts`
  (Prettier). `npm run check` verde (416 arquivos, 7324 testes, 2 pulados) e cobertura de 100% nos
  `.ts` do grupo. Sem E2E: nenhuma tela mudou. Sem ADR novo.
- **2026-12-25.** Escolhas de implementação: `manhattan-mst` usa uma Fenwick por octante; a árvore
  k-d guarda a caixa de cada subárvore e corta o lado mais largo, o que também poda pontos
  repetidos.
- **2026-12-25.** Checagens manuais: a similaridade dos 4 verbetes na integração
  (`npm run lib:similarity`, ADR-T163-1) e a aparência dos verbetes em 390 px.
