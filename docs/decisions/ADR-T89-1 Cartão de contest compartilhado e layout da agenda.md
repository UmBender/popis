---
id: ADR-T89-1
title: Cartão de contest compartilhado e layout da agenda
status: accepted
kind: decision
date: 2026-12-05
task: T89
builds_on: [ADR-0001, ADR-T19-1, ADR-T38-1, ADR-T74-1, ADR-T86-1, ADR-T88-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr, ui]
---

# ADR-T89-1 Cartão de contest compartilhado e layout da agenda

## Context

Na T88, a tela inicial (`src/ui/home/HomeScreen.tsx`) ganhou cartões de contest
com faixa colorida por plataforma, nome do site, contagem regressiva, título e
horário, clicáveis por inteiro como link externo. Já `ContestsScreen`
(`src/ui/ContestsScreen.tsx`) ainda usava linhas planas `.contest-row` e
filtros em caixas `[x]` acima da lista, estilizados em `src/ui/app.css`.

Com o redesenho da tela Contests (T89, protótipo
`docs/proposals/telas/b/contests.html`), o dono decidiu extrair o cartão de
contest para `src/ui/common/`, reaproveitar o cartão marcável `ChoiceCard`
(`src/ui/common/Form.tsx`, T86) nos filtros por site com contagem em pílula e
mover os filtros para uma coluna lateral fixa à direita da lista no computador
(e acima da lista, em grade 2×2, no celular).

## Decision

- **Componente comum `ContestCard` (`src/ui/common/ContestCard.tsx` e
  `src/ui/common/ContestCard.css`):**
  - Usa exclusivamente tokens de `src/ui/scale.css` e `src/ui/theme.css`
    (incluindo `--site-leetcode` do `ADR-T88-1`), e entra na lista
    `COMMON_COMPONENTS` verificada por `src/ui/coherence.test.tsx`.
  - Recebe `contest`, `countdown`, `when`, `wrapName` (padrão `false`),
    `actions` opcional e `testId` opcional.
  - Quando `actions` é omitido (tela inicial), renderiza `<a className="contest-card">`
    diretamente, mantendo a estrutura de 3 linhas, `target="_blank"` e nome
    truncado em uma linha (`wrapName = false`).
  - Quando `actions` é fornecido (tela Contests), renderiza
    `<div className="contest-card contest-card-rich">` com
    `<a className="name">` usando pseudo-elemento estendido (`.name::after`
    com `position: absolute; inset: 0`) para tornar o cartão inteiro clicável
    sem aninhar elementos interativos, enquanto `.contest-card-actions`
    (`position: relative; z-index: 1`) mantém os botões **Google Agenda** e
    **.ics** clicáveis por cima. Com `wrapName = true`, nomes longos quebram
    linha (`overflow-wrap: anywhere`).
- **Extensão de `ChoiceCard` (`src/ui/common/Form.tsx` e `Form.css`):**
  - `ChoiceCardProps` ganha os campos opcionais `site?: Site` (aplica
    `data-site` e `--choice-accent` por plataforma, com `--accent` como padrão)
    e `count?: number` (exibe a contagem numa pílula `.choice-card-count` à
    direita do rótulo).
- **Layout de duas colunas e ordem de painéis em `ContestsScreen`:**
  - Mantém a ordem DOM `data-panel="title"` → `data-panel="options"` (coluna
    lateral `.contests-side`) → `data-panel="area"` (coluna da lista
    `.contests-area`), preservando o `PANEL_ORDER` do `ADR-T19-1`.
  - No computador (`min-width: 48.0625rem`), CSS Grid coloca `.contests-area` na
    coluna 1 (`minmax(0, 1fr)`) e `.contests-side` na coluna 2 (`16.25rem`),
    com `position: sticky; top: var(--space-3); align-self: start`. No celular
    (`max-width: 48rem`), ficam em uma coluna na ordem natural: filtros em
    grade 2×2 acima da lista, seguidos de **Baixar .ics** e **atualizado há**.

## Alternatives considered

- **Manter cartões separados em `home/` e `ContestsScreen.tsx`** — duplicaria
  markup, tokens de site e estados de foco/hover, contrariando a decisão do
  dono de unificar em `src/ui/common/`.
- **Criar um segundo componente de filtro em vez de estender `ChoiceCard`** —
  duplicaria o estilo de cartão marcável da T86 (`border`, `box-shadow`, `✓`,
  `focus-visible`).
- **Renderizar `<div onClick>` no cartão de contest com botões internos** —
  perderia semântica nativa de link (abrir em nova aba, menu de contexto,
  leitor de tela); a técnica de link estendido com `::after` preserva `<a>`
  nativo e evita elementos interativos aninhados.

## Consequences

- `HomeScreen` e `ContestsScreen` compartilham um único componente visual e
  uma única fonte para `--site` em cartões de contest.
- `src/ui/home/home.css` perde as regras duplicadas de `.contest-card`, e
  `src/ui/app.css` troca `.contest-row` / `.contests-controls` pelas regras de
  grade da `.screen.contests` e botões `.contest-action`.
- Testes em `coherence.test.tsx`, `HomeScreen.test.tsx`, `ContestsScreen.test.tsx`
  e `tests/e2e/contests.spec.ts` são atualizados para os novos caminhos/classes.

## Rollback plan

Reverter os commits da T89 remove `ContestCard.tsx`/`ContestCard.css`, restaura
os props originais de `ChoiceCard` e devolve os estilos anteriores a `home.css`,
`ContestsScreen.tsx` e `app.css`; um ADR `kind: rollback` marca este como
`reverted`.
