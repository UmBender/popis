---
id: T78
title: Telas - configuração, Revisar, Evolução e Referência legíveis
status: ready
wave: 0
branch: task/T78-readable-screens
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T78 Telas - configuração, Revisar, Evolução e Referência legíveis

## Goal

M5 do plano (U6, U7, U8; R4): telas de configuração coerentes e Revisar, Evolução e Referência fáceis de ler.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

- **AC-1** — As telas de configuração usam os mesmos componentes de campo, grupo de opções e botão Começar, na mesma ordem e espaçamento. *Teste:* `src/ui/coherence.test.tsx`.
- **AC-2** — Revisar mostra o texto com o cursor marcado e a resposta esperada, sem crases cruas. *Teste:* `src/ui/ReviewScreen.test.tsx`.
- **AC-3** — O seletor da Evolução mostra texto legível, nunca a chave crua. *Teste:* `tests/e2e/progress.spec.ts`.
- **AC-4** — A Referência separa lista e verbete com respiro, e a busca continua. *Teste:* `src/ui/RefScreen.test.tsx`.

## Out of scope

- Verbetes novos da Referência.

## Files owned

- `src/ui/`
- `tests/e2e/progress.spec.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T78): …`
- [ ] tests — `test(T78): …`
- [ ] models — `feat(T78): …`
- [ ] behaviour — `feat(T78): …`
- [ ] quality — `chore(T78): …`
- [ ] docs — `docs(T78): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: no `DailyScreen`
  os painéis `options` e `history` só existem sem bloco em andamento
  (`inRound`); a AC-1 não pode desfazer isso
  (`tests/regressions/T76-daily-round-panels.test.ts`). Teste em
  `tests/regressions/` precisa ser `.test.ts`.
