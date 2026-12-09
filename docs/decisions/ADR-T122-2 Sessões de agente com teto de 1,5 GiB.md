---
id: ADR-T122-2
title: Sessões de agente com teto de 1,5 GiB
status: accepted
kind: decision
date: 2026-12-10
task: T122
builds_on: ["[[ADR-T81-1 Sessões do batch num sandbox, com proteção de refs]]"]
amends: ["[[ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU]]"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T122-2 Sessões de agente com teto de 1,5 GiB

## Context

O ADR-T122-1 limita cada comando npm a 1 GiB, mas o agente fica de fora.
O dono quer outra coisa: implementando tasks, rodando o batch ou planejando,
o consumo total, agente mais comandos, não deve passar de 1,5 GiB.

Três fatos pesam aqui:

- Um escopo criado com `systemd-run --scope` de dentro de outro escopo fica
  ao lado dele, e não dentro. Por isso o escopo de 1 GiB de um comando
  escaparia do teto da sessão.
- O runner do batch já se punha num escopo, mas com `MemoryMax=4608M` e
  1 GiB de swap.
- Uma sessão interativa do Claude Code nasce no escopo da sessão gráfica, e
  não dá para limitar esse escopo sem limitar o desktop todo.

## Decision

- **Teto da sessão:** `MemoryMax=1536M`, `MemoryHigh=1280M` (o kernel
  aperta antes de matar) e `MemorySwapMax=0`, com `POPIS_LIMITED=1` no
  ambiente.
  - O batch aplica esse teto ao runner inteiro por padrão: todas as
    sessões, Claude ou agy, e seus comandos. `BATCH_MEMORY_MAX` e
    `BATCH_MEMORY_HIGH` continuam como escape para os testes do runner.
  - Para sessões interativas, o lançador `scripts/limited-session.sh`
    (`scripts/limited-session.sh claude`) aplica o mesmo teto.
- **Comandos dentro da sessão:** com `POPIS_LIMITED=1`, o `limit-shell.sh`
  não abre escopo novo. Ele aplica a CPU única e o heap de 768 MB e sobe o
  `oom_score_adj` do comando para 500. Se o teto estourar, o kernel mata o
  comando (o teste, o lint) antes do agente.
- **Aviso:** um hook `SessionStart` do Claude Code
  (`scripts/session-limit-check.sh`) avisa quando a sessão começou fora de
  um teto de até 1,5 GiB. O agente passa então a embrulhar os comandos
  pesados e lembra o dono de abrir a sessão pelo lançador.
- Fora de uma sessão de agente, vale o ADR-T122-1: cada comando npm em 1 GiB.

## Alternatives considered

- **Mover o processo do agente para um escopo já criado.** Isso exige
  escrever no cgroup da sessão gráfica, o que o usuário não pode fazer.
- **Limitar o escopo da sessão gráfica.** Limitaria o desktop inteiro.
- **Teto do batch só nos comandos, como no ADR-T122-1.** O agente (Claude
  ou agy) e o Chromium do e2e somariam por fora do teto.

## Consequences

- Um comando que passe do teto morre e falha o gate, sem travar a máquina.
  O agente, com prioridade menor de morte, sobrevive e pode reportar.
- Num batch, o pico de um comando somado ao agente fica perto do teto:
  cobertura com cerca de 940 MB mais cerca de 300 MB do agente. O
  `MemoryHigh` deixa o sistema mais lento antes do limite.
- Uma sessão interativa aberta só com `claude` não fica limitada, e o hook
  apenas avisa. A garantia depende de o dono abrir a sessão pelo lançador.

## Rollback plan

Voltar os padrões do batch para 3584M/4608M com 1 GiB de swap, apagar o
lançador e o hook, e tirar o ramo `POPIS_LIMITED` do `limit-shell.sh`.
Registrar isso num ADR `kind: rollback`.
