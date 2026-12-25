---
id: T193
title: Biblioteca - retas, distâncias e ângulos
status: review
branch: task/T193-library-geometry-4
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T193 Biblioteca - retas, distâncias e ângulos

## Goal

A biblioteca ganha 5 verbetes: distância a reta e segmento, interseção de retas,
projeção e reflexão, transformação linear e ordenação por ângulo.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `line-distance` | `math` | `lineDistance(a, b, p)` com sinal, positivo à esquerda, `segmentDistance(a, b, p)`, `segmentsDistance(a, b, c, d)` e `sideOf(a, b, p, eps)`, que devolve −1, 0 ou 1 com tolerância |
  | `line-intersection` | `math` | `lineIntersection(a, b, c, d)`: 1 e o ponto, 0 se paralelas ou −1 se a mesma reta |
  | `line-projection` | `math` | `project(a, b, p)` e `reflect(a, b, p)` em relação à reta `ab` |
  | `linear-transformation` | `math` | `linearTransformation(p0, p1, q0, q1, r)`: aplica em `r` a rotação, escala e translação que leva `p0 → q0` e `p1 → q1` |
  | `angle-sort` | `algorithm` | `angleSort(ps)`: ordena vetores inteiros por ângulo em `(−π, π]`, sem ponto flutuante, com o comparador `angleLess(a, b)` |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.
  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T193 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `line-distance`: reta contra segmento; `a = b`; comparar ao quadrado quando dá; a tolerância é
    em distância;
  - `line-intersection`: paralelas quase exatas; o ponto não é inteiro; para segmentos, use
    `segment-intersection`;
  - `line-projection`: `a ≠ b`; a projeção pode cair fora do segmento; normalizar só no fim;
  - `linear-transformation`: semelhança, sem reflexão; `p0 ≠ p1`; o mesmo em números complexos;
  - `angle-sort`: metade do plano antes do produto vetorial; vetor zero; mesma direção; varredura
    circular com dois ponteiros.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T193 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T193 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `line-distance`: contra a busca ternária no segmento e, em inteiros, o sinal exato do produto
    vetorial;
  - `line-intersection`: contra a conta em frações exatas, com retas verticais, paralelas e
    coincidentes;
  - `line-projection`: o pé é perpendicular e está na reta; refletir duas vezes volta ao ponto;
  - `linear-transformation`: contra a transformação montada com ângulo e escala aleatórios;
  - `angle-sort`: contra `atan2l` em grade pequena e a transitividade do comparador.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T193.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Assinaturas

Todas são `template <class T>` sobre `Point<T>`; o resultado que pode não ser
inteiro sai em `double`.

```cpp
// line-distance
double lineDistance(Point<T> a, Point<T> b, Point<T> p);      // a != b
double segmentDistance(Point<T> a, Point<T> b, Point<T> p);   // aceita a == b
double segmentsDistance(Point<T> a, Point<T> b, Point<T> c, Point<T> d);
int sideOf(Point<T> a, Point<T> b, Point<T> p, double eps);   // a != b
// line-intersection (a != b, c != d; o ponto só vale com o código 1)
pair<int, Point<double>> lineIntersection(Point<T> a, Point<T> b, Point<T> c, Point<T> d);
// line-projection (a != b)
Point<double> project(Point<T> a, Point<T> b, Point<T> p);
Point<double> reflect(Point<T> a, Point<T> b, Point<T> p);
// linear-transformation (p0 != p1)
Point<double> linearTransformation(Point<T> p0, Point<T> p1, Point<T> q0, Point<T> q1, Point<T> r);
// angle-sort (T inteiro)
bool angleLess(Point<T> a, Point<T> b);
void angleSort(vector<Point<T>> &ps);
```

- `segmentsDistance` usa o `segmentsIntersect` do verbete `segment-intersection`,
  embutido por `?raw` (como `two-sat` faz com `scc`).
- `angleSort`: o vetor zero conta como ângulo 0 e vem antes dos vetores de
  ângulo 0 (depois de todos os de ângulo negativo). Vetores de mesma direção
  mantêm a ordem da entrada (ordenação estável).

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
`after:T192`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T193.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T193): specify library geometry 4`
- [x] tests — `test(T193): add failing tests for library geometry 4`
- [x] behaviour — `feat(T193): implement library geometry 4`
- [x] quality — `chore(T193): polish library geometry 4`
- [x] docs — `docs(T193): record library geometry 4 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Spec: assinaturas fixadas.
- **2026-12-24.** UNATTENDED CHOICE: em `angle-sort`, o vetor zero vem antes dos
  vetores de ângulo 0, como em `atan2(0, 0) = 0`, sem empatar com eles (o empate
  quebraria a transitividade). Mesma direção mantém a ordem da entrada.
- **2026-12-24.** UNATTENDED CHOICE: `line-distance` embute o
  `segment-intersection` em vez de repetir o teste de cruzamento.
- **2026-12-24.** Sem passo de modelos: os tipos vêm da T144. Testes vermelhos
  commitados (30 falhas, todas por verbete ausente); falta o comportamento:
  `line-distance`, `line-intersection`, `line-projection`,
  `linear-transformation`, `angle-sort`.
- **2026-12-24.** Comportamento: os 5 verbetes, com estresses e saídas gravadas
  por `npm run lib:oracle -- geometry`; os ids estão em
  `src/lib/guard/pending/T193.ts`.
- **2026-12-24.** Qualidade: comentário das classes de ângulo movido para dentro
  de `angleClass`, para não se misturar ao cabeçalho. `npm run check` verde
  (antes dessa mudança só de comentário; depois dela, os testes da biblioteca
  foram repetidos). Nenhuma tela mudou: sem E2E.
- **2026-12-24.** Sem ADR novo. Conferência manual: olhar as tabelas dos 5
  verbetes na tela; a similaridade fica para a integração.
