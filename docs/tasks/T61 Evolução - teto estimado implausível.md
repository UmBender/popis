---
id: T61
title: Evolução - teto estimado implausível
status: ready
depends_on: []
branch: fix/progress-ceiling-estimate
adrs: []
tags: [task, bug]
---

# T61 Evolução - teto estimado implausível

## Goal

Na Evolução, o "teto estimado" deixa de mostrar valores implausíveis. Em
2026-11-28 o dono viu "teto estimado ~307 WPM" em Digitação: Texto, com
rodadas entre cerca de 47 e 67 WPM.

## Hipótese (não reproduzida)

`fitPowerLaw` (`src/stats/learning.ts`) procura a assíntota até o melhor
resultado mais 12 vezes a diferença entre o melhor e o pior. Com uma
tendência quase plana, o ajuste pode escolher um valor muito alto, sem
significado.

## Spec

Fluxo de regressão do `AGENTS.md`: reproduzir, reduzir, teste vermelho,
corrigir.

- **AC-1**: com dados que reproduzem o caso (guardados literais no teste),
  o app não mostra um teto implausível. A regra que decide quando não há
  teto confiável é definida no passo de spec. *Teste:*
  `tests/regressions/T61-progress-ceiling-estimate.test.ts`.
- **AC-2**: dados com curva de aprendizado clara continuam mostrando um
  teto: os testes existentes de `fitPowerLaw` passam sem mudar asserções.

## Out of scope

- Seletores, layout e gráfico da Evolução (diagnóstico da
  [[T59 Telas - auditoria e proposta de reformulação]]).

## Files owned

- `src/stats/learning.ts` e seus testes
- `tests/regressions/T61-progress-ceiling-estimate.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T61): specify implausible ceiling fix`
- [ ] tests — `test(T61): add regression test for implausible ceiling`
- [ ] models — pulado se não houver tipos novos
- [ ] behaviour — `fix(T61): …`
- [ ] quality — `chore(T61): pass check`
- [ ] docs — `docs(T61): record ceiling fix log`

## Log

- 2026-11-28: criada no grill da T59, a partir de uma captura do dono.
