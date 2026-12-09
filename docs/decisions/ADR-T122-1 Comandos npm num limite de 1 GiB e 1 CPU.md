---
id: ADR-T122-1
title: Comandos npm num limite de 1 GiB e 1 CPU
status: accepted
kind: decision
date: 2026-12-10
task: T122
builds_on: ["[[ADR-0003 Suíte rápida e execução por fase no batch]]", "[[ADR-T81-1 Sessões do batch num sandbox, com proteção de refs]]"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T122-1 Comandos npm num limite de 1 GiB e 1 CPU

## Context

Em 2026-12-09, uma cobertura completa do Vitest rodou sem limite e travou o
PC do dono: vários workers e o Chromium, tudo ao mesmo tempo. O dono pediu
que todo trabalho no popis fique em no máximo 1 GiB de memória e uma CPU, e
que isso valha para o projeto, não só para um agente.

## Decision

- O `.npmrc` define `script-shell = ./scripts/limit-shell.sh`. Assim todo
  `npm run` e `npx` passa pelo shell limitador, e as strings do
  `package.json` não mudam.
- Com o `systemd-run --user` disponível, o shell roda o comando num escopo
  com `MemoryMax=1G`, `MemorySwapMax=0` e `AllowedCPUs` de uma CPU, sob
  `taskset`. Os processos filhos (workers, Chromium, servidor do Vite) ficam
  dentro do mesmo escopo.
- Sem `systemd-run` (CI, sandbox do batch), restam a CPU única do `taskset`
  e o heap do Node, e o shell imprime um aviso.
- `NODE_OPTIONS=--max-old-space-size=768` e `UV_THREADPOOL_SIZE=1`.
- `POPIS_LIMITED=1` marca quem já está dentro do limite. Um `npm run`
  aninhado (o `check` chama `lint`, `test` …) roda no mesmo escopo, e o
  total fica em 1 GiB.
- O Vitest roda com `maxWorkers: 1` e o Playwright com `workers: 1`.
- O `eslint .` inteiro precisa de mais de 768 MB de heap. Por isso o
  `npm run lint` passa a ser `scripts/lint.mjs`, que roda o ESLint em lotes
  por pasta, um processo por vez, com as mesmas regras.

## Alternatives considered

- **Prefixar cada script do `package.json`.** Esquecer um script novo
  deixaria um buraco, e testes existentes conferem essas strings.
- **Só nas sessões de agente** (hook do Claude Code e o batch). O dono
  rodando `npm run coverage` no terminal ficaria sem limite.
- **`ulimit -v`.** O V8 reserva muito espaço virtual, e o Node não sobe com
  1 GiB de espaço de endereços.
- **Exceção de 2 GiB para o lint.** O dono preferiu os lotes.

## Consequences

- A suíte, a cobertura e o e2e ficam mais lentos, porque rodam em um worker.
  No PC do dono: cobertura em cerca de 5 min e e2e em cerca de 10 min.
- Na CI e no sandbox do batch o teto de memória não é rígido: valem só o
  heap e a CPU única.
- Um comando que precise de mais de 1 GiB falha em vez de travar a máquina.
  O caminho é dividi-lo, como o lint, ou registrar uma exceção num ADR.

## Rollback plan

Apagar a linha `script-shell` do `.npmrc`. O `lint.mjs` e os workers únicos
podem ficar, porque não dependem do shell. Registrar isso num ADR
`kind: rollback`.
