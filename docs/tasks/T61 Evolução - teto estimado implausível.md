---
id: T61
title: Evolução - teto estimado implausível
status: review
depends_on: []
branch: fix/progress-ceiling-estimate
adrs: [ADR-T61-1]
tags: [task, bug]
---

# T61 Evolução - teto estimado implausível

## Goal

Na Evolução, o "teto estimado" deixa de mostrar valores implausíveis. Em
2026-11-28 o dono viu "teto estimado ~307 WPM" em Digitação: Texto, com
rodadas entre cerca de 47 e 67 WPM.

## Causa (reproduzida no passo de spec)

`fitPowerLaw` (`src/stats/learning.ts`) procura a assíntota até o melhor
resultado mais 12 vezes a diferença entre o melhor e o pior. Com uma
tendência quase plana, o erro cai enquanto a assíntota cresce, e a busca
para no limite. Com os dados sintéticos do teste de regressão (20
rodadas, de 47 a 67 WPM), o código atual dá `a = 307`
(`67 + 12 × 20`), curva com ganho de cerca de 8 WPM. Os dados reais do
dono não estavam disponíveis.

## Spec

Fluxo de regressão do `AGENTS.md`: reproduzir, reduzir, teste vermelho,
corrigir.

- **AC-1**: com dados que reproduzem o caso (guardados literais no teste),
  o app não mostra um teto implausível. A regra
  ([[ADR-T61-1 Teto só quando a curva cobriu um terço do caminho]]):
  `fitPowerLaw` devolve `null` quando
  `a - predict(n) > 2 * (predict(n) - predict(1))`, com `n` = número de
  rodadas **sem ajuda**. *Testes:*
  - `tests/regressions/T61-progress-ceiling-estimate.test.ts`:
    `fitPowerLaw gives no ceiling for nearly flat results between 47 and 67 WPM`;
  - `src/stats/learning.test.ts`:
    `fitPowerLaw returns null when the gain still to come is $ratio times the fitted gain over $n rounds`
    (razões 2,05 e 8) e
    `fitPowerLaw measures the fitted gain over unassisted rounds only`;
  - `src/stats/learning.prop.test.ts`:
    `fitPowerLaw never returns a ceiling further than twice the fitted gain`.
- **AC-2**: dados com curva de aprendizado clara continuam mostrando um
  teto: os testes existentes de `fitPowerLaw` passam sem mudar asserções.
  *Testes:*
  - `src/stats/learning.test.ts`:
    `fitPowerLaw recovers a and c within 10% on seeded noisy power-law data`
    e
    `fitPowerLaw keeps the ceiling when the gain still to come is $ratio times the fitted gain over $n rounds`
    (razões 0,3 e 1,95);
  - `src/stats/learning.prop.test.ts`:
    `fitPowerLaw predictions are strictly increasing and bounded by a`;
  - `src/ui/progress/ProgressChart.test.tsx` (sem mudança).

## Implementação

Só `src/stats/learning.ts` muda. Não há arquivo, tipo nem assinatura
nova: `PowerLawFit` e
`fitPowerLaw(points: readonly RoundPoint[]): PowerLawFit | null` ficam
como estão, e `src/stats/progress.ts` e `src/ui/` não mudam (a tela já
esconde o teto quando `fit` é `null`).

- Constante nova, junto das outras no topo:
  `export const MAX_REMAINING_GAIN_RATIO = 2;`.
- Em `fitPowerLaw`, depois da busca (golden section) e antes do
  `return`: criar `predict = (n: number) => a - b * Math.pow(n, -c)`,
  calcular `last = predict(ys.length)` (`ys` já exclui as rodadas com
  ajuda) e devolver `null` se
  `a - last > MAX_REMAINING_GAIN_RATIO * (last - predict(1))`. Senão,
  devolver `{ a, b, c, predict }`.
- Não mudar a grade nem o refinamento da busca.
- Atualizar o comentário JSDoc de `fitPowerLaw` com a regra.
- Passo *models*: não há tipos novos; pule o commit e diga isso no *Log*.
- `src/stats/**` exige 100% de cobertura; os testes acima já cobrem os
  dois lados da condição.

