---
id: T79
title: Telas - menu agrupado que expande
status: ready
wave: 0
branch: task/T79-grouped-menu
depends_on: [T75]
adrs: []
tags: [task, ui]
---

# T79 Telas - menu agrupado que expande

## Goal

M6 do plano (U4): o menu passa a seis grupos (Hoje, Cálculo, Código, Maratona, Referência, Agenda) que expandem, como em `telas/b/menu.html`.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Todos os itens ficam nos seis grupos; Código mantém os tópicos Digitação, Vim, GDB, Shell e Regex. *Teste:* `src/ui/shell/sections.test.ts`.
- **AC-2** — Fechado, cada grupo mostra o nome e um dado útil, com texto alternativo quando não há histórico. *Teste:* `src/ui/shell/Shell.test.tsx`.
- **AC-3** — Clique ou teclado abre um grupo por vez; os atalhos numéricos não mudam. *Teste:* `src/ui/shell/Shell.test.tsx`.
- **AC-4** — A abertura tem animação curta (cerca de 180 ms), desligada com `prefers-reduced-motion`, e nada rola a partir de 1280×720. *Teste:* `tests/e2e/menu.spec.ts`.

## Out of scope

- Busca global, paleta de comandos, atalhos novos, favoritos e recentes.

## Files owned

- `src/ui/shell/`
- `tests/e2e/menu.spec.ts`
- `docs/architecture/Telas.md`

## Subtasks (one commit each)

- [ ] spec — `docs(T79): …`
- [ ] tests — `test(T79): …`
- [ ] models — `feat(T79): …`
- [ ] behaviour — `feat(T79): …`
- [ ] quality — `chore(T79): …`
- [ ] docs — `docs(T79): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: o app abre na
  tela inicial, sem item marcado na árvore. `src/ui/testing/leaveHome.ts`
  abre a pasta e clica no `radio` do item: se o menu mudar de marcação, o
  helper muda junto (só o caminho até a tela). Vale o mesmo para os
  comandos `click radio …` da skill `.claude/skills/run-popis/SKILL.md`. A
  tela inicial tem de continuar cabendo em 1280×720
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`).
