---
id: ADR-T61-1
title: Teto só quando a curva cobriu um terço do caminho
status: accepted
kind: decision        # decision | rollback
date: 2026-11-28
task: T61
builds_on: ["ADR-T23-1"]
amends: ["ADR-T23-1"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T61-1 Teto só quando a curva cobriu um terço do caminho

## Context

`fitPowerLaw` ajusta `score = a - b * n^(-c)` e procura a assíntota `a`
até o melhor resultado mais 12 vezes a amplitude (melhor menos pior). Com
resultados quase planos, o erro continua caindo enquanto `a` cresce, e a
busca para no limite. Com dados sintéticos entre 47 e 67 WPM, o resultado
é exatamente `67 + 12 × 20 = 307`, o mesmo valor visto pelo dono. A
curva ajustada ganha cerca de 8 WPM em 20 rodadas e promete mais 247.

## Decision

`fitPowerLaw` só devolve um ajuste quando o ganho que ainda falta é no
máximo 2 vezes o ganho que a curva já mostra nas rodadas observadas. Com
`n` rodadas sem ajuda:

```text
a - predict(n) <= MAX_REMAINING_GAIN_RATIO * (predict(n) - predict(1))
MAX_REMAINING_GAIN_RATIO = 2
```

Caso contrário, devolve `null`. Em outras palavras, a curva precisa ter
percorrido pelo menos um terço do caminho entre a primeira rodada e o
teto. A regra usa só a curva ajustada, não depende da unidade e equivale
a `n^c >= 1,5`. Não há número limitado nem substituto: sem ajuste
confiável, não há teto.

## Alternatives considered

- **Rejeitar só o ajuste no limite da busca**: não pega um mínimo
  interno que também seja implausível, logo abaixo do limite.
- **Limitar `a` (ex.: melhor + amplitude)**: inventa um número. Além
  disso, a amplitude cresce com o ruído, justo no caso quase plano.
- **Manter a curva e esconder só o teto**: exige um campo novo em
  `PowerLawFit` e mudar `src/ui/`, fora do escopo da T61.

## Consequences

- Em resultados quase planos ou com muito ruído, somem o teto **e a curva
  ajustada** do gráfico; os pontos, o platô e a meta continuam.
- Uma curva de aprendizado muito lenta também fica sem teto até ter mais
  rodadas: quanto maior `n`, menor o `c` aceito.
- A regra não garante um teto correto. Ela só limita a extrapolação em
  relação ao ganho já ajustado.

## Rollback plan

Reverter o commit `fix(T61)`, que remove a constante e a condição em
`src/stats/learning.ts`. Os testes da T61 precisam de um ADR novo que
defina outra regra; o teste de regressão continua.
