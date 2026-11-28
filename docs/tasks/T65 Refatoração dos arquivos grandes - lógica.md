---
id: T65
title: Refatoração dos arquivos grandes - lógica
status: ready
depends_on: [T60]
branch: task/T65-large-logic-refactor
adrs: []
tags: [task, refactor]
---

# T65 Refatoração dos arquivos grandes - lógica

## Goal

A parte da [[T60 Refatoração dos arquivos grandes]] que ficou fora do
recorte dela: dividir por responsabilidade o código com lógica fora de
`src/ui/` (ex.: `shell/parse.ts`, `gdb/commands.ts`, `gdb/cmd-drill.ts`,
`gdb/out-drill.ts`, `shell/check.ts`, `vim/edit.ts`, `regex/drill.ts`), sem
mudar o comportamento.

## Decisões do dono (2026-11-28)

- As da T60: medir primeiro; os dados de teste (`vim/cases/`, transcrições
  do GDB e do Shell) não são divididos, e o `AGENTS.md` ganha a orientação
  de não lê-los inteiros.

## Spec

A escrever no passo de spec:

- a medição fica no *Log* antes de qualquer divisão;
- cada arquivo escolhido é dividido sem mudar o comportamento, e os testes
  existentes passam sem alterar asserções (só caminhos de import);
- o `AGENTS.md` diz quais arquivos de dados não devem ser lidos inteiros e
  como consultá-los.

## Out of scope

- `src/ui/`, CSS e os `curriculum.ts`.

## Files owned

- Os arquivos de lógica listados, os módulos novos e o `AGENTS.md` (só a
  orientação sobre os dados).

## Log

- 2026-11-28: separada da T60.
