---
id: ADR-T69-1
title: Templates de digitação importados do gempro-notebook
status: superseded
kind: decision
date: 2026-12-01
task: T69
builds_on:
  - "[[ADR-0002 Static web app in Vite, TypeScript and React]]"
amends:
  - "[[ADR-T34-1 Mineração da biblioteca de trechos e perfil de estilo]]"
supersedes: []
reverts: []
superseded_by: ADR-T153-1
reverted_by:
tags: [adr]
---

# ADR-T69-1 Templates de digitação importados do gempro-notebook

## Context

A T34 (ADR-T34-1) minerava o repositório `comp` do dono e gravava em
`src/typing/library/` um `template.cpp`, até 30 trechos `.cpp`/`.py` e o
`profile.json`. O dono decidiu (2026-11-28) que a biblioteca de trechos de
digitação usa **apenas** os códigos do gempro-notebook
(`GEMPRO-CODE/gempro-notebook`), o notebook que o time imprime na
maratona, e que o time concorda com a publicação no site, com crédito e
link. O `profile.json` da T31 continua vindo do `comp`.

O notebook é LaTeX: cada `content/<categoria>/main.tex` lista os templates
com macros próprias, e o `content/book.tex` liga as categorias. O que está
dentro de `\ifextended … \fi` só sai no `gempro-extended.pdf`.

## Decision

1. **Fonte única dos trechos.** Os trechos de digitação vêm do
   gempro-notebook. Os `.cpp` de `src/typing/library/` saem, e o
   `library:mine` (ADR-T34-1, item 4) passa a gravar só o `profile.json` e
   o relatório `docs/architecture/Biblioteca de trechos.md`, sem as
   seções *Template* e *Trechos* e sem checkboxes. A mineração de trechos
   continua calculada (`MineOutput.template`, `MineOutput.snippets`), mas
   nada dela é gravado.
2. **Extrator puro** `src/typing/notebook/extract.ts`
   (`extractNotebook(files)`), sem disco nem git, que lê:
   - o `content/book.tex`: cada `\input{content/<cat>/main}` define uma
     categoria, na ordem do livro; um `\input` dentro de `\ifextended`
     torna a categoria inteira `extended` (é o caso de `problems`);
   - em cada `main.tex`, depois de remover os comentários `%` (não `\%`):
     `\templateentry{título}{resumo core}{resumo extended}{caminho}`,
     `\mintedentry{título}{resumo core}{resumo extended}{linguagem}{caminho}`,
     `\notebookentry{título}{resumo}{… \addtemplate{caminho} …}` e o
     `\addtemplate{caminho}` solto, que usa como título o último
     `\subsection`/`\subsubsection` do arquivo;
   - `\ifextended`/`\else`/`\fi`: o ramo `\ifextended` é `extended`, o
     ramo `\else` e o resto são `core`;
   - o código entre `// begin template //` e `// end template //`, como o
     `scripts/prepare.py` do notebook; sem marcadores, o arquivo inteiro.
   Um arquivo que falta, um caminho repetido ou uma macro sem argumentos
   vira **aviso** no relatório, nunca erro.
3. **Dados commitados.** `npm run notebook:import -- <pasta>`
   (`scripts/notebook-import.mjs`) lê os arquivos rastreados pelo git em
   `content/`, recusa uma árvore suja, e grava
   `src/typing/notebook/data/notebook.json` (formatado pelo Prettier) com
   `source: { repository, commit }` e os templates, mais o relatório
   `docs/architecture/Templates do notebook.md` (contagens por edição e
   categoria, avisos, crédito). A saída depende só do commit: rodar duas
   vezes não muda nada. O site é construído com os dados commitados, sem
   acessar o notebook.
4. **Texto como no notebook.** Título e resumo ficam em LaTeX, só com os
   espaços colapsados; o código fica como no arquivo (tabs incluídos). A
   conversão para a tela e a normalização para digitação são da T48.

## Alternatives considered

- **Ler só os `main.tex`** — a categoria `problems` está inteira dentro de
  `\ifextended` no `book.tex`; sem o `book.tex` ela sairia como `core`.
- **Ler só `\templateentry`** — perderia o `template.cpp`, o `.bashrc`, o
  `.vimrc` e o `gen.py` de `contest/` (`\mintedentry`), o Dinic e o fluxo
  de custo mínimo (`\notebookentry`) e a FFT/NTT (`\addtemplate` solto),
  todos da edição core.
- **Converter o LaTeX dos resumos para texto aqui** — exige uma tabela de
  símbolos que a T48 vai definir junto com a tela; os dados brutos não
  perdem nada.
- **Manter os trechos do `comp` ao lado dos do notebook** — contraria a
  decisão do dono de usar apenas o notebook.

## Consequences

- A T48 lê `NOTEBOOK_DATA` de `src/typing/notebook/index.ts` e mostra o
  crédito com o link e o commit de `source`.
- Um formato novo de macro no notebook aparece como template a menos; o
  relatório mostra as contagens para o dono conferir a cada importação.
- O histórico do git ainda guarda os trechos antigos do `comp` (fora do
  escopo da T69).

## Rollback plan

Reverter os commits da T69: volta o `library:mine` com trechos e os
`.cpp` de `src/typing/library/`, e saem `src/typing/notebook/`,
`scripts/notebook-import.mjs`, o script `notebook:import` do
`package.json` e `docs/architecture/Templates do notebook.md`. Registrar
um ADR `kind: rollback` que reverte este.
