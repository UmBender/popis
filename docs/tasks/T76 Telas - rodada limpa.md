---
id: T76
title: Telas - rodada limpa
status: ready
wave: 0
branch: task/T76-clean-round
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T76 Telas - rodada limpa

## Goal

M3 do plano (U5; R2): todos os treinos usam o mesmo layout de rodada, só com o necessário para responder.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — Durante a rodada ficam só questão, campo, opções, tempo, acertos e a dica Esc para sair. *Teste:* `tests/e2e/coherence.spec.ts`.
- **AC-2** — O retorno de erro ou pulada aparece por pouco tempo; painéis, configurações, histórico e fila de veredictos somem, e a análise fica no resultado. *Teste:* `src/ui/TypingScreen.test.tsx`.

## Out of scope

- Mudar regras de pontuação ou geradores.

## Files owned

- `src/ui/`
- `tests/e2e/coherence.spec.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T76): …`
- [ ] tests — `test(T76): …`
- [ ] models — `feat(T76): …`
- [ ] behaviour — `feat(T76): …`
- [ ] quality — `chore(T76): …`
- [ ] docs — `docs(T76): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
