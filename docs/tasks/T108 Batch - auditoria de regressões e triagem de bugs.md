---
id: T108
title: Batch - auditoria de regressões e triagem de bugs
status: review
wave: 0
branch: fix/batch-regression-audit
depends_on: []
adrs: [ADR-T108-1]
tags: [task]
---

# T108 Batch - auditoria de regressões e triagem de bugs

## Goal

O batch aceita o teste de regressão que a própria task cria, e todo agente
sabe o que fazer com um bug achado durante o desenvolvimento.

## Bug

Na T93 (2026-12-08) o commit que **criava**
`tests/regressions/T93-challenge-vim-motion-drill.test.ts` reprovou na
auditoria de testes, que tentou revertê-lo e marcou a task `blocked-owner`.
Causa: `audit_commit` recusava qualquer arquivo sob `tests/regressions/`,
inclusive um novo.

## Spec

- **AC-1** — A task pode criar um teste de regressão e depois repará-lo.
  *Test:* `test_batch.py::AuditTest::test_audit_accepts_new_regression_test`
- **AC-2** — Mudar, apagar ou renomear um teste de regressão que já existia
  na base da task continua revertido. *Test:*
  `AuditTest::test_audit_reverts_regression_change`,
  `…_regression_delete`, `…_regression_rename`
- **AC-3** — As regras de triagem de bugs (ADR-T108-1) estão no `AGENTS.md`,
  em `implement-task` e nas instruções do batch. Conferência: leitura.

## Out of scope

- Desbloquear a T93 e a cobertura que já falha na pilha de branches.

## Files owned

- `.claude/skills/batch-tasks/` (`batch.sh`, `tests/test_batch.py`,
  `SKILL.md`, `unattended.md`, `unattended-agy.md`)
- `.claude/skills/implement-task/SKILL.md`
- `AGENTS.md`
- `docs/decisions/ADR-T108-1 …`

## Subtasks (one commit each)

- [x] spec — `docs(T108): …`
- [x] tests — `test(T108): …`
- [x] behaviour — `fix(T108): …`
- [x] docs — `docs(T108): …`

## Log

- 2026-12-08: sem passo de modelos (não há tipos novos). O teste de
  regressão fica em `test_batch.py`, junto dos demais testes do runner,
  porque o bug é em `batch.sh`.
- 2026-12-08: auditoria passa a comparar com o ponto de partida da branch
  (`merge-base` com a base) e usa `--no-renames`. Os 52 testes de
  `test_batch.py` passam.
