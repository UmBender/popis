---
id: T128
title: GDB - cartão de Saída não é gravado no Revisar
status: todo
branch: task/T128-gdb-out-card-persist
depends_on: [T28]
adrs: []
tags: [task]
---

# T128 GDB - cartão de Saída não é gravado no Revisar

## Goal

Um erro na Saída do GDB cria um cartão que continua no Revisar.

## Spec

Achado durante a T127; já está na `main`.

- **Como reproduzir:** chamar `recordGdbOutputReview` com um erro num item de
  `generateOutputItem` e depois `loadReviewCards` no mesmo store.
- **Esperado:** o cartão `gdb-out` é lido de volta.
- **Obtido:** o baralho não é gravado. O item guarda valores `BigInt` (por
  exemplo em `src/gdb/out-drill/values.ts`), `JSON.stringify` lança
  `TypeError` e `tryWriteJson` engole o erro. Numa sonda com 200 seeds por
  nível (1 a 3), todos os itens falharam, em todos os tipos. A gravação
  inclui o baralho inteiro, então as outras mudanças da mesma chamada também
  se perdem.

- **AC-1** — um cartão de Saída gravado é lido de volta com um item que o
  Revisar consegue abrir e corrigir. *Teste:* regressão em
  `tests/regressions/`, commitada vermelha antes da correção.

## Out of scope

- O rótulo do cartão (T127).

## Files owned

- `src/storage/review.ts` e seus testes
- `tests/regressions/T128-gdb-out-card-persist.test.ts`

## Log

- 2026-12-10 — registrada durante a T127.
