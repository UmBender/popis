---
id: ADR-T48-1
title: Templates do notebook publicados com crédito e treino próprio
status: superseded
kind: decision
date: 2026-12-09
task: T48
builds_on: [ADR-T69-1, ADR-T10-1]
amends: []
supersedes: []
reverts: []
superseded_by: ADR-T153-1
reverted_by:
tags: [adr]
---

# ADR-T48-1 Templates do notebook publicados com crédito e treino próprio

## Context

O gempro-notebook é público e não tem licença. O dono decidiu em 2026-11-24
publicar os templates no site, com crédito, e confirmou em 2026-11-28 que o
time concorda. Os dados já estão commitados em
`src/typing/notebook/data/notebook.json` (T69, commit de origem
`97f9028`). A T48 só precisa de uma tela que os use.

## Decision

- Os templates vêm **só** dos dados commitados. O popis não lê
  `~/gempro-notebook` nem acessa a rede.
- A tela **Notebook** (item da pasta Digitação) mostra "Templates do
  GEMPRO Notebook", com o link do repositório e o commit de origem tirados
  dos dados (`source`).
- **Normalização** (`normalizeCode`): CRLF vira LF; cada tab no começo da
  linha vira 4 espaços (a indentação do motor da T10); tab no meio da linha
  vira um espaço; espaços no fim da linha saem; **linhas em branco saem**,
  como no corpus da T10 (ADR-T10-1: sem linhas em branco); sem newline no
  fim. A normalização é idempotente.
- **Partes** (`splitParts`): um template com mais de 60 linhas é dividido
  em blocos de nível zero (uma linha sem indentação que não começa com `}`,
  logo depois de uma linha sem indentação que começa com `}` ou termina em
  `;`). Blocos vizinhos são juntados enquanto a parte couber em 60 linhas;
  um bloco sozinho maior que 60 linhas é uma parte só. Juntar as partes com
  `\n` reconstrói o código normalizado.
- **Edições:** `core` (padrão) mostra os templates `core`; `extended`
  mostra todos (o PDF estendido contém o core).
- **Início de prova:** a sequência `contest/template.cpp`,
  `contest/.bashrc`, `contest/.vimrc`, na ordem; o tempo é a soma dos três.
- **Histórico** em `src/storage/notebook.ts` (chave `popis.notebook`, até
  200 resultados): um resultado por template digitado até o fim (todas as
  partes), com CPM, precisão, erros e tempo total. "Treinar os mais lentos"
  sorteia entre os 5 templates com o menor melhor CPM.
- **Eventos (T22):** drill novo `typing.notebook`, KC
  `typing.notebook.<id do template>`, um evento por linha digitada;
  `extra.i` é o índice da linha no template inteiro (as partes seguem em
  sequência), para as chaves dos eventos não colidirem.
- **Arquivos fora do spec original:** `src/storage/notebook.ts` e
  `src/typing/notebook/plan.ts` (lógica pura de edição, busca, sequência e
  mais lentos) entram em *Files owned*, porque o histórico por template
  precisa de um lugar e a tela não deve conter lógica.

## Alternatives considered

- **Manter as linhas em branco:** o motor aceita, mas a regra do corpus
  (ADR-T10-1) as proíbe e elas só dão uma tecla vazia a mais.
- **Guardar o histórico no store de Código:** mistura resultados de
  snippets com templates e mudaria `typingSummary`.

## Consequences

- O código do colega fica público no site; o crédito e o link são parte da
  tela. Se o time pedir a retirada, basta apagar `data/notebook.json` e o
  item da árvore.
- Atualizar o notebook é rodar `npm run notebook:import` (T69) e commitar.

## Rollback plan

Reverter os commits da T48: o item Notebook, `NotebookTypingScreen`,
`plan.ts`, `normalize.ts`, `storage/notebook.ts` e o drill
`typing.notebook`. Os dados da T69 ficam.
