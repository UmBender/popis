---
id: T66
title: Vim - teste de tempo instável
status: ready
depends_on: []
branch: fix/vim-optimal-timing-flake
adrs: []
tags: [task, bug]
---

# T66 Vim - teste de tempo instável

## Goal

O teste de tempo de `recalculateOptimal` dá o mesmo resultado em toda
execução dos gates, sem deixar de proteger o requisito de resposta rápida
da T21.

## Evidência

Em 2026-11-28, no lote, a verificação do runner bloqueou a T61 por esta
única falha (4767 testes passaram, 1 falhou):

```text
src/vim/optimal.test.ts > recalculateOptimal (T21 AC-2, AC-3) >
recalculateOptimal answers in under 16 ms on level 7 worst-case corpus snippets
AssertionError: cpp-sieve level 7: expected 18.21427500000027 to be less than 16
```

O teste não importa o código alterado pela T61. Na mesma data, ele passou
no `npm run check` e na `npm run coverage` da integração do lote. O teste
já usa a mais rápida de 5 execuções.

## Hipótese (não confirmada)

A carga da máquina com a suíte em paralelo leva as 5 execuções acima do
limite. Falta medir o tempo isolado e sob carga, e descobrir se a falha foi
no `check` ou na `coverage` (`.batch/logs/T61-verify.log`, fora do git).

## Spec

Fluxo de regressão do `AGENTS.md`: reproduzir, reduzir, teste vermelho,
corrigir. O passo de spec define a correção a partir das medições e nomeia
os testes.

- **AC-1**: a causa é reproduzida e registrada no *Log*, com os tempos
  medidos isolado e com a suíte completa.
- **AC-2**: o requisito de tempo é verificado de forma que não dependa da
  carga da máquina. Um teste de regressão em
  `tests/regressions/T66-vim-optimal-timing-flake.test.ts` prova isso.
- **AC-3**: o requisito não é enfraquecido para o teste passar: sem
  aumentar o limite sozinho, sem `.skip`, sem repetir até passar e sem
  tirar snippets. Mudar o que o teste mede exige um ADR que diga o que
  continua protegido.

## Out of scope

- Mudar o resultado do solver (as teclas ótimas).
- Outros testes de tempo ou lentos (ex.: `src/storage/size.test.ts`).

## Files owned

- `src/vim/optimal.ts` e `src/vim/optimal.test.ts`
- `tests/regressions/T66-vim-optimal-timing-flake.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T66): specify vim timing flake fix`
- [ ] tests — `test(T66): add regression test for vim timing flake`
- [ ] models — pulado se não houver tipos novos
- [ ] behaviour — `fix(T66): …`
- [ ] quality — `chore(T66): pass check`
- [ ] docs — `docs(T66): record timing flake log`

## Log

- 2026-11-28: criada na revisão do lote, a partir do bloqueio da T61.
