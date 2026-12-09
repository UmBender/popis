---
id: T114
title: Caça ao WA sem título nas classes de bug
status: review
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
  `tests/regressions/T114-wa-classes-title.test.ts` (`wa config shows the visible text 'Classes de bug · 8 de 8 marcados'`).

## Files owned

- `src/ui/WaScreen.tsx`
- `tests/regressions/T114-wa-classes-title.test.ts`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
- 2026-12-09 — (batch) Passos 2 e 3 saíram num só commit por engano (a
  nota e o teste de regressão juntos); o teste falha pelo motivo certo
  (o texto visível não contém `Classes de bug`). Passo 4 (modelos): nada
  a produzir, só texto de JSX.
- 2026-12-09 — (batch) Teste renomeado para `.test.ts` (o Vitest só inclui `tests/**/*.test.ts`) e escrito com `createElement`.
- 2026-12-09 — (batch) Passos 5–7: o texto `Classes de bug · N de 8 marcados` agora é visível em `WaScreen.tsx`; `npm run check` verde. Teste: `tests/regressions/T114-wa-classes-title.test.ts`.
