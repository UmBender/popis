---
id: ADR-T152-1
title: Treino Notebook usa a biblioteca própria como fonte
status: accepted
kind: decision
date: 2026-12-20
task: T152
builds_on:
  - "[[ADR-T144-1 Biblioteca própria com autoria, licença MIT e verbetes por grupo]]"
  - "[[ADR-T146-1 Oráculo da biblioteca grava saída, estresse e digest por grupo]]"
  - "[[ADR-T151-1 Biblioteca como aba própria da Referência]]"
amends:
  - "[[ADR-T48-1 Templates do notebook publicados com crédito e treino próprio]]"
  - "[[ADR-T69-1 Templates de digitação importados do gempro-notebook]]"
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T152-1 Treino Notebook usa a biblioteca própria como fonte

## Context

Com a biblioteca própria implementada e integrada à Referência (T144–T151), os
templates em C++ do repositório passam a ser escritos e mantidos sob licença
MIT em `src/lib/entries/`. O treino **Notebook** (ADR-T48-1) ainda lia os
templates importados do `gempro-notebook` (ADR-T69-1), que possuem filtro
`core`/`extended`, sequência de início baseada em `.bashrc`/`.vimrc` e linha
de crédito externa.

## Decision

- O treino **Notebook** (`NotebookTypingScreen`) passa a usar exclusivamente os
  verbetes da biblioteca própria carregados sob demanda por `loadLibrary()`
  (`src/lib/load.ts`), preservando a separação de chunk da ADR-T146-1.
- Cada `LibraryEntry` é mapeada para `LibraryTemplate` usando `id`, `title`,
  `group` (como categoria, exibida pelos rótulos de `LIBRARY_TOPICS`), `when`
  (como resumo) e `code` (como conteúdo digitável).
- Sem o campo `edition`, o filtro `Core` / `Extended` sai da tela e todos os
  verbetes da biblioteca são listados. A linha de crédito externa dá lugar à
  indicação da biblioteca própria em C++ (licença MIT).
- **Início de prova** passa a sequenciar os dois verbetes do grupo `infra`
  (`contest-template`, `file-hash`), mantendo o `CONTEST_START_RESULT_ID` e o
  histórico `NotebookResult` compatíveis por `templateId` em `popis.notebook`.
- Na Referência → **Biblioteca**, cada página de verbete oferece o botão
  **Treinar digitação**, que navega via `App.tsx` para o treino Notebook já
  iniciado no template daquele verbete.
- Os dados antigos em `src/typing/notebook/data/` permanecem no repositório até
  a T153, que fará a remoção completa do KACTL e do `gempro-notebook`.

## Alternatives considered

- **Importar `src/lib/entries.ts` estaticamente no treino** — quebraria a
  restrição da ADR-T146-1 (`tests/library-chunk.test.ts`), colocando os `.cpp`
  da biblioteca no chunk inicial do app.
- **Manter apenas `contest-template` em Início de prova** — perderia a
  sequência de múltiplos passos do treino de início de prova; incluir
  `file-hash` mantém a sequência com os verbetes de `infra`.

## Consequences

- O treino Notebook e a Referência → Biblioteca compartilham exatamente os
  mesmos templates e ids.
- Resultados antigos em `popis.notebook` com ids do `gempro-notebook` seguem
  válidos no armazenamento, embora não correspondam mais aos novos ids
  quando "Treinar os mais lentos" filtra pelos templates disponíveis.

## Rollback plan

Reverter os commits da T152: `NotebookTypingScreen` volta a ler `NOTEBOOK_DATA`
e sai o botão **Treinar digitação** de `LibraryScreen.tsx`. Registrar um ADR
`kind: rollback` revertendo este.
