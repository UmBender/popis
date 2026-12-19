---
id: T145
title: Biblioteca - guarda contra cópia
status: review
branch: task/T145-library-copy-guard
depends_on: [T144]
adrs: [ADR-T145-1]
tags: [task]
---

# T145 Biblioteca - guarda contra cópia

## Goal

Um teste do `check` impede que o código da biblioteca seja o KACTL ou o
notebook do time com outros nomes, inclusive quando um agente o escreve de
memória. Ideia B2.

## Spec

- **AC-1** — **Tokenizador de C++** (`src/lib/guard/tokens.ts`): separa os
  tokens e descarta comentários e espaços. Identificadores e literais são
  normalizados como no agrupamento do ADR-T34-1.
  *Teste:* `src/lib/guard/tokens.test.ts` e uma propriedade em
  `tokens.prop.test.ts`: renomear identificadores não muda os tokens
  normalizados.
- **AC-2** — **Impressão digital:** um script (`npm run lib:fingerprint`) gera
  `src/lib/guard/fingerprint.json` com os hashes dos n-gramas de tokens do
  KACTL (`src/ref/kactl/data.json`) e do notebook (`src/typing/notebook/`).
  O teste só lê a impressão digital, então a T153 pode apagar os dados de
  origem sem perder a guarda.
  *Teste:* `src/lib/guard/fingerprint.test.ts`. A impressão digital commitada
  bate com a que o script gera a partir dos dados atuais.
- **AC-3** — **Guarda:** `src/lib/guard/guard.test.ts` falha quando um verbete
  divide com as fontes mais que um limiar de n-gramas. Trechos abaixo de um
  tamanho mínimo, como o `for` de uma BFS, não contam. O limiar e o tamanho do
  n-grama ficam no `ADR-T145-1`.
  *Teste:* `src/lib/guard/guard.test.ts`: uma tabela com o Dinic do KACTL renomeado (falha), o mesmo
  algoritmo escrito de outro jeito (passa) e um trecho curto e comum (passa).
- **AC-4** — **Exceções:** `src/lib/guard/allowed.ts` lista os casos de fronteira
  liberados pelo dono, um a um, com o motivo. Uma exceção sem verbete
  correspondente faz o teste falhar.
  *Teste:* `src/lib/guard/guard.test.ts` (exceção libera o verbete; exceção órfã é apontada).
- **AC-5** — **Orçamento:** a guarda cabe no orçamento de trabalho do
  ADR-T66-1. *Teste:* `src/lib/guard/guard.timing.test.ts`.

## Out of scope

- Comparar com o cp-algorithms e o AtCoder Library, que não estão no
  repositório. Cabe à revisão do dono.

## Files owned

- `src/lib/guard/*`, `scripts/lib-fingerprint.mjs`, `package.json` (script
  `lib:fingerprint`)
- `docs/decisions/ADR-T145-1 *.md`

## Subtasks (one commit each)

- [x] spec — `docs(T145): specify library copy guard`
- [x] tests — `test(T145): add failing tests for library copy guard`
- [x] models — `feat(T145): add library copy guard types`
- [x] behaviour — `feat(T145): implement library copy guard`
- [x] quality — `chore(T145): extract run detection from the copy guard overlap`
- [x] docs — `docs(T145): record library copy guard log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-19.** Spec fechada no ADR-T145-1 (n = 8, trecho mínimo de 40
  tokens, limiar de 100 n-gramas), medido antes dos testes.
- 2026-12-19 — UNATTENDED CHOICE: limiar 100 em vez de 60. Os dois pegam o
  Dinic renomeado; com 100 ficam 13 arquivos do dono acima, com 60 são 28.
  O dono confere no ADR-T145-1.
- 2026-12-19 — UNATTENDED CHOICE: o teste da impressão digital compara com as
  fontes só enquanto elas existirem, para a T153 poder apagá-las.
- **2026-12-19.** Guarda implementada: os AC-1 a AC-5 têm teste verde. A
  impressão digital tem 46 611 hashes (373 kB) e nenhum verbete atual passa do
  limiar. `npm run check` verde (7209 testes, 2 pulados); o `test:timing` da
  guarda também. Sem E2E: nenhuma tela mudou. Cobertura de `src/lib/guard`:
  100% das linhas (o `vite.config.ts` não tem limiar para `src/lib/`, e não
  está em *Files owned*).
- **2026-12-19.** A guarda pronta, rodada sobre os 120 arquivos `<nome>.cpp`
  do Neovim mais o template, repete os valores por arquivo do ADR-T145-1
  (`simplex` 344, `manacher` 233, `lazy-segtree` 201, `suffix-automaton` 167,
  `dinic` 81) e os 50 com algum trecho. As contagens acima do limiar diferem da
  tabela do ADR: **11 acima de 100** (não 13) e **26 acima de 60** (não 28). A
  causa provável é o conjunto de arquivos medido; a decisão não muda. O ADR
  aceito não foi reescrito.
- **Verificação manual (dono):** conferir o limiar de 100 n-gramas no
  ADR-T145-1.
