---
id: T127
title: GDB - rótulo do cartão de Saída sem a resposta
status: todo
branch: task/T127-gdb-out-card-label
depends_on: [T28]
adrs: []
tags: [task]
---

# T127 GDB - rótulo do cartão de Saída sem a resposta

## Goal

O cartão de Saída do GDB no Revisar não mostra a resposta antes de ser
aberto.

## Spec

Achado na revisão da T28. O AC-1 da T28 define o rótulo do cartão de Saída
como `<comando> → <valor>` (`src/storage/review.ts`), e o AC-6 manda o
Revisar mostrá-lo. O jogador vê o valor esperado antes de abrir o cartão.

- **AC-1** — o rótulo de um cartão de Saída novo é só o comando.
- **AC-2** — cartões de Saída já guardados com o rótulo antigo passam a
  mostrar só o comando (migrar ao carregar ou montar o rótulo na tela;
  decidir no spec).

## Out of scope

- Rótulos dos cartões de Comandos e de Sessão.

## Files owned

- `src/storage/review.ts` e seus testes
- `src/ui/gdb/ReviewCard.tsx` (se o rótulo passar a ser montado na tela)

## Log

- 2026-12-10 — registrada na triagem da batch da T28 (decisão do dono).
