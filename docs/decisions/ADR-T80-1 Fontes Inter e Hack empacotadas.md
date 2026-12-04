---
id: ADR-T80-1
title: Fontes Inter e Hack empacotadas
status: accepted
kind: decision
date: 2026-12-04
task: T80
builds_on: ["ADR-0001", "ADR-T74-1"]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T80-1 Fontes Inter e Hack empacotadas

## Context

A direção B (`docs/proposals/telas/b/`) usa Inter na interface e Hack no
código; o dono escolheu as duas. Até a T79 o app inteiro usava a mono do
sistema (`"JetBrainsMono Nerd Font"`), sem fonte empacotada, e alguns
estilos citavam `var(--mono, monospace)` e `var(--font-mono)` sem que
esses tokens existissem. O app roda offline e no GitHub Pages sob
`/popis/`.

## Decision

- Os arquivos TTF de Inter e Hack (regular, negrito, itálico e negrito
  itálico) ficam em `public/fonts/`, junto com as licenças
  (`rsms-inter-fonts-LICENSE.txt` e `source-foundry-hack-fonts-LICENSE.md`).
  Sem CDN e sem dependência npm.
- `src/ui/fonts.css` (importado no topo de `src/ui/app.css`) declara oito
  `@font-face` com `src: url("/fonts/<arquivo>.ttf") format("truetype")`
  e `font-display: swap`. O Vite prefixa a base (`/popis/`) nas URLs
  absolutas de `url()` no build.
- Dois tokens, no `:root` de `fonts.css`:
  `--font-ui: "Inter", system-ui, sans-serif` e
  `--font-mono: "Hack", ui-monospace, monospace`. Todo `font-family` em
  `src/ui/**/*.css`, fora dos `@font-face`, é `var(--font-ui)` ou
  `var(--font-mono)`.
- Toda regra com `font-family: var(--font-mono)` também tem
  `font-variant-ligatures: none`: código não tem ligaduras.
- Usam `--font-mono`: `pre`, `code`, `kbd`, `samp` e os elementos cujo
  layout depende de colunas de caracteres (texto da Digitação e seu
  cursor-fantasma, buffer do Vim, terminal do Shell e do GDB, linhas do
  Regex). O resto usa `--font-ui`.
- Testes: `tests/fonts.test.ts` (arquivos, `@font-face`, tokens,
  ligaduras, nenhuma origem externa) e `tests/e2e/identity.spec.ts` /
  `tests/e2e/mobile.spec.ts` (fontes carregadas no navegador, também sob
  `/popis/`).

## Alternatives considered

- **Google Fonts/CDN** — quebra o uso offline e manda requisições a
  terceiros.
- **Pacotes npm (`@fontsource/*`)** — dependência nova para oito
  arquivos estáticos.
- **Fontes em `src/ui/fonts/` importadas pelo Vite** — também funciona;
  `public/fonts/` deixa as licenças ao lado dos arquivos e foi o padrão
  do plano.
- **WOFF2** — menor, mas os arquivos disponíveis são TTF; converter fica
  para depois se o tamanho pesar.

## Consequences

- O primeiro carregamento baixa até oito TTFs (só os usados são
  pedidos pelo navegador).
- Medidas em `ch` passam a valer a largura do `0` da Inter fora do
  código; telas que alinham por coluna ficam em `--font-mono`.
- Uma fonte nova exige outro ADR e outro par de tokens.

## Rollback plan

Apagar `public/fonts/` e `src/ui/fonts.css`, voltar os `font-family` de
`app.css` num commit `revert(T80)` com ADR `kind: rollback`.
