---
id: T197
title: Biblioteca - triangulação de Delaunay
status: review
branch: task/T197-library-geometry-8
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T197 Biblioteca - triangulação de Delaunay

## Goal

A biblioteca ganha 1 verbete: triangulação de Delaunay em O(n log n).

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `delaunay` | `algorithm` | `delaunay(ps)`: os triângulos anti-horários, por índice, da triangulação de pontos inteiros distintos, em O(n log n), e `delaunayEdges(ps)`, que vale também para pontos colineares |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  Assinaturas (as duas em `template <class T>`, depois de `struct Point`):

  - `vector<array<int, 3>> delaunay(const vector<Point<T>> &ps)`
  - `vector<pair<int, int>> delaunayEdges(const vector<Point<T>> &ps)`

  Contrato: `ps` tem pontos inteiros distintos, com `|x|, |y| ≤ 5·10⁸` (o teste
  do círculo cabe em `__int128`). `delaunay` devolve os triângulos anti-horários,
  em qualquer ordem, e `{}` se n < 3 ou se todos os pontos são colineares.
  `delaunayEdges` devolve cada aresta uma vez, com `u < v`; para pontos
  colineares, são as n − 1 arestas entre vizinhos na reta.

  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 1 linha a mais, e `T197 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `delaunay`: o círculo de cada triângulo fica vazio; `__int128` no teste; pontos cocirculares têm
    mais de uma resposta; a árvore geradora euclidiana está nas arestas.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T197 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T197 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `delaunay`: o círculo vazio de cada triângulo, a soma das áreas igual à do casco e a árvore
    geradora das arestas contra Prim, com grades, cocirculares e colineares.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T197.ts` (ADR-T163-1), no commit de comportamento.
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

Um verbete só, de propósito: é o algoritmo mais longo da lista. A versão O(n²)
do KACTL não ganha verbete próprio, porque esta a cobre.

### Ordem do trabalho

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/geometry/index.ts`,
`src/lib/entries/geometry/outputs.ts` e
`src/lib/entries/geometry/geometry.test.ts` com as outras da fila `geometry` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T196`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T197.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T197): specify library geometry 8`
- [x] tests — `test(T197): add failing tests for library geometry 8`
- [x] behaviour — `feat(T197): implement library geometry 8`
- [x] quality — `chore(T197): polish library geometry 8`
- [x] docs — `docs(T197): record library geometry 8 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-25.** Sem passo de modelos: os tipos das entradas vêm da T144.
  Falta: o commit de comportamento de `delaunay` (verbete, exemplo, estresse,
  saídas, `guard/pending/T197.ts`), qualidade e docs.
- **2026-12-25.** Qualidade: `npm run check` verde (416 arquivos, 7330 testes,
  2 pulados) e nada a refatorar. Com 400 mil pontos a triangulação leva menos
  de meio segundo, e a lista livre mantém a memória em O(n).
- **2026-12-25.** Entregue o verbete `delaunay`: divisão e conquista sobre
  semiarestas, com exemplo, tabela da junção, estresse, saídas e o id em
  `guard/pending/T197.ts`. Sem ADR novo e sem desvio do spec. Para o dono, na
  integração: `npm run lib:similarity` e conferir em 390 px a tabela do
  verbete.
