---
id: ADR-T80-2
title: Cores de sintaxe da direção B
status: accepted
kind: decision
date: 2026-12-04
task: T80
builds_on: ["ADR-0001", "ADR-T70-2"]
amends: ["ADR-T70-2"]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T80-2 Cores de sintaxe da direção B

## Context

O dono aprovou a tela `docs/proposals/telas/b/codigo.html`, cujas cores
de código (`--code-*`) diferem das da T70 (ADR-T70-2): função `#7fa8bc`
em vez de `#7bb57b`, string `#8aa86e` em vez de `#75b8d3`, e o
pré-processador sem cor própria em vez de `#ecc57e`. O ADR-T70-2 proibia
repetir os valores de `--accent` e `--correct`.

## Decision

- Ficam os nomes `--syn-*` da T70 (não `--code-*`), com os valores da
  tela aprovada:

  | Token | Valor | Antes |
  |-------|-------|-------|
  | `--syn-keyword` | `#aa88ac` | igual |
  | `--syn-type` | `#82b0ab` | igual |
  | `--syn-function` | `#7fa8bc` | `#7bb57b` |
  | `--syn-string` | `#8aa86e` | `#75b8d3` |
  | `--syn-number` | `#c28f6f` | igual |
  | `--syn-comment` | `#a6a69c` | igual |
  | `--syn-preprocessor` | `#aa88ac` (o da palavra-chave) | `#ecc57e` |

- Emenda ao ADR-T70-2: um `--syn-*` pode repetir `--accent` e
  `--correct`; continua proibido repetir `--wrong` e `--warning`. O
  contraste mínimo de 4,5:1 sobre `--surface` continua.
  `tests/syntax-theme.test.ts` muda os valores e a lista de cores
  reservadas, e `tests/colors.test.ts` confere a tabela do Theme.
- A regra "as marcas vencem" do ADR-T70-2 não muda.

## Alternatives considered

- **Manter as cores da T70** — o dono aprovou as da tela.
- **Nomes `--code-*`** — renomear sem ganho; a T70 já usa `--syn-*`.
- **Remover `--syn-preprocessor`** — exigiria mudar o tokenizador e as
  classes; o valor repetido é mais simples.

## Consequences

- Na Digitação, uma string ainda não digitada tem a mesma cor de um
  caractere já acertado; a opacidade do texto pendente os separa
  (verificação manual do dono).
- Função e foco/timer têm a mesma cor.

## Rollback plan

Voltar os três valores em `theme.css`, no Theme e no teste num commit
`revert(T80)` com ADR `kind: rollback`.
