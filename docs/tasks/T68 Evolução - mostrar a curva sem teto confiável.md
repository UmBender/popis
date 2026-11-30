---
id: T68
title: Evolução - mostrar a curva sem teto confiável
status: in-progress
depends_on: [T61]
branch: task/T68-curve-without-ceiling
adrs: [ADR-T68-1]
tags: [task, ui]
---

# T68 Evolução - mostrar a curva sem teto confiável

## Goal

Na Evolução, quando existe uma curva ajustada mas o teto dela não é
confiável, o gráfico mostra a curva e esconde só o teto: o texto "teto
estimado" e a linha tracejada.

## Contexto

A T61 ([[ADR-T61-1 Teto só quando a curva cobriu um terço do caminho]])
faz `fitPowerLaw` devolver `null` quando o teto é implausível, e com isso a
curva some junto. O ADR deixou essa alternativa de fora porque ela pede
mudança em `src/ui/`, fora do escopo da T61.

Em 2026-11-28 o dono testou a T61 com os dados reais. Em Digitação: Texto
(`words:en:200:time:60:false:false:false`, 78 rodadas), a tela mostrou só
os pontos, sem teto e sem curva, e o resumo dizia 64 → 72 WPM. O resultado
pareceu normal, e o dono pediu esta mudança. Não se sabe qual condição de
`fitPowerLaw` descartou o ajuste nesses dados.

Hoje a tela usa o ajuste em três lugares:

- `src/ui/progress/ProgressScreen.tsx`: texto "teto estimado", quando
  `fit` não é `null`;
- `src/ui/progress/ProgressChart.tsx`: curva, quando `fit` não é `null`;
- `src/ui/progress/ProgressChart.tsx`: linha do teto, que também entra na
  escala do eixo Y, quando `a` é no máximo 1,5 vez o melhor resultado.

## Spec

O ajuste diz se o teto é confiável pelo campo
`PowerLawFit.ceiling: number | null`, que substitui o campo `a`
([[ADR-T68-1 O ajuste carrega a curva e o teto opcional]]). `ceiling` é a
assíntota quando ela é confiável e `null` quando só a regra do ADR-T61-1 a
rejeita. `ConfigSeries.fit` não muda de nome. Nenhum texto ou cor novos.

- **AC-1**: quando só a regra do ADR-T61-1 rejeita o teto, `fitPowerLaw`
  devolve a curva e indica que não há teto confiável. A regra e o limiar
  não mudam.
  - `src/stats/learning.test.ts`: `fitPowerLaw keeps the curve without a
    ceiling when the gain still to come is $ratio times the fitted gain over
    $n rounds`; `fitPowerLaw measures the fitted gain over unassisted rounds
    only`; `fitPowerLaw keeps the ceiling when the gain still to come is
    $ratio times the fitted gain over $n rounds`.
  - `src/stats/learning.prop.test.ts`: `fitPowerLaw has no ceiling exactly
    when the curve covered less than a third of the way`.
- **AC-2**: nesse caso, o gráfico desenha a curva só sobre as rodadas
  observadas. Não há texto "teto estimado" nem linha do teto, e a
  assíntota não entra na escala do eixo Y.
  - `src/ui/progress/ProgressChart.test.tsx`: `ProgressChart without a
    reliable ceiling draws the curve over the observed rounds and keeps the
    asymptote off the Y axis`.
  - `src/ui/progress/ProgressScreen.test.tsx`: `ProgressScreen without a
    reliable ceiling shows the curve and no ceiling text or line`.
- **AC-3**: com teto confiável, a tela continua como hoje: texto, curva e
  linha do teto, esta com o mesmo limite de 1,5 vez.
  - `src/ui/progress/ProgressChart.test.tsx`: `ProgressChart with a ceiling
    of $ceiling over a best result of 50 draws the asymptote: $drawn`.
  - `src/ui/progress/ProgressScreen.test.tsx`: `ProgressScreen with a
    reliable ceiling shows the ceiling text, the curve and the ceiling
    line`.
- **AC-4**: nos outros casos em que hoje não há ajuste (menos de 8 rodadas
  sem ajuda, resultados todos iguais ou nenhuma curva crescente), continua
  sem curva e sem teto.
  - `src/stats/learning.test.ts`: `fitPowerLaw returns null with fewer than
    8 rounds`; `fitPowerLaw ignores assisted rounds when counting and
    fitting`; `fitPowerLaw returns null when data does not improve`.
  - `src/ui/progress/ProgressScreen.test.tsx`: `ProgressScreen without a fit
    shows no curve and no ceiling for $case`.
- **AC-5**: o teste de regressão da T61 continua provando que os dados
  quase planos, de 47 a 67 WPM, não geram teto.
  - `tests/regressions/T61-progress-ceiling-estimate.test.ts`: `fitPowerLaw
    gives no ceiling for nearly flat results between 47 and 67 WPM`. A
    asserção migrada exige um ajuste com `ceiling === null`; um número em
    `ceiling` falha.

### Testes da T61

`tests/regressions/T61-progress-ceiling-estimate.test.ts` e os casos da
T61 em `src/stats/learning.test.ts` e `src/stats/learning.prop.test.ts`
esperam `null`. Com a mudança de formato, a expectativa passa a ser "sem
teto confiável". Pela regra de testes de regressão do `AGENTS.md`, os dados
ficam os mesmos e o teste é mantido. A migração tem commit próprio, antes
do commit do comportamento, e o *Log* a explica. A nova asserção não pode
aceitar um teto implausível.

## Out of scope

- Mudar a busca do ajuste, a regra ou o limiar do ADR-T61-1.
- Mostrar um teto limitado ou substituto.
- Trocar as chaves internas nos nomes dos modos da Evolução.

## Files owned

- `src/stats/learning.ts`, `src/stats/progress.ts` e seus testes
- `src/ui/progress/ProgressChart.tsx`, `ProgressScreen.tsx` e seus testes
- `tests/regressions/T61-progress-ceiling-estimate.test.ts` (só a migração)
- o ADR novo em `docs/decisions/`

## Subtasks (one commit each)

- [ ] spec — `docs(T68): specify curve without a reliable ceiling`
- [ ] tests — `test(T68): add tests for curve without ceiling`
- [ ] models — `feat(T68): …`
- [ ] behaviour — `feat(T68): show the curve without an unreliable ceiling`
- [ ] quality — `chore(T68): pass check`
- [ ] docs — `docs(T68): record curve log`

Como a task mexe em `src/ui/`, rode `npm run test:e2e` antes do `review`.

## Log

- 2026-11-28: criada a pedido do dono, depois de testar a T61 com os dados
  reais.
