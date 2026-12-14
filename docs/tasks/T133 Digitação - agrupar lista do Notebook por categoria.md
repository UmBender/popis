---
id: T133
title: Digitação - agrupar lista do Notebook por categoria
status: review
branch: task/T133-notebook-category-accordion
depends_on: [T48, T69]
adrs: []
tags: [task]
---

# T133 Digitação - agrupar lista do Notebook por categoria

## Goal

Substituir a lista plana e longa de templates na aba *Notebook* de digitação
(`NotebookTypingScreen`) por **grupos recolhíveis (acordeão) por categoria**,
facilitando a navegação pelos ~134 templates sem sair da tela.

## Spec

Abordagem escolhida pelo dono: **acordeão por categoria** (Abordagem A).

Estrutura da lista em `NotebookTypingScreen`:

- O contêiner `data-testid="notebook-list"` agrupa os blocos por categoria, na
  ordem de `categoriesOf(listed)`.
- Cada categoria com pelo menos 1 item visível é renderizada em
  `<details className="notebook-group" data-category={category}>` com
  `<summary className="notebook-group-summary">{category} ({count})</summary>`
  e uma `<ul className="notebook-list">` interna com os botões `.notebook-item`.
- Quando `Categoria` está em `Todas` (`""`) e a busca está vazia, os grupos
  começam recolhidos (`open === false`); clicar no `<summary>` alterna a
  abertura manualmente.
- Quando uma categoria específica é escolhida ou a busca não está vazia, apenas
  as categorias com resultados aparecem e elas abrem automaticamente
  (`open === true`). Ao voltar para `Todas` com busca vazia, voltam a recolher.
- Nenhum modelo ou tipo exportado novo é necessário (a lógica é local de
  `NotebookTypingScreen`), portanto o passo 4 (`models`) não produz artefatos
  e é pulado.

Critérios de aceite e testes em `src/ui/NotebookTypingScreen.test.tsx`:

- **AC-1** — quando `Categoria` está em `Todas` e a busca está vazia, os
  templates são agrupados por categoria em seções recolhíveis (`<details>`),
  começando recolhidas e mostrando o nome da categoria e a contagem de
  templates (ex.: `Grafos (18)`).
  Provas: `groups templates by category in collapsed details with counts when unfiltered`,
  `toggling a category summary expands and collapses its template list`.
- **AC-2** — quando o usuário escolhe uma categoria específica no filtro, essa
  categoria aparece expandida automaticamente com seus templates (e volta a
  recolher ao retornar para `Todas` com busca vazia).
  Provas: `selecting a category in the filter expands that category automatically and returning to Todas collapses groups`,
  `category and search filter the template list`.
- **AC-3** — quando o usuário digita na busca, apenas categorias com resultados
  aparecem e elas expandem automaticamente para mostrar os itens encontrados
  (limpar a busca recolhe novamente quando `Categoria` está em `Todas`).
  Provas: `searching hides categories without matches and expands matching categories automatically`,
  `category and search filter the template list`.
- **AC-4** — os itens dentro de cada categoria permanecem clicáveis para iniciar
  o treino, exibindo título, resumo (sem LaTeX) e melhor tempo/tendência de
  forma compacta.
  Provas: `clicking a template inside a category starts the typing round and keeps title, summary, best time and trend`,
  `the list shows titles and summaries without LaTeX`,
  `the list shows the best time and the trend of each template`,
  `the list shows the slower and steady trend arrows`.
- **AC-5** — trocar a edição (`Core` / `Extended`) atualiza os grupos e
  contagens corretamente (inclusive expandindo novos grupos quando há filtro
  ativo).
  Provas: `switching edition between Core and Extended updates category groups and counts`,
  `edition defaults to core and extended lists more templates`.

## Out of scope

- Alterar o motor de digitação do Notebook ou o formato de `notebook.json`.
- Mudar os modos *Início de prova* e *Treinar os mais lentos*.

## Files owned

- `src/ui/NotebookTypingScreen.tsx`
- `src/ui/NotebookTypingScreen.test.tsx`
- `src/ui/app.css` (estilos do acordeão, usando apenas tokens de `theme.css`)

## Subtasks (one commit each)

- [x] spec — `docs(T133): specify category accordion for notebook templates`
- [x] tests — `test(T133): test grouped notebook accordion and search expansion`
- [x] behaviour — `feat(T133): group notebook templates in collapsible categories`
- [x] quality — `chore(T133): polish notebook accordion styles`
- [x] docs — `docs(T133): mark task ready for review`

## Log

- 2026-12-14 — task criada (abordagem A escolhida: acordeão por categoria).
- 2026-12-14 — spec fechado com critérios AC-1..AC-5 e nomes de testes; passo 4 (`models`) pulado por ser alteração puramente de UI em `NotebookTypingScreen` sem novos modelos ou assinaturas exportadas.
- 2026-12-14 — implementação concluída em `src/ui/NotebookTypingScreen.tsx` (`<details className="notebook-group">` por categoria com abertura automática sob filtro/busca e recolhimento ao voltar para `Todas` com busca vazia) e estilos em `src/ui/app.css` usando apenas tokens de `theme.css`.
- 2026-12-14 — gates executados após a última edição de código: `npm run typecheck`, `npx eslint src/ui/NotebookTypingScreen.tsx src/ui/NotebookTypingScreen.test.tsx`, `npm run format:check`, `npm run test` (403 arquivos, 6912 testes passando, 2 condicionais pulados), `tests/colors.test.ts` (3/3), `npm run build` e cobertura direcionada em `src/ui/NotebookTypingScreen.tsx` (100% linhas/funções/statements; 95,83% branches, ramos descobertos apenas no código pré-existente). `npm run lint` em lote completo excedeu 15 min no sandbox e foi substituído pelo lint direcionado dos arquivos alterados; E2E (`tests/e2e/notebook-typing.spec.ts`) não pôde rodar no sandbox por ausência do binário headless do Chromium em `~/.cache/ms-playwright`.
- Manual checks: conferir espaçamento visual do acordeão e expandir/recolher pelo teclado em *Digitação → Notebook*.
