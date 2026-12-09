---
id: ADR-T119-1
title: Teclas mortas em dois passos
status: accepted
kind: decision
date: 2026-12-09
task: T119
builds_on: [ADR-T116-1, ADR-T116-2]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T119-1 Teclas mortas em dois passos

## Context

A unidade Acentos (só ABNT2) pede letras acentuadas. No ABNT2 o acento é
uma tecla morta: o navegador entrega um `keydown` com `key === "Dead"` e o
`code` físico (`BracketLeft` para `´`/`` ` ``, `Quote` para `~`/`^`, com
Shift nos segundos), e o `keydown` seguinte traz o caractere composto
(`á`). O motor da T116 só aceitava teclas de um caractere.

## Decision

- Uma letra acentuada são **dois passos**: a tecla morta e a letra. Cada
  passo pode errar e cada um conta como uma tecla na precisão.
- O motor guarda `deadPending`. Com o cursor numa letra acentuada e sem
  acento pendente, só o `keydown` `Dead` cujo `code`+Shift produz o acento
  certo no mapa do ABNT2 avança o passo; qualquer outra tecla é erro e o
  cursor fica. Com o acento pendente, o próximo `keydown` precisa trazer o
  caractere composto; outra tecla é erro e o acento pendente se perde
  (o sistema já consumiu a tecla morta), então o aluno digita o acento de
  novo.
- Uma tecla morta com o cursor fora de letra acentuada é erro.
- A precisão passa a ser `(teclas - erros) / teclas`, igual à antiga quando
  não há acento.
- Os dois passos entram no keytrace da T118: o passo do acento com
  `expected` igual ao acento (`´`), o da letra com `expected` igual à
  letra composta (`á`).
- `ç` é tecla normal do ABNT2. No US a unidade não existe.

## Consequences

- O motor continua puro: recebe `code` e Shift, não o evento do DOM.
- Navegadores diferem nos eventos de tecla morta; a checagem no teclado
  real fica como teste manual (Chromium e Firefox).
- US-Internacional segue fora: uma tecla morta lá é só um erro.
