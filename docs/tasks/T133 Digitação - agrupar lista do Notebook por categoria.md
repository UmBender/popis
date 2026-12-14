---
id: T133
title: Digitação - agrupar lista do Notebook por categoria
status: todo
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

Critérios iniciais (fechar os nomes dos testes no passo de spec):

- **AC-1** — quando `Categoria` está em `Todas` e a busca está vazia, os
  templates são agrupados por categoria em seções recolhíveis (`<details>` ou
  equivalente acessível), começando recolhidas e mostrando o nome da categoria
  e a contagem de templates (ex.: `Grafos (18)`).
- **AC-2** — quando o usuário escolhe uma categoria específica no filtro, essa
  categoria aparece expandida automaticamente com seus templates.
- **AC-3** — quando o usuário digita na busca, apenas categorias com resultados
  aparecem e elas expandem automaticamente para mostrar os itens encontrados.
- **AC-4** — os itens dentro de cada categoria permanecem clicáveis para iniciar
  o treino, exibindo título e melhor tempo/tendência de forma compacta.
- **AC-5** — trocar a edição (`Core` / `Extended`) atualiza os grupos e
  contagens corretamente.

## Out of scope

- Alterar o motor de digitação do Notebook ou o formato de `notebook.json`.
- Mudar os modos *Início de prova* e *Treinar os mais lentos*.

## Files owned

- `src/ui/NotebookTypingScreen.tsx`
- `src/ui/NotebookTypingScreen.test.tsx`
- `src/ui/app.css` (estilos do acordeão, usando apenas tokens de `theme.css`)

## Subtasks (one commit each)

- [ ] spec — `docs(T133): specify category accordion for notebook templates`
- [ ] tests — `test(T133): test grouped notebook accordion and search expansion`
- [ ] behaviour — `feat(T133): group notebook templates in collapsible categories`
- [ ] quality — `chore(T133): polish notebook accordion styles`
- [ ] docs — `docs(T133): mark task ready for review`

## Log

- 2026-12-14 — task criada (abordagem A escolhida: acordeão por categoria).
