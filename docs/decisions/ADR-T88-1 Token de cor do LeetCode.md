---
id: ADR-T88-1
title: Token de cor do LeetCode
status: accepted
kind: decision
date: 2026-12-05
task: T88
builds_on: [ADR-0001, ADR-T38-1, ADR-T80-2]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T88-1 Token de cor do LeetCode

## Context

Na tela Contests (`src/ui/app.css`), as cores das plataformas usavam `--accent`
(Codeforces), `--correct` (AtCoder), `--warning` (CodeChef) e `--selection-text`
(`#c8c093`, LeetCode). Esse bege ficava muito próximo do amarelo `--warning` do
CodeChef. Ao trazer as cores por site para os cartões da tela inicial (T88,
absorvendo a T83), o dono decidiu deixar o LeetCode vermelho nas duas telas e
nos filtros da tela Contests, usando um token próprio na paleta de origem.

## Decision

- Declarar `--site-leetcode: #d16961;` em `src/ui/theme.css` (vermelho normal da
  paleta Kanagawa Dragon de origem, mesmo valor hexadecimal de `--wrong`) e
  documentar o token na tabela *Tokens da interface* de
  `docs/architecture/Theme.md`.
- Mapear as quatro plataformas de forma idêntica em `src/ui/app.css` (cartões e
  filtros da tela Contests) e `src/ui/home/home.css` (cartões da tela inicial):
  - `codeforces` → `var(--accent)`
  - `atcoder` → `var(--correct)`
  - `codechef` → `var(--warning)`
  - `leetcode` → `var(--site-leetcode)`

## Alternatives considered

- **Reusar `--wrong` diretamente nas regras de site** — misturaria semântica de
  erro com cor de plataforma, como ocorreu com os tokens de sintaxe em
  `ADR-T70-2`.
- **Manter `--selection-text` no LeetCode** — continua visualmente parecido com
  `--warning` e contraria o pedido por vermelho.

## Consequences

- `src/ui/theme.css` e `docs/architecture/Theme.md` continuam sincronizados em
  `tests/colors.test.ts`.
- As duas telas (Início e Contests, incluindo os filtros por site) usam os
  mesmos tokens e exibem o LeetCode em vermelho.

## Rollback plan

Remover `--site-leetcode` de `src/ui/theme.css` e `docs/architecture/Theme.md`, e
voltar `.contest-site[data-site="leetcode"]` / `.contest[data-site="leetcode"]`
para `--selection-text` com um commit `revert(T88)` e ADR `kind: rollback`.
