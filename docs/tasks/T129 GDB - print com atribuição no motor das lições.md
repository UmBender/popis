---
id: T129
title: GDB - print com atribuição no motor das lições
status: todo
branch: fix/gdb-print-assign
depends_on: [T126]
adrs: []
tags: [task]
---

# T129 GDB - print com atribuição no motor das lições

## Goal

`print <v> = <expr>`, ensinado na unidade 8 junto com `set var`, muda a
variável e mostra o valor novo.

## Spec

Achado durante a T126; já acontece na `main`.

- **Reproduzir:** numa sessão parada com `int x = 1;` no escopo, digitar
  `print x = 10` e depois `print x`.
- **Esperado:** `$1 = 10` e `$2 = 10`, como no gdb.
- **Obtido:** `unexpected character "="` e depois `$1 = 1`.

Os critérios de aceite e os testes são definidos no spec da task; o teste de
regressão vem antes da correção.

## Out of scope

- Os demais comandos recusados pelo motor.

## Files owned

- `src/gdb/session.ts` e seus testes
- `tests/regressions/T129-print-assign.test.ts`

## Log

- 2026-12-10 — registrada durante a T126.
