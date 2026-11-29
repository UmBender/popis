---
id: T69
title: Digitação - importar o gempro-notebook
status: ready
depends_on: []
branch: task/T69-notebook-import
adrs: []
tags: [task]
---

# T69 Digitação - importar o gempro-notebook

## Goal

Os templates do **gempro-notebook** (`~/gempro-notebook`) viram dados
commitados no popis, gerados por script. Eles são a fonte da
[[T48 Digitação - templates do notebook do time]], onde está o
levantamento do notebook.

## Decisões do dono (2026-11-28)

- A biblioteca de trechos usa apenas códigos do gempro-notebook.
- O time já concorda com a publicação no site, com o crédito e o link do
  repositório.
- O `profile.json` da T31 continua vindo do `comp`.

## Spec

- **AC-1**: **Extrator puro** `src/typing/notebook/extract.ts`:
  - a partir dos arquivos (`{ path, content }`), devolve
    `{ id, category, title, summary, edition: "core" | "extended",
    code }`;
  - lê os `\templateentry` e o `\ifextended` dos `main.tex`, e o código
    entre os marcadores;
  - um arquivo sem marcadores entra inteiro (os de `contest/`); um
    `\templateentry` cujo arquivo não existe vira um aviso no relatório,
    não um erro.
  - Testes: `src/typing/notebook/extract.test.ts`, com fixtures reduzidas (um `main.tex` com `\ifextended`, um `.cpp` com marcadores, um sem, um caminho que falta).
- **AC-2**: **Importação** `npm run notebook:import -- <pasta>`
  (`scripts/notebook-import.mjs`), no molde do `library:mine` da T34:
  - lê os arquivos rastreados pelo git na pasta e grava os dados em
    `src/typing/notebook/data/` com o commit de origem e o link do
    repositório;
  - grava o relatório em `docs/architecture/Templates do notebook.md`
    (quantos templates por edição e categoria, os avisos do AC-1 e o
    crédito);
  - rodar duas vezes no mesmo commit não muda nada.
  - Testes: `src/typing/notebook/data.test.ts` ("data carries the source commit and repository link", "every core template of the data has code").
- **AC-3**: **Saem os trechos do `comp`:**
  - os `.cpp` de `src/typing/library/` são apagados, e o `profile.json`
    fica;
  - o `library:mine` passa a gravar só o `profile.json` e o relatório, sem
    os checkboxes de trechos, para não recriar os arquivos;
  - o spec registra um ADR que emenda o ADR-T34-1;
  - os testes da T34 que exigem a gravação de trechos mudam em commit
    próprio, com a justificativa no *Log*.
  - Testes: `src/typing/mine/output.test.ts` (nomeados no passo de spec).

## Out of scope

- Mudar o notebook. O popis só lê.
- Telas de treino (T48).
- Gerar o `profile.json` a partir do notebook.
- Remover os trechos do `comp` do histórico do git.

## Files owned

- `src/typing/notebook/extract.ts`, `src/typing/notebook/data/` (gerado e commitado) e os testes
- `scripts/notebook-import.mjs`, `package.json`
- `src/typing/mine/`, `scripts/library-mine.mjs`, `src/typing/library/`
- `docs/architecture/Templates do notebook.md` (gerado), `docs/architecture/Biblioteca de trechos.md`

## Subtasks (one commit each)

- [ ] spec
- [ ] tests
- [ ] models
- [ ] behaviour
- [ ] data: import real do `~/gempro-notebook`, em commit próprio
- [ ] quality: `npm run check` e coverage
- [ ] docs: *Log* e status `review`

## Notas para o batch

- **Permissões:** leitura de `~/gempro-notebook`, inclusive pelo `git`.
- **Bloquear se:** a pasta não existir ou não for um repositório git.

## Log

- 2026-11-28: a T32 virou `dropped`. A T48 é a única consumidora dos
  dados.
