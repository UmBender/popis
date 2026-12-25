---
id: T192
title: Biblioteca - polígonos
status: review
branch: task/T192-library-geometry-3
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T192 Biblioteca - polígonos

## Goal

A biblioteca ganha 5 verbetes: corte de polígono, centroide, ponto em polígono
convexo, diâmetro do casco e área comum com círculo.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `polygon-cut` | `algorithm` | `polygonCut(poly, a, b)`: a parte do polígono à esquerda da reta orientada `a → b`, com a borda, em O(n) |
  | `polygon-center` | `math` | `polygonCentroid(poly)`: o centro de massa de um polígono simples de área não nula, em qualquer sentido |
  | `point-in-convex` | `algorithm` | `pointInConvex(poly, p)`: 1 dentro, 0 na borda, −1 fora, para convexo anti-horário sem vértices colineares, em O(log n) |
  | `hull-diameter` | `algorithm` | `hullDiameter(hull)`: os índices dos dois vértices mais distantes de um convexo anti-horário e a distância ao quadrado, em O(n) (rotating calipers) |
  | `circle-polygon-area` | `algorithm` | `circlePolygonArea(c, r, poly)`: a área comum entre um disco e um polígono simples, em O(n) |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. As assinaturas exatas, todas com `template <class T>`:

  | `id` | Assinatura em C++ |
  |------|-------------------|
  | `polygon-cut` | `vector<Point<double>> polygonCut(const vector<Point<T>> &poly, Point<T> a, Point<T> b)` |
  | `polygon-center` | `Point<double> polygonCentroid(const vector<Point<T>> &poly)` |
  | `point-in-convex` | `int pointInConvex(const vector<Point<T>> &poly, Point<T> p)` |
  | `hull-diameter` | `tuple<T, int, int> hullDiameter(const vector<Point<T>> &hull)` |
  | `circle-polygon-area` | `double circlePolygonArea(Point<T> c, double r, const vector<Point<T>> &poly)` |

  Os predicados (lado de uma reta, orientação, distância ao quadrado) são
  exatos com `T` inteiro; só os pontos construídos e as áreas são `double`.
  `hullDiameter` devolve `{d², i, j}` com `i <= j`, na ordem do `closestPair`;
  pede ao menos um ponto, e com um só devolve `{0, 0, 0}`. A área de
  `circlePolygonArea` nunca é negativa, em qualquer sentido do polígono.
  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T192 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `polygon-cut`: o lado esquerdo e a ordem de `a` e `b`; convexo dá um polígono, não convexo pode
    dar partes ligadas por arestas degeneradas; precisa de coordenadas reais; para muitos cortes,
    use `halfplane-intersection`;
  - `polygon-center`: não é a média dos vértices; área zero é erro de uso; coordenadas grandes,
    longe da origem;
  - `point-in-convex`: leque a partir do primeiro vértice; as duas arestas do leque; polígono de 1 e
    2 vértices; em não convexo, use `point-in-polygon`;
  - `hull-diameter`: os mais distantes estão no casco; lados paralelos; 1 e 2 pontos; para o par
    mais próximo, use `closest-pair`;
  - `circle-polygon-area`: soma com sinal de setores e triângulos; raio 0; centro fora do polígono;
    para dois círculos, use `circle-circle`.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T192 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T192 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `polygon-cut`: a soma das áreas dos dois lados é a área total; cada vértice fica do lado certo;
    em convexos, contra o casco dos pontos do lado esquerdo com os cruzamentos;
  - `polygon-center`: contra a média ponderada de uma triangulação independente e a invariância por
    translação;
  - `point-in-convex`: contra `point-in-polygon`, em todos os pontos de uma grade pequena;
  - `hull-diameter`: contra todos os pares, com retângulos e cascos de 1, 2 e 3 pontos;
  - `circle-polygon-area`: contra integração numérica por fatias e os casos em que um contém o
    outro.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T192.ts` (ADR-T163-1), no commit de comportamento.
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
[[Cobertura da biblioteca - KACTL e notebook]]. No batch, ela é a primeira da
sua fila e parte de `main`. Não é dependência de código: por isso `depends_on`
fica vazio.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.
- Links antigos do KACTL ([[T203 Biblioteca - links antigos do KACTL]]).

## Files owned

- `src/lib/entries/geometry/*`: os arquivos dos verbetes novos, `index.ts` e
  `outputs.ts`
- `src/lib/entries/geometry/geometry.test.ts`: os testes do grupo
- `src/lib/stress/geometry/*`: os estresses novos
- `src/lib/guard/pending/T192.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T192): specify library geometry 3`
- [x] tests — `test(T192): add failing tests for library geometry 3`
- [x] behaviour — `feat(T192): implement library geometry 3`
- [x] quality — `chore(T192): polish library geometry 3`
- [x] docs — `docs(T192): record library geometry 3 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Comportamento e qualidade prontos: os 5 verbetes, os
  estresses, as saídas do `lib:oracle -- geometry` e `pending/T192.ts`.
  `npm run check` verde (7217 testes passam, 2 pulados). Sem tela alterada,
  então sem E2E. Qualidade: só o texto de uma armadilha.
- **2026-12-24.** Verificação manual pendente (dono): rodar
  `npm run lib:similarity` na integração e olhar as tabelas dos 5 verbetes
  na tela da biblioteca.
- **2026-12-24.** UNATTENDED CHOICE: `polygonCut`, `polygonCentroid` e
  `circlePolygonArea` recebem `Point<T>` e devolvem `double`, como o
  `segmentIntersection`; `hullDiameter` devolve `tuple<T, int, int>`, como o
  `closestPair`.
- **2026-12-24.** Sem passo de modelos (passo 4): os tipos vêm da T144.
- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
