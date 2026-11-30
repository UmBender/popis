---
id: ADR-T68-1
title: O ajuste carrega a curva e o teto opcional
status: accepted
kind: decision        # decision | rollback
date: 2026-11-30
task: T68
builds_on: ["ADR-T23-1"]
amends: ["ADR-T61-1"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T68-1 O ajuste carrega a curva e o teto opcional

## Context

Pelo [[ADR-T61-1 Teto só quando a curva cobriu um terço do caminho]],
`fitPowerLaw` devolve `null` quando o teto é implausível, e a Evolução
perde o teto e também a curva. Com os dados reais de Digitação: Texto, a
tela mostrou só os pontos. O dono pediu para ver a curva mesmo sem um teto
confiável.

## Decision

`fitPowerLaw` continua devolvendo um só valor, ou `null`. A assíntota deixa
de ser o campo `a` e passa a ser o campo `ceiling`, que só existe como
número quando o teto é confiável:

```ts
export type PowerLawFit = {
  readonly ceiling: number | null; // `a`, ou null se não for confiável
  readonly b: number;
  readonly c: number;
  readonly predict: (n: number) => number;
};
```

- `ceiling` é `null` quando a regra do ADR-T61-1 rejeita o teto. A regra e
  o limiar (`MAX_REMAINING_GAIN_RATIO = 2`) não mudam.
- `fitPowerLaw` devolve `null` só quando não há curva: menos de 8 rodadas
  sem ajuda, resultados todos iguais ou nenhuma curva crescente.
- Não existe campo `a`. Quem quiser mostrar um teto precisa ler `ceiling`,
  e o typecheck obriga a tratar o caso `null`.

Na tela, a curva aparece sempre que há ajuste, só sobre as rodadas sem
ajuda observadas. O texto "teto estimado", a linha tracejada e a entrada do
teto na escala do eixo Y dependem de `ceiling` não ser `null`. A linha e a
escala mantêm o limite de 1,5 vez o melhor resultado.

## Alternatives considered

- **Manter `a` e somar um campo `reliable: boolean`**: o número implausível
  continua à mão, e esquecer de olhar o campo compila sem erro.
- **União discriminada com dois tipos de ajuste**: protege do mesmo jeito,
  mas pede dois tipos e um campo discriminante para guardar a mesma
  informação que `number | null`.
- **Duas funções, uma para a curva e outra para o teto**: ajusta duas vezes
  ou obriga a tela a combinar dois valores que podem discordar.

## Consequences

- Em resultados quase planos ou com muito ruído, o gráfico agora mostra a
  curva. A consequência do ADR-T61-1 de que a curva some junto com o teto
  deixa de valer; o resto daquele ADR continua.
- A curva sem teto confiável descreve só as rodadas observadas. Ela não é
  uma previsão.
- `predict(n)` para `n` além das rodadas observadas, e `predict(1) + b`,
  ainda permitem calcular a extrapolação. O tipo evita o uso por engano,
  não o uso de propósito.

## Rollback plan

Reverter os commits `feat(T68)` e os commits `test(T68)` que migraram as
expectativas. O ajuste volta a ser `null` quando a regra do ADR-T61-1
rejeita o teto, e um ADR `rollback` reverte este.
