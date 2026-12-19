---
id: ADR-T146-1
title: Oráculo da biblioteca grava saída, estresse e digest por grupo
status: accepted
kind: decision
date: 2026-12-19
task: T146
builds_on:
  - "[[ADR-T144-1 Biblioteca própria com autoria, licença MIT e verbetes por grupo]]"
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T146-1 Oráculo da biblioteca grava saída, estresse e digest por grupo

## Context

O `npm run check` roda sem g++, mas cada verbete precisa de uma saída de
exemplo real e de um estresse aprovado. Um resultado gravado pode ficar
velho quando o código muda.

## Decision

- `npm run lib:oracle [-- <grupo>]` (`scripts/lib-oracle.mjs`) processa um
  verbete por vez e reescreve `src/lib/entries/<grupo>/outputs.ts` com
  `outputs` (saída do exemplo) e `checks` (`{ source, stress: "passed" }`).
  Se algo falhar (erro, aviso, sanitizer, asserção), o script sai com erro e
  não escreve o grupo.
- **Unidade do exemplo:** se o `<id>.example.cpp` tem `#include`, ele é um
  programa inteiro e compila sozinho. Senão, compila-se
  `#include <bits/stdc++.h>`, `using namespace std;`, o template e o exemplo.
  Flags: `-std=gnu++20 -O2 -Wall`, e qualquer diagnóstico reprova.
- **Estresse:** `src/lib/stress/<grupo>/<id>.cpp` (o campo `stress` do
  verbete é `<grupo>/<id>.cpp`), compilado com `-std=gnu++20 -O1 -g
  -fsanitize=address,undefined -fno-sanitize-recover=all
  -I src/lib/entries -I src/lib/stress`. Todo verbete tem um, inclusive os de
  `infra`. As seeds são fixas (`test::gen`).
- **Digest:** `source` é o SHA-256 (hex) de
  `[código, exemplo, entrada ou "", estresse, test.h].join("\0")`. O Vitest
  recalcula e reprova um resultado velho.
- **Carga sob demanda:** quem usa a biblioteca chama `loadLibrary()`
  (`src/lib/load.ts`), que faz `import("./entries")`.

## Alternatives considered

- **Rodar g++ no Vitest** — o `check` passaria a depender do compilador.
- **Gravar só "aprovado"** — um código mudado continuaria aprovado.

## Consequences

Mudar um template, exemplo, estresse ou o `test.h` exige rodar o oráculo do
grupo de novo. Um import estático de `src/lib/entries.ts` a partir do app
quebra o teste do chunk inicial.

## Rollback plan

Reverter a task; o formato dos verbetes (ADR-T144-1) não muda.
