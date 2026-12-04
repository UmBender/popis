---
id: T77
title: Telas - aulas em três etapas
status: ready
wave: 0
branch: task/T77-lesson-flow
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T77 Telas - aulas em três etapas

## Goal

M4 do plano (U12, U13; R3): as aulas de Vim, GDB, Shell e Regex seguem um fluxo comum, Entender → Ver → Praticar.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Só a etapa atual aparece, com indicador; dá para voltar e pular, e aula concluída pode abrir na prática. *Teste:* `src/ui/VimScreenLearn.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`, `src/ui/ShellScreenLearn.test.tsx`, `src/ui/RegexScreenLearn.test.tsx`.
- **AC-2** — Em Ver nada toca sozinho: o exemplo avança por tecla, mostra o que foi digitado e o que mudou, com reprodução automática opcional. *Teste:* `src/ui/VimScreenLearn.test.tsx`.
- **AC-3** — Praticar só recebe o foco quando a pessoa chega nela. *Teste:* `src/ui/GdbScreenLearn.test.tsx`.

## Out of scope

- Conteúdo novo de aula.

## Files owned

- `src/ui/`
- `docs/decisions/` (ADR novo que muda o autoplay do ADR-T16-1)

## Subtasks (one commit each)

- [ ] spec — `docs(T77): …`
- [ ] tests — `test(T77): …`
- [ ] models — `feat(T77): …`
- [ ] behaviour — `feat(T77): …`
- [ ] quality — `chore(T77): …`
- [ ] docs — `docs(T77): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: o app abre na
  tela inicial (testes que renderizam o `App` saem dela com
  `src/ui/testing/leaveHome.ts`); durante uma rodada painéis de opções,
  histórico e referência não são montados, inclusive no `DailyScreen`. As
  etapas das aulas não são rodada. Teste em `tests/regressions/` precisa ser
  `.test.ts` (o Vitest não pega `.tsx` ali).
