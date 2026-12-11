---
id: ADR-T126-1
title: Leituras de memória do interpretador para rwatch e awatch
status: accepted
kind: decision
date: 2026-12-10
task: T126
builds_on: []
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T126-1 Leituras de memória do interpretador para rwatch e awatch

## Context

O motor de sessão (`src/gdb/session.ts`) só vê eventos de linha, chamada,
retorno e falha da `Machine`. Um `watch` funciona comparando o valor a cada
linha, mas uma leitura não muda nada: sem saber das leituras, `rwatch` e
`awatch` nunca parariam.

## Decision

- A `Machine` (`src/gdb/interp/machine.ts`) guarda um log das leituras que o
  programa faz (`load`): `MemoryRead = { address, size, line, depth }`, com a
  linha e a profundidade da ativação que executava. As leituras do gdb (o
  `print` lê os bytes direto) não entram no log.
- `Machine.takeReads()` devolve o log desde a última chamada e o esvazia.
- O motor chama `takeReads()` a cada evento de linha, antes de conferir os
  `watch`: as leituras são da linha anterior. Uma vigia de leitura (`rwatch`)
  ou de acesso (`awatch`) cujo endereço cruza uma leitura para **no meio da
  linha que leu** (`0x… in main () at sol.cpp:9`), com `Value = <valor>`. O
  evento de linha consumido volta pelo mecanismo de `replay` já usado nos
  cabeçalhos de `for`.
- Uma linha que lê e escreve a variável (`cur += a[r]`) dá **uma** parada de
  `awatch`, como mudança (`Old value`/`New value`, no início da linha
  seguinte), igual ao gdb real.
- `set var <v> = <expr>`: `Machine.assign(level, name, value)` grava o valor
  avaliado (convertido ao tipo da variável) na memória do quadro; não imprime
  nada.

## Alternatives considered

- **Eventos `read` no gerador `run()`** — `load` não é gerador; mudar isso
  mexeria em todo o avaliador. O log cumpre o mesmo papel.
- **Novo modelo de memória** — fora do escopo (o dono pediu bloqueio nesse
  caso).

## Consequences

`watch` não muda. O log cresce só entre dois eventos de linha. Leituras de
sub-instrução (a ordem exata das instruções de máquina) não são modeladas:
basta a linha.

## Rollback plan

Reverter os commits da T126; `rwatch`, `awatch` e `set var` voltam a ser
recusados.
