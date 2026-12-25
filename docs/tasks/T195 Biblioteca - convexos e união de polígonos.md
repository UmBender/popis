---
id: T195
title: Biblioteca - convexos e união de polígonos
status: review
branch: task/T195-library-geometry-6
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T195 Biblioteca - convexos e união de polígonos

## Goal

A biblioteca ganha 4 verbetes: interseção de semiplanos, soma de Minkowski, reta
contra casco e área da união de polígonos.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: alta.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `halfplane-intersection` | `algorithm` | `halfplaneIntersection(hs, b)`: o polígono anti-horário dos pontos à esquerda de todas as retas orientadas, dentro da caixa `[−b, b]²`, vazio se sem área, em O(n log n) |
  | `minkowski-sum` | `algorithm` | `minkowskiSum(a, b)`: a soma de dois convexos anti-horários, em O(n + m), exata em inteiros |
  | `line-hull-intersection` | `algorithm` | `LineHull(hull)`: `extreme(dir)`, o vértice mais distante numa direção, e `intersect(a, b)`, as arestas ou vértices que a reta corta, em O(log n) |
  | `polygon-union` | `algorithm` | `polygonUnionArea(ps)`: a área da união de vários polígonos simples, em O(n²) no total de vértices |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  Assinaturas (todas com `template <class T>` e o `Point<T>` embutido):

  - `vector<Point<double>> halfplaneIntersection(const vector<pair<Point<T>, Point<T>>> &hs, double b)`:
    cada semiplano é a reta orientada `first → second` (pontos distintos) e o lado
    esquerdo dela. Saída anti-horária, sem vértices repetidos nem colineares; vazia se a
    área é zero.
  - `vector<Point<T>> minkowskiSum(const vector<Point<T>> &a, const vector<Point<T>> &b)`:
    `a` e `b` anti-horários, estritamente convexos, de qualquer tamanho, a partir de
    qualquer vértice; 1 e 2 vértices valem (ponto e segmento). Saída anti-horária a partir
    do menor ponto (`x`, depois `y`), sem vértices repetidos nem colineares; um operando
    vazio dá vazio.
  - `template <class T> struct LineHull`, construído com o casco (`vector<Point<T>>`,
    anti-horário, estritamente convexo, `n ≥ 3`):
    - `int extreme(Point<T> dir) const`: o índice de um vértice de maior produto escalar
      com `dir ≠ 0`;
    - `vector<pair<int, int>> intersect(Point<T> a, Point<T> b) const`, para a reta por
      `a ≠ b` (não o segmento). Um corte `{i, i}` é o vértice `i`; `{i, (i + 1) % n}` é a
      aresta que sai de `i`. Fora do casco: `{}`. Só toca o vértice `i`: `{{i, i}}`.
      Contém a aresta de `i`: `{{i, (i + 1) % n}}`. Atravessa: dois cortes, o de entrada
      e o de saída no sentido `a → b`, cada um o vértice exato ou a aresta cortada no
      interior.
  - `double polygonUnionArea(const vector<vector<Point<T>>> &ps)`: polígonos simples em
    qualquer orientação (a função orienta cada um), com área não nula; lista vazia dá 0.

  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 4 linhas a mais, e `T195 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `halfplane-intersection`: a caixa evita a região ilimitada; paralelas do mesmo sentido e
    opostas; área zero volta como vazio; maior círculo inscrito por busca binária;
  - `minkowski-sum`: distância entre convexos pela diferença; começar pelo menor vértice; arestas
    paralelas; um ponto só;
  - `line-hull-intersection`: casco estritamente convexo; reta que só toca num vértice ou contém uma
    aresta; para uma reta só, o laço O(n) basta;
  - `polygon-union`: orientação de cada polígono; arestas coincidentes; para retângulos alinhados,
    use `rectangle-union`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T195 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T195 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `halfplane-intersection`: contra o corte do quadrado reta a reta, escrito no próprio estresse,
    pela área;
  - `minkowski-sum`: contra o casco de todas as somas de pares, com arestas paralelas e polígonos de
    1 e 2 vértices;
  - `line-hull-intersection`: contra a varredura de todos os vértices e arestas, em cascos pequenos
    com toques e arestas contidas;
  - `polygon-union`: contra a inclusão e exclusão em triângulos e uma grade de quadrados unitários.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T195.ts` (ADR-T163-1), no commit de comportamento.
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

Até um commit de comportamento por verbete, na ordem da tabela, com a lista do
que falta no *Log*.

Esta task divide `src/lib/entries/geometry/index.ts`,
`src/lib/entries/geometry/outputs.ts` e
`src/lib/entries/geometry/geometry.test.ts` com as outras da fila `geometry` de
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, esta task parte de
`after:T194`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T195.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T195): specify library geometry 6`
- [x] tests — `test(T195): add failing tests for library geometry 6`
- [x] behaviour — `feat(T195): implement library geometry 6`
- [x] quality — `chore(T195): polish library geometry 6`
- [x] docs — `docs(T195): record library geometry 6 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-25.** Comportamento: os quatro verbetes, com exemplo, texto, estresse,
  `guard/pending/T195.ts` e oráculo, num commit só. Os modelos e a qualidade não mudaram
  código (commits sem alteração de fonte). `npm run check` verde (416 arquivos, 7298 testes,
  2 já pulados na base). Sem tela nova ou alterada, por isso sem E2E.
- **2026-12-25.** Desvio do spec, para revisar: `polygonUnionArea` é O(n² log n) no pior caso,
  não O(n²) como diz a AC-1, porque os cruzamentos de cada aresta são ordenados. O verbete
  declara O(n² log n).
- **2026-12-25.** UNATTENDED CHOICE: em `minkowskiSum`, o texto e o cabeçalho limitam `long long`
  a coordenadas até 5e8, para o produto vetorial das somas não estourar.
- **Conferências manuais (dono):** olhar os quatro verbetes na tela da biblioteca; rodar
  `npm run lib:similarity` na integração.
- **2026-12-25.** UNATTENDED CHOICE: assinaturas e bordas fixadas na AC-1. Semiplano é o
  par de pontos da reta (sem tipo novo); `LineHull` exige `n ≥ 3` e `intersect` devolve os
  cortes como pares de índices, o tamanho separando aresta contida de travessia;
  `polygonUnionArea` aceita qualquer orientação.
- **2026-12-25.** Sem passo de modelos: os tipos vêm da T144. Fase 1 encerrada com os testes
  vermelhos (25 falhas em `geometry.test.ts`, todas por verbete ausente; typecheck verde). Falta,
  na ordem: `halfplane-intersection`, `minkowski-sum`, `line-hull-intersection`, `polygon-union`
  (cada um com exemplo, texto, estresse, `index.ts`, `guard/pending/T195.ts` e oráculo).
- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
