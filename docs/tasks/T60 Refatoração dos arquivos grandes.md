---
id: T60
title: Refatoração dos arquivos grandes
status: ready
depends_on: []
branch: task/T60-large-files-refactor
adrs: []
tags: [task, refactor]
---

# T60 Refatoração dos arquivos grandes

## Goal

Fora de `src/ui/` (que é da [[T59 Telas - auditoria e proposta de reformulação]]),
16 arquivos `.ts` que não são testes têm mais de 800 linhas (medido em
2026-11-28). Esta task divide o **código com lógica** e o **conteúdo das
aulas** por responsabilidade, para melhorar a manutenção e reduzir o que
precisa ser lido (e quantos tokens se gasta) para fazer uma mudança. O
comportamento do app não muda.

## Decisões do dono (2026-11-28)

- Medir primeiro: quais arquivos grandes mais mudam.
- Dividir o código com lógica (ex.: `shell/parse.ts`, `gdb/commands.ts`,
  `gdb/cmd-drill.ts`, `gdb/out-drill.ts`, `shell/check.ts`, `vim/edit.ts`,
  `regex/drill.ts`) por responsabilidade.
- Dividir os `curriculum.ts` (GDB, Shell, Regex, Vim) com um arquivo por
  unidade.
- Os dados de teste (`vim/cases/`, transcrições do GDB e do Shell) não são
  divididos; o `AGENTS.md` ganha a orientação de não lê-los inteiros.

## Spec

Recorte do lote de 2026-11-28 (decisão do dono): esta task fica só com os
`curriculum.ts`. A divisão do código com lógica e a orientação sobre os
dados passaram para a
[[T65 Refatoração dos arquivos grandes - lógica]].

Os testes que provam cada critério são nomeados no passo de spec.

- **AC-1**: a medição dos quatro `curriculum.ts` (linhas e número de
  commits, com os comandos usados) fica no *Log* antes de qualquer divisão
  e define a ordem do trabalho.
- **AC-2**: cada `curriculum.ts` (GDB, Shell, Regex, Vim) vira um arquivo
  por unidade mais um índice que mantém o caminho, a ordem e a API pública.
- **AC-3**: o comportamento não muda: os testes existentes passam sem
  alteração, e o conteúdo das aulas é igual antes e depois.

## Out of scope

- O código com lógica e o `AGENTS.md` (T65).
- `src/ui/` e CSS (T59 e as tasks que saírem dela).
- Dividir ou regenerar os dados de teste.
- Mudar comportamento, conteúdo das aulas, importadores ou dependências.

## Files owned

- `src/{gdb,shell,regex,vim}/curriculum.ts` e os módulos novos criados a
  partir deles, com os testes novos ao lado.

## Subtasks (one commit each)

- [ ] spec — `docs(T60): specify curriculum split`
- [ ] tests — `test(T60): pin curriculum content and order`
- [ ] models — `feat(T60): …` (pular se não houver tipos novos)
- [ ] behaviour — `refactor(T60): split curricula by unit`
- [ ] quality — `chore(T60): pass check`
- [ ] docs — `docs(T60): record curriculum split log`

## Log

- 2026-11-28: task criada a pedido do dono durante o grill da T59. Sem
  dependências: fica `ready`.
- 2026-11-28: recorte para o lote: ficam só os `curriculum.ts`; o resto
  foi para a T65.
