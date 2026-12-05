---
id: ADR-T88-2
title: Blocos realizados em DailySessionRecord
status: accepted
kind: decision
date: 2026-12-05
task: T88
builds_on: [ADR-T24-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, storage]
---

# ADR-T88-2 Blocos realizados em DailySessionRecord

## Context

`DailySessionRecord` em `src/storage/adaptive.ts` (`popis.adaptive.v1`)
guardava apenas o resumo agregado da sessão diária (`finishedAt`, `week`, `mode`,
`accuracy`, `hitsPerMin`, `itemsCompleted`). Quando o Treino do dia já foi
concluído hoje, a tela inicial (T88) mostra os blocos realizados hoje marcados
com `✓`, mas registros antigos não possuem lista de blocos. Recalcular o plano
na tela inicial após o treino mudaria os blocos por causa das revisões
concluídas e da atualização de Elo.

## Decision

- Definir `DailyCompletedBlock = { readonly title: string; readonly durationMin: number }`
  e adicionar o campo opcional `readonly blocks?: readonly DailyCompletedBlock[]`
  a `DailySessionRecord` em `src/storage/adaptive.ts`, mantendo a chave
  `popis.adaptive.v1` sem migração de dados antigos.
- Em `isDailySessionRecord`, aceitar `blocks === undefined` (para carregar
  registros antigos sem perda) e, quando `blocks !== undefined`, exigir um
  array de objetos com `title` string não vazia e `durationMin` número finito
  positivo.
- `DailyScreen` (`src/ui/DailyScreen.tsx`) registra os blocos efetivamente
  executados durante a sessão e passa `blocks` ao chamar `appendDailySession`.
- Na tela inicial, uma sessão de hoje com `blocks` não vazio exibe a lista
  marcada com `✓`; uma sessão de hoje sem `blocks` (registro antigo) exibe
  apenas o resultado concluído e o botão de repetir o último treino.

## Alternatives considered

- **Recriar os blocos com `buildDailyPlan` na tela inicial** — não preserva os
  blocos que o jogador realmente concluiu antes de o plano ser recalculado.
- **Migrar para `popis.adaptive.v2`** — desnecessário para um campo opcional e
  quebraria compatibilidade direta com fixtures existentes.

## Consequences

- Sessões novas persistem os blocos concluídos sem quebrar registros antigos nem
  exigir migração.
- `compareDailyModes` e demais consumidores de `DailySessionRecord` não são
  afetados.

## Rollback plan

Remover o campo opcional `blocks` de `DailySessionRecord` e o envio em
`DailyScreen.tsx`, mantendo a leitura tolerante a campos extras, com commit
`revert(T88)` e ADR `kind: rollback`.
