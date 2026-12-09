---
id: T112
title: Seletor de nível empilhado na vertical
status: review
wave: 0
branch: fix/level-picker-column
depends_on: []
adrs: []
tags: [task]
---

# T112 Seletor de nível empilhado na vertical

## Goal

O seletor de nível volta a ser uma linha segmentada que quebra quando precisa,
como no protótipo aprovado (`docs/proposals/telas/b/configuracao-codigo.html`).

## Bug

- **Reproduzir:** abrir STL, Vim Movimento, Vim Edição, GDB Comandos, GDB
  Saída, Shell Comandos ou Regex Prática, em 1280 px.
- **Esperado:** níveis lado a lado.
- **Obtido:** um nível por linha.
- **Causa:** a regra antiga `.levels { flex-direction: column }` de
  `src/ui/app.css` (`c94a5bb`) alcança o `.levels` do `LevelPicker`.

## Spec

- **AC-1** — Em 1280 px, os níveis do `LevelPicker` ocupam menos linhas que o
  número de opções. *Test:*
  `tests/e2e/regression-T112-level-picker-column.spec.ts`.

## Files owned

- `src/ui/app.css` (regra `.levels` antiga, usada só pelo `LevelPicker`)
- `tests/e2e/regression-T112-level-picker-column.spec.ts`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
- 2026-12-09: teste de regressão `regression-T112-level-picker-column.spec.ts`
  commitado vermelho antes da correção. Correção: a regra `.levels` antiga de
  `app.css` era usada só pelo `LevelPicker`, então foi removida (o
  `LevelPicker.css` já define o layout em linha que quebra). Passos 6 sem
  mudanças além do `npm run check` verde. Conferência manual: ver os sete
  drills em 1280 px e em largura de celular.