## Out of scope

- Seletores, layout e gráfico da Evolução (diagnóstico da
  [[T59 Telas - auditoria e proposta de reformulação]]).

## Files owned

- `src/stats/learning.ts` e seus testes (`src/stats/learning.test.ts`,
  `src/stats/learning.prop.test.ts`)
- `tests/regressions/T61-progress-ceiling-estimate.test.ts`
- `docs/decisions/ADR-T61-1 Teto só quando a curva cobriu um terço do caminho.md`

## Subtasks (one commit each)

- [x] spec — `docs(T61): specify implausible ceiling fix`
- [x] tests — `test(T61): add regression test for implausible ceiling`
- [x] models — pulado: não há tipos novos (`PowerLawFit` e a assinatura ficam como estão)
- [x] behaviour — `feat(T61): implement ceiling rule in fitPowerLaw` (o tipo de commit é `feat`, não `fix`: o teste vermelho já foi commitado como `test`, e o passo de comportamento segue o fluxo do AGENTS.md)
- [x] quality — pulado: nada a limpar (sem `todo`); `npm run check` e `npm run coverage` verdes, limiar de `src/stats/**` (100%) inalterado
- [x] docs — `docs(T61): record ceiling fix log`

## Log

- 2026-11-28: criada no grill da T59, a partir de uma captura do dono.
- 2026-11-28: spec. Causa reproduzida com dados sintéticos (`a = 307`).
  Antes de commitar os testes, a regra foi aplicada de forma provisória,
  sem commit: a suíte inteira passou (4768 testes). Ela foi removida em
  seguida.
- 2026-11-28 — UNATTENDED CHOICE: regra e limiar de
  [[ADR-T61-1 Teto só quando a curva cobriu um terço do caminho]]
  (razão 2 entre o ganho que falta e o ganho ajustado). Sem ajuste
  confiável, somem o teto e também a curva do gráfico, porque esconder
  só o teto exigiria mudar a UI. Revisar e comparar com os dados reais na
  Evolução. Num ensaio com 5000 séries sintéticas quase planas, 30 ainda
  tiveram ajuste, com `a` no máximo 1,21 amplitude acima do melhor
  resultado.
- 2026-11-28: achado fora do escopo. `npm run test:fuzz` falhou em
  `src/shell/parse.prop.test.ts` (contraexemplo formatado
  `if() { $a; }`), arquivo que a T61 não toca. Pelo fluxo de regressão,
  isso pede uma task própria. As propriedades de `src/stats/` passaram no
  mesmo run.
- 2026-11-28 — impl (sessão de lote, fase 2): a sessão da spec foi
  interrompida por limite de uso; a retomada seguiu o estado do git, sem
  refazer commits. Passo de comportamento: `feat(T61)` com a regra em
  `src/stats/learning.ts` (constante `MAX_REMAINING_GAIN_RATIO`, condição
  depois da busca e JSDoc atualizado). Os testes da spec passaram sem
  mudança: regressão `fitPowerLaw gives no ceiling for nearly flat results
  between 47 and 67 WPM`; `src/stats/learning.test.ts` (razões 2,05/8 e
  1,95/0,3, e `measures the fitted gain over unassisted rounds only`);
  `src/stats/learning.prop.test.ts` (`never returns a ceiling further than
  twice the fitted gain`).
- 2026-11-28 — gates: `npm run check` verde (4768 testes, build ok);
  `npm run coverage` sem `ERROR:`, `src/stats/**` em 100%. Sem commit de
  qualidade: nada a limpar e nenhum limiar mudou.
- 2026-11-28 — `npm run test:fuzz`: a única falha continua sendo a de
  `src/shell/parse.prop.test.ts` (já registrada acima, fora do escopo da
  T61). Os testes de propriedade de `src/stats/` passaram com 20000 casos.
- Manual para o dono: comparar a regra com os dados reais na Evolução
  (ver UNATTENDED CHOICE acima).
