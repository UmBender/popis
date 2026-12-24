---
id: T168
title: Biblioteca - geometria, ampliação
status: review
branch: task/T168-library-geometry-2
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T168 Biblioteca - geometria, ampliação

## Goal

A biblioteca ganha 3 verbetes de geometria: interseção de segmentos, ponto em
polígono e par de pontos mais próximo.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `polygon-area`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `segment-intersection` | `algorithm` | `segmentsIntersect(a, b, c, d)`, exato em inteiros, e `segmentIntersection(a, b, c, d)`: nenhum ponto, um ponto ou as pontas do trecho comum, em `double` |
  | `point-in-polygon` | `algorithm` | `pointInPolygon(poly, p)`: 1 dentro, 0 na borda, −1 fora, para polígono simples em qualquer sentido |
  | `closest-pair` | `algorithm` | `closestPair(ps)`: a menor distância ao quadrado em `long long` e os dois índices, com pelo menos 2 pontos |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.
  *Teste:* `src/lib/entries/geometry/geometry.test.ts` — a lista do grupo, renomeada e com 3 linhas a
  mais, e `T168 AC-1 entry %s defines its template`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `segment-intersection`: segmentos colineares, que só se tocam e degenerados em um ponto;
  - `point-in-polygon`: borda separada do interior; custo O(n) por consulta;
  - `closest-pair`: pontos repetidos dão 0; limite das coordenadas para o quadrado caber.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/geometry/geometry.test.ts` —
  `T168 AC-2 entry %s has a visual that fits 390 px` (só para diagramas).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/geometry/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `segment-intersection`: todos os segmentos de uma grade pequena, contra uma conta exata independente;
  - `point-in-polygon`: polígonos simples aleatórios, inclusive não convexos, contra outro método exato;
  - `closest-pair`: contra todos os pares, com repetidos e pontos na mesma vertical.

  `npm run lib:oracle -- geometry` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `segment-intersection`, `point-in-polygon`, `closest-pair` entram em
  `src/lib/guard/pending/T168.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

Os três embutem o `Point` por `src/lib/entries/with-point.ts`, com uma só linha
SPDX. Por isso a similaridade deve passar do limite na integração, como em
`convex-hull` e `polygon-area`.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.

## Files owned

- `src/lib/entries/geometry/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `geometry.test.ts`
- `src/lib/stress/geometry/*`: os estresses novos
- `src/lib/guard/pending/T168.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T168): specify more library geometry`
- [x] tests — `test(T168): add failing tests for more library geometry`
- [x] behaviour — `feat(T168): implement more library geometry`
- [x] quality — `chore(T168): polish more library geometry`
- [x] docs — `docs(T168): record more library geometry log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-24.** Spec revisto: os testes de cada `AC-n` já estavam nomeados.
  Branch criada a partir de `task/T163-similarity-at-integration`.
- **2026-12-24.** Passo de modelos pulado: não há tipos nem assinaturas novas.
  Fase 1 concluída, com 7 testes novos falhando porque os verbetes não existem e
  o typecheck passando. Próximo passo: comportamento.
- **2026-12-24.** Três verbetes implementados, com estresses rodando verdes pelo
  `npm run lib:oracle -- geometry` e os ids em `src/lib/guard/pending/T168.ts`. Os
  verbetes foram escritos num só commit de comportamento.
- **2026-12-24.** Qualidade: uso de `onSegment` documentado no cabeçalho e oráculo
  rodado de novo. Cobertura de 100% nos `.ts` do grupo e `npm run check` verde
  (7089 testes passando, 2 pulados). Nenhuma tela mudou, então o E2E não rodou.
  Sem ADR novo e sem desvio do spec.
- **Verificações manuais (dono):** olhar os três verbetes novos no app a 390 px
  (tabelas de passos); na integração, rodar `npm run lib:similarity` e decidir os
  três ids pendentes, que devem passar do limite por causa do `Point`.
