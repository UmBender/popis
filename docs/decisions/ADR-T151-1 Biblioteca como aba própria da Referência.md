---
id: ADR-T151-1
title: Biblioteca como aba própria da Referência
status: accepted
kind: decision
date: 2026-12-19
task: T151
builds_on: [ADR-T97-1, ADR-T144-1, ADR-T146-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T151-1 Biblioteca como aba própria da Referência

## Context

A biblioteca própria precisa de uma página na Referência. O KACTL continua
até a T153, e a navegação dos dois é a mesma.

## Decision

- Aba nova **Biblioteca** (`ref-lib`) depois de C++, Python e KACTL, com uma
  `LibraryScreen` própria.
- Endereços `#lib`, `#lib/<grupo>` e `#lib/<grupo>/<id>`, com `<grupo>` em
  inglês, como as pastas de `src/lib/entries/`.
- Os dados chegam por `loadLibrary()` (ADR-T146-1). A tela recebe `load`
  como prop, para os testes (ADR-T110-1).
- As peças de navegação comuns com o `KactlScreen` ficam em `src/ui/ref/`.
- Os sete grupos aparecem sempre, mesmo sem verbete.

## Alternatives considered

- **Substituir a aba KACTL já** — a biblioteca ainda não cobre os grupos.
- **Generalizar o `KactlScreen`** — ele sai na T153, e os modelos diferem.

## Consequences

Enquanto a T153 não chega, há duas bibliotecas na Referência. Um grupo novo
aparece na página sem mudar a tela.

## Rollback plan

Reverter a aba, a rota e a `LibraryScreen`; as peças de `src/ui/ref/` podem
ficar, usadas pelo `KactlScreen`.
