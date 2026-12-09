---
id: T113
title: Caixas do CheckLine fora do esquadro
status: review
wave: 0
branch: fix/checkline-not-square
depends_on: []
adrs: []
tags: [task]
---

# T113 Caixas do CheckLine fora do esquadro

## Goal

As caixas do `CheckLine` são quadradas na tela e no Guia impresso (T91 AC-3).

## Bug

- **Reproduzir:** Maratona, **Guia**, **Imprimir** (pré-visualização).
- **Esperado:** caixas quadradas de 7,5 pt.
- **Obtido:** caixas ovais, de 18 × 10 px. Na tela, 20 × 17,6 px.
- **Causa:** o `padding` global de `input` (`src/ui/app.css`) vale para o
  checkbox com `appearance: none`.

## Spec

- **AC-1** — A caixa tem largura igual à altura, na tela e em `print`.
  *Test:* `tests/e2e/regression-T113-checkline-not-square.spec.ts`.

## Files owned

- `src/ui/common/CheckLine.css`, `src/ui/app.css`
- `tests/e2e/regression-T113-checkline-not-square.spec.ts`

## Log

- 2026-12-08: nota criada (ADR-T108-1), nas conferências manuais antes do
  push da `main` (`fec8fd8`).
- 2026-12-09: spec fechada; correção no `CheckLine.css` (zera o `padding`
  do checkbox), sem mexer na regra global de `input`.
- 2026-12-09: bug e correção. Causa: o `padding` global de `input` valia
  para o checkbox com `appearance: none`. Correção: `padding: 0` em
  `CheckLine.css` e no override de `print` do Guia (`app.css`), sem tocar
  na regra global. Teste: `regression-T113-checkline-not-square.spec.ts`
  (vermelho antes da correção). Passos 4 e 6 sem mudanças (sem modelos).
- Conferência manual: Maratona → Guia → Imprimir (pré-visualização).
