---
id: ADR-T110-1
title: Testes não trocam módulos com vi.mock
status: accepted
kind: decision
date: 2026-12-08
task: T110
builds_on: [ADR-0003]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T110-1 Testes não trocam módulos com vi.mock

## Context

Com `isolate: false` (ADR-0003), arquivos de teste que rodam no mesmo worker
dividem o cache de módulos. Um `vi.mock` não alcança um módulo que um arquivo
anterior já importou: o resultado depende de quais arquivos caíram juntos e em
que ordem, e isso muda com a carga da máquina.

## Decision

Testes não usam `vi.mock` nem `vi.doMock`. O que um teste precisa trocar entra
por parâmetro (prop, argumento), com o valor real como padrão, como o relógio
e o RNG. `vi.spyOn` e `vi.fn`, desfeitos no `afterEach`, continuam liberados.

`tests/regressions/T110-kactl-link-flake.test.ts` falha se um arquivo de teste
usar `vi.mock` ou `vi.doMock`.

## Alternatives considered

- **`isolate: true`** — corrige tudo, mas desfaz o ganho de tempo da ADR-0003
  por causa de um único arquivo.
- **`vi.resetModules()` e `import()` dinâmico no teste** — exige também limpar
  o cache na saída, para os dados de mentira não vazarem aos arquivos
  seguintes. É fácil de esquecer.
- **Um projeto Vitest isolado só para quem usa mock** — mais configuração e uma
  regra de nome de arquivo para um caso só.

## Consequences

Os testes não dependem da ordem dos arquivos por causa de mocks. Um componente
que lê um módulo de dados e precisa de dados de mentira ganha uma prop.

## Rollback plan

Apagar a checagem do teste de regressão e escrever um ADR que a substitua
(por exemplo, voltando a `isolate: true`).
