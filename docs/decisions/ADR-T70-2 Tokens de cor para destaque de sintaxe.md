---
id: ADR-T70-2
title: Tokens de cor para destaque de sintaxe
status: accepted
kind: decision
date: 2026-12-02
task: T70
builds_on: ["ADR-0001", "ADR-T70-1"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T70-2 Tokens de cor para destaque de sintaxe

## Context

O tema (ADR-0001) tem dez tokens de interface, e `--correct`, `--wrong` e
`--warning` significam acerto, erro e aviso. Usá-los para palavra-chave ou
string confundiria o jogador. A Digitação já pinta cada caractere com
`mark-pending`, `mark-correct` ou `mark-wrong`, e o Vim pinta cursor,
seleção e diferenças.

## Decision

- Sete tokens novos em `src/ui/theme.css`, todos da paleta de origem do
  Alacritty, e registrados na tabela de `docs/architecture/Theme.md`:

  | Token | Classe | Valor | Origem |
  |-------|--------|-------|--------|
  | `--syn-keyword` | palavra-chave | `#aa88ac` | normal magenta |
  | `--syn-type` | tipo | `#82b0ab` | normal cyan |
  | `--syn-function` | função | `#7bb57b` | bright green |
  | `--syn-string` | string | `#75b8d3` | bright blue |
  | `--syn-number` | número | `#c28f6f` | indexed 16 |
  | `--syn-comment` | comentário | `#a6a69c` | bright black, o valor de `--muted` |
  | `--syn-preprocessor` | pré-processador | `#ecc57e` | bright yellow |

- Nenhum `--syn-*` repete o valor de `--accent`, `--correct`, `--wrong` ou
  `--warning`, e cada um tem contraste de pelo menos 4,5:1 (WCAG AA) sobre
  `--surface`. Um teste (`tests/syntax-theme.test.ts`) confere as duas
  coisas.
- A classe CSS `syn-<kind>` aplica `color: var(--syn-<kind>)`. As regras
  ficam no fim de `src/ui/app.css`, depois de `.mark-pending`.
- **As marcas vencem.** Na Digitação, só o caractere `mark-pending` que não
  está sob o cursor recebe `syn-*`; acerto, erro e cursor ficam como hoje.
  No Vim, só o caractere sem nenhuma outra classe (cursor, seleção,
  diferença, alvo) recebe `syn-*`. Os atributos `data-mark` e as classes
  `mark-*` não mudam.

## Alternatives considered

- **Reusar `--correct`/`--wrong`/`--warning`** — confunde destaque com
  veredito; o dono recusou.
- **`--syn-comment: var(--muted)`** — o teste de sincronia do tema só lê
  valores hexadecimais; o mesmo valor escrito duas vezes é mais simples.
- **Destaque também nos caracteres já digitados** — disputaria cor com o
  verde/vermelho do acerto e do erro.

## Consequences

- O texto ainda não digitado da Digitação fica colorido, com a mesma
  opacidade de hoje; o já digitado continua neutro ou vermelho.
- Uma cor nova de sintaxe exige outro ADR e uma linha nova no Theme.

## Rollback plan

Apagar os `--syn-*` de `theme.css` e da tabela do Theme, e as regras
`.syn-*` de `app.css`, num commit `revert(T70)` com ADR `kind: rollback`.
