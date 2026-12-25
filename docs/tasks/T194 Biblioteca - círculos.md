---
id: T194
title: Biblioteca - círculos
status: review
branch: task/T194-library-geometry-5
depends_on: []
adrs: [ADR-T144-1, ADR-T163-1]
tags: [task]
---

# T194 Biblioteca - círculos

## Goal

A biblioteca ganha 5 verbetes: circuncentro, menor círculo envolvente, círculo
com reta, círculo com círculo e tangentes.

Origem: [[Cobertura da biblioteca - KACTL e notebook]]. Dificuldade: média.

## Spec

- **AC-1** — **Verbetes**, no fim do grupo `geometry`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `circumcircle` | `math` | `circumcenter(a, b, c)` e `circumradius(a, b, c)` de um triângulo não degenerado |
  | `enclosing-circle` | `algorithm` | `enclosingCircle(ps)`: centro e raio do menor círculo que contém todos os pontos, em O(n) esperado (Welzl) |
  | `circle-line` | `math` | `circleLine(c, r, a, b)`: 0, 1 ou 2 pontos da reta `ab` no círculo, na ordem de `a → b` |
  | `circle-circle` | `math` | `circleCircle(c1, r1, c2, r2)`: 0, 1 ou 2 pontos comuns, e `circleOverlapArea(c1, r1, c2, r2)`, a área comum |
  | `circle-tangents` | `math` | `circleTangents(c1, r1, c2, r2, interna)`: 0, 1 ou 2 pares de pontos de tangência; com `r2 = 0`, as tangentes por um ponto |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca. O passo de spec fixa as assinaturas exatas em C++, sem reduzir o
  contrato.

  Assinaturas fixadas (todas `template <class T>`, pontos em `Point<T>`, raios
  em `double`, `P` = `Point<double>`):

  - `P circumcenter(Point<T> a, Point<T> b, Point<T> c)`
  - `double circumradius(Point<T> a, Point<T> b, Point<T> c)`
  - `pair<P, double> enclosingCircle(const vector<Point<T>> &ps)`: centro e
    raio; embute também o `circumcircle`.
  - `vector<P> circleLine(Point<T> c, double r, Point<T> a, Point<T> b)`
  - `vector<P> circleCircle(Point<T> c1, double r1, Point<T> c2, double r2)`:
    o primeiro ponto fica à esquerda de `c1 → c2`; centros iguais devolvem
    vazio.
  - `double circleOverlapArea(Point<T> c1, double r1, Point<T> c2, double r2)`
  - `vector<pair<P, P>> circleTangents(Point<T> c1, double r1, Point<T> c2, double r2, bool inner)`:
    cada par é (ponto no círculo 1, ponto no círculo 2); `inner` é o
    `interna` da tabela.
  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada
  e com 5 linhas a mais, e `T194 AC-1 entry %s defines its template` (assinaturas e
  chamadas do exemplo).
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `circumcircle`: pontos colineares são erro de uso; triângulo obtuso tem o centro fora; perda de
    precisão em triângulo fino;
  - `enclosing-circle`: embaralhar com seed fixa; repetidos e colineares; vazio devolve raio −1;
  - `circle-line`: tangência com tolerância; reta, e não segmento; `a ≠ b`;
  - `circle-circle`: círculos iguais têm infinitos pontos e ficam fora do contrato dos pontos;
    tangência por dentro e por fora; um dentro do outro;
  - `circle-tangents`: externas e internas; círculos que se tocam; centros iguais não têm tangente.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T194 AC-2 entry %s has a visual that fits 390 px` (a largura só se mede
  em diagramas) e `T194 AC-2 entry %s text covers %s`.
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução independente e com seed fixa:

  - `circumcircle`: os três vértices ficam à mesma distância do centro; raio contra `abc / 4A`;
  - `enclosing-circle`: contra todos os pares e trincas em até 8 pontos;
  - `circle-line`: os pontos estão na reta e no círculo; a quantidade contra a distância exata em
    inteiros;
  - `circle-circle`: os pontos estão nos dois círculos; a quantidade contra a conta inteira; a área
    contra fatias;
  - `circle-tangents`: cada reta toca os dois círculos, e a quantidade confere por caso.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids da tabela entram em
  `src/lib/guard/pending/T194.ts` (ADR-T163-1), no commit de comportamento.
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
`after:T193`, a anterior da mesma fila (se ela for cortada, da que vier antes).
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
- `src/lib/guard/pending/T194.ts`
- `src/lib/entries/with-point.ts`: só leitura

## Subtasks (one commit each)

- [x] spec — `docs(T194): specify library geometry 5`
- [x] tests — `test(T194): add failing tests for library geometry 5`
- [x] behaviour — `feat(T194): implement library geometry 5`
- [x] quality — `chore(T194): polish library geometry 5`
- [x] docs — `docs(T194): record library geometry 5 log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-24.** Nota criada a pedido do dono, a partir da comparação da
  biblioteca com o KACTL e o notebook do time: código do zero, com a
  similaridade conferida só na integração.
- **2026-12-24.** Testes vermelhos commitados (29 falham por verbete
  ausente). Sem passo de modelos: os tipos vêm da T144. Falta, no passo 5:
  `circumcircle`, `enclosing-circle`, `circle-line`, `circle-circle`,
  `circle-tangents` (com estresse, `pending/T194.ts` e oráculo).
- **2026-12-24.** Os 5 verbetes saíram num só commit de comportamento, com
  estresses, `pending/T194.ts` e oráculo. O estresse achou um `nan` no
  `enclosing-circle` antes do commit: com coordenadas grandes, o
  arredondamento do circuncentro passava da tolerância. O template agora
  trabalha relativo ao primeiro ponto e ignora trinca colinear.
- **2026-12-24.** Qualidade: quebra de linhas longas e oráculo regravado;
  cobertura dos arquivos alterados rodada junto dos testes da biblioteca e
  `npm run check` verde (7274 testes, 2 pulados). Nenhuma tela mudou, por
  isso sem E2E.
- **Verificações manuais (dono):** `npm run lib:similarity` na integração;
  textos e tabelas dos 5 verbetes em Referência → Biblioteca a 390 px.
