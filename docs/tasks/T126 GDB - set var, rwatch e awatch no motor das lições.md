---
id: T126
title: GDB - set var, rwatch e awatch no motor das lições
status: todo
branch: task/T126-gdb-set-var
depends_on: [T121]
adrs: []
tags: [task]
---

# T126 GDB - set var, rwatch e awatch no motor das lições

## Goal

Os exercícios executáveis do Aprender que pedem `set var`, `rwatch` ou
`awatch` rodam o comando de verdade e mostram a saída que o GDB mostraria.

## Spec

Achado na revisão da T121. O motor de sessão da T53
(`src/gdb/session.ts`) responde `Comando "set var" não faz parte deste
treino.` para `set var`, e não simula `rwatch`/`awatch`. Na unidade 8, os
dois exercícios executáveis são de `set var`: o AC-1 da T121 passa, mas o
comando canônico não roda.

- **AC-1** — `set var <var> = <expr>` muda a variável na parada atual, e
  o próximo `print` mostra o valor novo.
- **AC-2** — `rwatch` e `awatch` param na leitura (e, no `awatch`, também
  na escrita) da variável, com a mensagem do GDB.
- **AC-3** — o comando canônico de cada exercício executável da unidade 8
  roda sem a mensagem `não faz parte deste treino`.

Os testes de cada AC e o formato exato das mensagens são definidos no spec
da task (conferir com `npm run gdb:oracle`).

## Out of scope

- `call`, `catch throw` e os demais comandos recusados hoje.

## Files owned

- `src/gdb/session.ts` e seus testes

## Log

- 2026-12-10 — registrada na triagem da batch da T121 (decisão do dono).
