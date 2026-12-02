---
id: ADR-T73-1
title: Sessões do batch pequenas, de um passo e sem resume
status: accepted
kind: decision
date: 2026-12-02
task: T73
builds_on: []
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T73-1 Sessões do batch pequenas, de um passo e sem resume

## Context

O batch divide cada task em duas fases (spec e impl), mas cada fase era uma
única sessão, retomada com `--resume` após limite de uso, queda de rede ou
reinício. Cada chamada de ferramenta reenvia o contexto inteiro, então o
custo cresce com os turnos e com o tamanho do contexto. Medido nos logs de
`.batch/logs`: sessões de 100 a 170 turnos, até 13 M de tokens de cache
lidos; e, depois de horas esperando o limite, o `--resume` reprocessava todo
o contexto antigo com o cache expirado. Em 14 minutos depois da volta do
limite, a retomada de uma sessão da T65 consumiu mais de 30% do limite do
dono sem produzir um commit.

## Decision

1. **Uma sessão, um passo do fluxo.** A sessão acha o próximo passo pelo git
   e pela nota, faz só ele, commita, escreve `step-done` e para. O runner
   abre uma sessão nova, com contexto vazio, para o passo seguinte.
2. **Teto de gasto por sessão** (`--max-budget-usd`, `BATCH_SESSION_BUDGET`,
   padrão 1,50 USD). Estourou: se o repositório mudou, uma sessão nova
   continua do git; se não mudou, conta como tentativa falha. Mais de
   `BATCH_MAX_SESSIONS` (30) sessões numa fase bloqueiam a task.
3. **Nunca `--resume` nem `--conversation`.** Toda sessão começa do estado
   do git, também depois de limite, rede ou queda.
4. **Sem progresso é tentativa falha**: `step-done` sem mudar a ponta da
   branch nem a árvore.
5. `batch.sh cost` mostra sessões, USD e o maior cache lido por task.

## Alternatives considered

- **Limitar turnos (`--max-turns`).** Não existe na versão do `claude` em
  uso; o teto de gasto cobre turnos e contexto juntos.
- **Manter `--resume` só quando o cache ainda vale.** Depende do tempo e do
  tamanho do contexto, e falha de forma cara e silenciosa.
- **Só trocar modelos (opus mais barato).** Não ataca o crescimento do
  contexto dentro de uma fase.

## Consequences

Cada sessão relê a nota e o git (poucos turnos) em vez de carregar o
histórico; o custo por passo fica limitado e a volta de um limite não
dispara uma retomada gigante. Passos grandes demais batem no teto e
bloqueiam, o que aponta um spec a quebrar. Há mais sessões por task, cada
uma com a sobrecarga de reler a nota. O agy não tem teto de gasto; só a
regra de um passo por sessão vale para ele.

## Rollback plan

Reverter o commit de `batch.sh`, `unattended.md` e `SKILL.md` (volta ao
`--resume` por fase) e marcar este ADR como `reverted` com um ADR
`kind: rollback`.
