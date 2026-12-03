---
id: T75
title: Telas - tela inicial
status: ready
wave: 0
branch: task/T75-home-screen
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T75 Telas - tela inicial

## Goal

M2 do plano (U1, U2, U3; R1, R5): o app abre numa tela inicial com o próximo treino, o resumo da semana e os contests, como em `telas/b/inicio.html` e `inicio-celular.html`.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Abrir ou recarregar mostra a tela inicial (links diretos para a Referência continuam valendo), e um único Enter começa o próximo bloco do Treino do dia; com o plano concluído, sugere o último treino usado. *Teste:* `src/ui/App.test.tsx`, `tests/e2e/identity.spec.ts`.
- **AC-2** — O próximo treino traz o motivo em uma linha e a duração. *Teste:* `src/ui/App.test.tsx`.
- **AC-3** — O resumo mostra os dias com treino nos últimos 7, até 3 habilidades mais fracas e a tendência contra a semana anterior, comparando só tentativas da mesma configuração e nível. *Teste:* `src/ui/home/summary.test.ts`.
- **AC-4** — Aparecem os contests em andamento e os 5 próximos, com data, hora, quanto falta e link para a Agenda. *Teste:* `src/ui/App.test.tsx`.
- **AC-5** — No computador a tela ocupa a janela inteira, em colunas, sem rolagem a partir de 1280×720; em 390 px usa uma coluna sem rolagem horizontal. *Teste:* `tests/e2e/home.spec.ts`, `tests/e2e/mobile.spec.ts`.
- **AC-6** — A marca `popis` leva à tela inicial. *Teste:* `src/ui/shell/Shell.test.tsx`.

## Out of scope

- Menu agrupado (T79).
- Fontes e identidade (T80).

## Files owned

- `src/ui/`
- `tests/e2e/`

## Subtasks (one commit each)

- [ ] spec — `docs(T75): …`
- [ ] tests — `test(T75): …`
- [ ] models — `feat(T75): …`
- [ ] behaviour — `feat(T75): …`
- [ ] quality — `chore(T75): …`
- [ ] docs — `docs(T75): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
