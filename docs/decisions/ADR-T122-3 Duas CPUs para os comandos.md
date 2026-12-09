---
id: ADR-T122-3
title: Duas CPUs para os comandos
status: accepted
kind: decision
date: 2026-12-10
task: T122
builds_on: []
amends: ["[[ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU]]", "[[ADR-T122-2 Sessões de agente com teto de 1,5 GiB]]"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T122-3 Duas CPUs para os comandos

## Context

Os ADR-T122-1 e ADR-T122-2 deixam cada comando npm numa CPU só. O dono
acha que o travamento de 2026-12-09 veio da memória, não da CPU, e pediu
uma CPU a mais.

## Decision

- O `limit-shell.sh` usa as duas primeiras CPUs que o processo pode usar,
  tanto no `taskset -c` quanto no `AllowedCPUs` do escopo de 1 GiB, dentro
  ou fora de uma sessão.
- Os tetos de memória continuam iguais: 1 GiB por comando e 1,5 GiB por
  sessão.
- O Vitest e o Playwright continuam com um worker. Um segundo worker
  dobraria o heap e não caberia no teto.

## Alternatives considered

- **Dois workers no Vitest.** Seriam dois heaps de 768 MB, acima de 1 GiB.

## Consequences

- O processo principal ganha folga para o compilador, o GC e o
  transformador do Vite, que rodam em paralelo ao worker. O ganho deve ser
  pequeno, já que os testes continuam num worker.
- Numa máquina de uma CPU, o limite fica nessa CPU.

## Rollback plan

Voltar a pegar só a primeira CPU no `limit-shell.sh` e registrar isso num
ADR `kind: rollback`.
