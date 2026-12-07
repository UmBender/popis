---
id: T107
title: Referência - cards e linhas do KACTL no padrão de C++ e Python
status: review
wave: 0
branch: task/T107-kactl-cards-layout
depends_on: [T101, T106]
adrs: [ADR-T63-1, ADR-T97-1]
tags: [task, ui]
---

# T107 Referência - cards e linhas do KACTL no padrão de C++ e Python

## Goal

Alinhar o visual da capa, das páginas de tópico e dos resultados de busca da
aba KACTL ao mesmo padrão de cards (`.ref-topics` / `.ref-topic-card`) e
linhas em superfície destacada (`.ref-entry-list` / `.ref-entry-row`) usado
por C++ e Python, dando distinção clara entre os blocos, separando subseções
visualmente e exibindo um resumo de fallback quando a entrada do KACTL não
possui descrição própria.

## Spec

- **AC-1** — A capa do KACTL renderiza os tópicos em grade `.ref-topics` com
  cards clicáveis `.ref-topic-card` contendo título (`.ref-topic-title`),
  contagem (`.ref-topic-count`) e resumo em português (`.ref-topic-summary`).
  *Test:* `src/ui/KactlScreen.test.tsx` (`home lists every topic with its algorithm count`).
- **AC-2** — As listas de algoritmos nas páginas de tópico e nos resultados de
  busca usam `.ref-entry-list` e `.ref-entry-row` com `.ref-row-title`,
  `.ref-row-when` e `.ref-row-badges` (complexidade e selo `só link`), além de
  fallback para a nota em português (`when`) ou caminho do arquivo quando o
  resumo do KACTL estiver vazio.
  *Test:* `src/ui/KactlScreen.test.tsx` (`topic link opens the topic with its sections and compact rows`, `topic rows fall back to Portuguese note or path when KACTL summary is empty`).
- **AC-3** — A página de tópico do KACTL usa `.ref-topic-page` e separa
  subseções com `.kactl-subsection`.
  *Test:* `src/ui/KactlScreen.test.tsx` (`topic link opens the topic with its sections and compact rows`).
- **AC-4** — Os fluxos E2E do KACTL em desktop e mobile seguem passando sem
  rolagem horizontal.
  *Test:* `tests/e2e/kactl.spec.ts`.

## Out of scope

- Alterar o modelo de dados ou os textos das notas em `src/ref/kactl/`.
- Mudar o layout interno da página de verbete (`EntryPage`) ou dos créditos.

## Files owned

- `src/ui/KactlScreen.tsx`
- `src/ui/ref/RefParts.css`
- `src/ui/KactlScreen.test.tsx`

## Subtasks (one commit each)

- [x] spec — `docs(T107): specify KACTL card and row layout alignment`
- [x] tests — `test(T107): add failing tests for KACTL cards and rows`
- [x] models — pulado (sem tipos ou interfaces novos)
- [x] behaviour — `feat(T107): align KACTL topics and rows with C++ and Python layout`
- [x] quality — pulado (código já formatado e `npm run check` + E2E verdes após comportamento)
- [x] docs — `docs(T107): mark subtasks done and update log`

## Log

- 2026-12-07: branch `task/T107-kactl-cards-layout` criada a partir da `main` após revisão visual do dono pedindo alinhamento do KACTL ao padrão de C++ e Python.
- 2026-12-07: passo de modelos pulado porque a task só ajusta marcação e estilos em `KactlScreen.tsx` e `RefParts.css`.
- 2026-12-07: testes em `src/ui/KactlScreen.test.tsx` atualizados para o card clicável `.ref-topic-card` (título em `.ref-topic-title`, clique por `/^Grafos/`), linhas `.ref-entry-row`, subseções `.kactl-subsection` e fallback de resumo em `#kactl/contest` (`ba70254`).
- 2026-12-07: `src/ui/KactlScreen.tsx` e `src/ui/ref/RefParts.css` alinhados ao padrão de `RefScreen.tsx`, removendo as regras antigas `.kactl-topics`/`.kactl-rows` (`00f75a9`).
- 2026-12-07: passo de qualidade sem commit extra (`npm run check`: 313 arquivos / 5968 testes + `tsc` + `eslint` + `prettier` + `vite build` verdes; `npx playwright test tests/e2e/kactl.spec.ts`: 5/5 verdes).
