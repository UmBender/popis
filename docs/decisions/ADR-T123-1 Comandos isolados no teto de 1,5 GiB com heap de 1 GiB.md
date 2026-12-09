---
id: ADR-T123-1
title: Comandos isolados no teto de 1,5 GiB com heap de 1 GiB
status: accepted
kind: decision
date: 2026-12-10
task: T123
builds_on: ["[[ADR-T122-2 Sessões de agente com teto de 1,5 GiB]]"]
amends: ["[[ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU]]"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T123-1 Comandos isolados no teto de 1,5 GiB com heap de 1 GiB

## Context

Com a T48 e a T53 integradas, o `tsc --noEmit` precisa de cerca de 940 MB
e não termina com o heap de 768 MB do ADR-T122-1. O pedido do dono, como
ele mesmo esclareceu, é que o consumo total não passe de 1,5 GiB
(ADR-T122-2); o 1 GiB por comando foi o primeiro pedido.

## Decision

- Um comando rodado fora de uma sessão de agente ganha um escopo de
  `MemoryMax=1536M`, sem swap, igual ao teto da sessão.
- O heap padrão do Node passa a 1024 MB.
- Dentro de uma sessão nada muda: o comando fica no teto de 1,5 GiB da
  sessão e morre antes do agente.

## Alternatives considered

- **Heap maior só para o `tsc`, dentro de 1 GiB.** O pico de 938 MB fica
  rente ao teto, e o cache de páginas também conta: o kernel mataria o
  processo de vez em quando.
- **Diminuir o custo do `tsc`** (tipar os JSON grandes à mão, project
  references). Mexe em código de várias tasks e só adia o problema.

## Consequences

- Fora de uma sessão, um comando pode chegar a 1,5 GiB, e não mais a
  1 GiB.
- Numa sessão, agente mais `tsc` chega perto do teto. Se passar, o `tsc`
  morre primeiro, e o caminho é dividir o typecheck.

## Rollback plan

Voltar `MemoryMax` para 1G e o heap para 768 MB no `limit-shell.sh`, com o
typecheck dividido. Registrar isso num ADR `kind: rollback`.
