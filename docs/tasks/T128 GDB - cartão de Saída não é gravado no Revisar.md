---
id: T128
title: GDB - cartão de Saída não é gravado no Revisar
status: review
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
  Revisar consegue abrir e corrigir, preservando o restante do baralho e a
  compatibilidade com cartões antigos já gravados sem tags.
  - `tests/regressions/T128-gdb-out-card-persist.test.ts`:
    `recordGdbOutputReview` grava itens gerados com `BigInt`/`MemoryState`
    (todos os níveis e tipos) e `loadReviewCards` os lê de volta iguais,
    sem perder cartões concomitantes no baralho; o cartão abre no Revisar
    (`GdbReviewCard`) e corrige via `checkOutput`.
  - `src/storage/review-gdb.test.ts`: round-trip de `gdb-out` via
    `loadReviewCards` (incluindo `MemoryState` com `bigint`, `Uint8Array` e
    `Map`) e compatibilidade retroativa com cartões antigos em JSON simples.

## Out of scope

- O rótulo do cartão (T127).

## Files owned

- `src/storage/review.ts` e seus testes
- `tests/regressions/T128-gdb-out-card-persist.test.ts`

## Subtasks

- [x] Spec
- [x] Testes
- [x] Comportamento (AC-1)
- [x] Qualidade
- [x] Docs

## Log

- 2026-12-10 — registrada durante a T127.
- 2026-12-14 — UNATTENDED CHOICE: serializar `bigint`, `Map` e `Uint8Array`
  com replacer/reviver JSON com tags em `src/storage/review.ts`, mantendo
  intacto o contrato de `GdbOutputItem`/`MemoryState` e a compatibilidade com
  baralhos antigos em JSON simples (seguindo o padrão do plano em
  `.batch/plan.md`).
- 2026-12-14 — passo 4 (modelos) sem código: não há tipos nem assinaturas
  novos; a correção usa replacer/reviver interno em `loadReviewCards` e
  `saveReviewCards`.
- 2026-12-14 — TEST REPAIR: `src/storage/review-gdb.test.ts`, id
  `"gdb.out#bad-tag"` casava com `COLOR_LITERAL` em `tests/colors.test.ts`,
  trocado para `"gdb.out#invalid-tag"` (mantém o mesmo teste de AC-1) e
  adicionado round-trip de `Map`/`Array` compartilhados.
- 2026-12-14 — passo 5–6 (comportamento e qualidade): além de `bigint`, `Map`
  e `Uint8Array`, o tipo `StructType` em `ponteiro` níveis 2–3 é cíclico
  (`Node.fields[1].type.to === Node`); implementado `encodeTaggedValue` /
  `decodeTaggedValue` em `src/storage/review.ts` (tags `bigint`, `u8`, `map`,
  `arr`, `obj`, `ref`) reusando `readJson`/`tryWriteJson` de `src/storage/kv.ts`.
  Cobertura em `src/storage/review.ts`: 100% linhas/statements/funções nos
  testes do módulo; `npm run check` verde (404 arquivos de teste).
- 2026-12-14 — Manual checks: errar um item do treino GDB Saída no navegador,
  recarregar a página e verificar que o cartão aparece e corrige em *Revisar*
  (Playwright E2E local pulado por ausência do binário do navegador na
  sandbox).
