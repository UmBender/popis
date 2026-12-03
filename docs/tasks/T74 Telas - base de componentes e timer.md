---
id: T74
title: Telas - base de componentes e timer
status: ready
wave: 0
branch: task/T74-ui-base
depends_on: []
adrs: []
tags: [task, ui]
---

# T74 Telas - base de componentes e timer

## Goal

M1 do plano (U9, U10, U11; R6): escala única de tipografia e espaçamento, componentes comuns de interface e um hook de timer, usados pelas tasks seguintes.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Há uma escala de poucos degraus de fonte e espaçamento em variáveis CSS, e os componentes comuns a usam. *Teste:* `src/ui/coherence.test.tsx`.
- **AC-2** — Botão, cartão, tabela e faixa de aviso são componentes comuns, com CSS por componente; `app.css` só diminui. *Teste:* `src/ui/coherence.test.tsx`.
- **AC-3** — Um hook de timer com relógio injetado substitui os laços próprios nas telas migradas. *Teste:* `src/ui/useTimer.test.tsx`.
- **AC-4** — Nenhum literal de cor fora de `theme.css`. *Teste:* `tests/colors.test.ts`.

## Out of scope

- Mudar a aparência das telas (M2 a M7).
- Código fora de `src/ui/`.

## Files owned

- `src/ui/`

## Subtasks (one commit each)

- [ ] spec — `docs(T74): …`
- [ ] tests — `test(T74): …`
- [ ] models — `feat(T74): …`
- [ ] behaviour — `feat(T74): …`
- [ ] quality — `chore(T74): …`
- [ ] docs — `docs(T74): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
