---
id: T114
title: Caça ao WA sem título nas classes de bug
status: in-progress
wave: 0
branch: task/T114-wa-classes-title
depends_on: []
adrs: []
tags: [task]
---

# T114 Caça ao WA sem título nas classes de bug

## Goal

A configuração do Caça ao WA diz o que as caixas marcam.

## Bug

- **Reproduzir:** Maratona, **Caça ao WA**.
- **Esperado:** `Classes de bug · 8 de 8 marcados`, como em
  `docs/proposals/telas/b/configuracao-maratona.html`.
- **Obtido:** só `8 de 8 marcados`; o nome do grupo existe apenas como
  `aria-label`.

## Spec

- **AC-1** — O texto **Classes de bug** aparece na configuração. *Test:*
  `tests/regressions/T114-wa-classes-title.test.tsx` (`wa config shows the visible text 'Classes de bug · 8 de 8 marcados'`).

## Files owned

- `src/ui/WaScreen.tsx`
- `tests/regressions/T114-wa-classes-title.test.tsx`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
