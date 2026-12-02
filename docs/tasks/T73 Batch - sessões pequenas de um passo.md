---
id: T73
title: Batch - sessões pequenas de um passo
status: review
wave: 0
branch: fix/batch-small-sessions
depends_on: []
adrs: [ADR-T73-1]
tags: [task]
---

# T73 Batch - sessões pequenas de um passo

## Goal

O runner do `batch-tasks` nunca acumula um contexto grande: uma sessão faz
um passo do fluxo, tem teto de gasto e, depois de qualquer interrupção, uma
sessão nova continua do git.

## Spec

Ferramenta de processo, sem código de `src/`. Os critérios foram provados
com um `claude` falso (script) num repositório temporário, rodando o
`batch.sh run` real.

- **AC-1** — a sessão que escreve `step-done` é seguida de uma sessão nova
  para o próximo passo. *Prova:* execução com `claude` falso, log
  `step done`.
- **AC-2** — `--max-budget-usd` vai em toda sessão do claude. *Prova:*
  o `claude` falso registra a ausência do flag; nada foi registrado.
- **AC-3** — sessão que estoura o teto com progresso é substituída por uma
  nova; sem progresso conta como tentativa. *Prova:* sessão 2 do `claude`
  falso (log `budget ... reached`).
- **AC-4** — `step-done` sem mudar o repositório é tentativa falha. *Prova:*
  sessão 4 do `claude` falso.
- **AC-5** — nenhuma sessão usa `--resume` ou `--conversation`. *Prova:* o
  `claude` falso registra o flag; nada foi registrado.
- **AC-6** — `batch.sh cost` lista sessões, USD e cache lido por task.

## Out of scope

- Teto de gasto para o agy (a CLI não tem flag).
- Retomar o batch em andamento (a T65 volta com `batch.sh run`).

## Files owned

- `.claude/skills/batch-tasks/batch.sh`, `unattended.md`, `SKILL.md`
- `docs/decisions/ADR-T73-1 …`

## Subtasks (one commit each)

- [x] spec — o ADR-T73-1 e esta nota
- [x] tests — não há suíte para o runner; verificação por execução
- [x] models — sem tipos
- [x] behaviour — `batch.sh`, `unattended.md`, `SKILL.md`
- [x] quality — `bash -n`, prettier
- [x] docs — esta nota

## Learning path

Não se aplica.

## Log

- 2026-12-02 — a T65 consumiu mais de 30% do limite em 14 minutos depois de
  o limite voltar: o runner retomou (`--resume`) uma sessão com contexto de
  8 M de cache lido. Medição nos logs: ADR-T73-1.
- O runner não tem testes automatizados; o `claude` falso foi um script
  descartável no scratchpad da sessão, não commitado. Se o runner crescer,
  vale uma task para uma suíte (bats ou Vitest) com esse falso.
- O flag `--max-turns` não existe nesta versão do `claude`; usado
  `--max-budget-usd`, que termina a sessão entre duas chamadas com
  `subtype: error_max_budget_usd`.
- Aviso: o runner exige 5 GB livres (`BATCH_MIN_FREE_GB`); sem espaço,
  o batch para na hora. Correção: os 3 GB citados antes foram medidos no
  `/tmp` (tmpfs); o disco real tem 96 GB livres.
