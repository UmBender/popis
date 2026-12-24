---
id: T171
title: Screenshots - abrir o grupo do menu
status: todo
branch: task/T171-screenshots-menu-group
depends_on: []
adrs: []
tags: [task]
---

# T171 Screenshots - abrir o grupo do menu

## Goal

`npm run screenshots` volta a capturar os itens que estão em grupos fechados do
menu.

## Spec

- **Como reproduzir:** `npm run screenshots` (visto durante a T170, ao capturar
  um item do grupo Cálculo).
- **Esperado:** todos os itens de `ITEMS` são capturados.
- **Obtido:** `locator.click: Timeout 3000ms exceeded`. Desde a T79 um grupo
  fechado do menu fica inerte, e o script clica no rádio sem abrir o grupo
  (`tests/e2e/tree.ts` mostra como abrir).
- **AC-1** — O script abre o grupo do item antes de clicar. *Teste:* a definir
  no passo de spec.

## Out of scope

- Regravar as capturas antigas.

## Files owned

- `scripts/screenshots.mjs`

## Log

- **2026-12-23.** Achado durante a [[T170 Cálculo - valor absoluto]].
