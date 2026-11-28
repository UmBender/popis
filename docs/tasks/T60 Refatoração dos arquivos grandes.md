---
id: T60
title: Refatoração dos arquivos grandes
status: in-progress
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

Desenho da divisão, para cada módulo `<m>` (`regex`, `shell`, `vim`,
`gdb`):

- `src/<m>/curriculum.ts` continua sendo o índice (os testes e os oráculos
  de `scripts/` importam esse caminho): monta a lista de unidades na ordem,
  mantém os derivados e as funções de consulta e reexporta os tipos.
- `src/<m>/curriculum/<id-da-unidade>.ts`: uma unidade por arquivo,
  exportada como constante.
- `src/<m>/curriculum/shared.ts`: os tipos e os helpers usados pelas
  unidades.

- **AC-1**: a medição dos quatro `curriculum.ts` (linhas e número de
  commits, com os comandos usados) fica no *Log* antes de qualquer divisão
  e define a ordem do trabalho. Prova: a entrada *Medição* do *Log*,
  commitada no passo de spec (é um registro, não tem teste automático).
- **AC-2**: cada `curriculum.ts` (GDB, Shell, Regex, Vim) vira um arquivo
  por unidade mais um índice que mantém o caminho, a ordem e a API pública.
  Testes, em `src/curriculum-split.test.ts` (uma tabela com os quatro
  módulos; os valores fixados ficam em `src/__snapshots__/`):
  - `<m> curriculum directory has one file per unit plus shared helpers`;
  - `<m> curriculum index stays below 200 lines`;
  - `<m> curriculum index keeps the public export names`;
  - `<m> curriculum keeps unit and lesson ids in order`.
- **AC-3**: o comportamento não muda: os testes existentes passam sem
  alteração, e o conteúdo das aulas é igual antes e depois. Teste:
  `<m> curriculum serialised content matches the pinned hash`, no mesmo
  arquivo (SHA-256 de todos os dados exportados,
  com a ordem das chaves; a serialização falha se achar uma função nos
  dados, para nada ficar fora do hash). Mais os testes existentes, sem
  alteração.

Os testes de nomes exportados, de ids e de hash fixam o estado atual: já
passam antes da divisão (por ser uma refatoração) e precisam continuar
passando. Só os dois testes de disposição dos arquivos começam vermelhos.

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
- 2026-11-28 — Medição (antes de dividir), com `wc -l
  src/<m>/curriculum.ts` e `git log --oneline main --
  src/<m>/curriculum.ts` (uma linha por commit):

  | Arquivo | Linhas | Commits | Unidades |
  |---------|--------|---------|----------|
  | `src/gdb/curriculum.ts` | 2289 | 6 | 14 |
  | `src/shell/curriculum.ts` | 1516 | 5 | 11 |
  | `src/vim/curriculum.ts` | 1125 | 4 | 15 |
  | `src/regex/curriculum.ts` | 1488 | 3 | 9 |

- 2026-11-28 — UNATTENDED CHOICE: a ordem é Regex, Shell, Vim, GDB, a
  recomendada pelo plano do lote. Ela acompanha a medição ao contrário:
  começa pelo arquivo que menos muda, para acertar o desenho num caso
  menor, e deixa por último o maior e mais alterado (GDB). Só o Vim e o
  Regex trocariam de lugar numa ordem estrita por commits.
