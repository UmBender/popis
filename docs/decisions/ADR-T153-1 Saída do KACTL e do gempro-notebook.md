---
id: ADR-T153-1
title: Saída do KACTL e do gempro-notebook
status: accepted
kind: decision
date: 2026-12-20
task: T153
builds_on:
  - "[[ADR-T144-1 Biblioteca própria com autoria, licença MIT e verbetes por grupo]]"
  - "[[ADR-T145-1 Guarda contra cópia por impressão digital de n-gramas de tokens]]"
  - "[[ADR-T151-1 Biblioteca como aba própria da Referência]]"
  - "[[ADR-T152-1 Treino Notebook usa a biblioteca própria como fonte]]"
amends:
  - "[[ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais]]"
  - "[[ADR-T142-1 Verbete com quando não usar e contrato de entrada e saída]]"
  - "[[ADR-T151-1 Biblioteca como aba própria da Referência]]"
supersedes:
  - "[[ADR-T63-1 KACTL importado de um commit fixo com política de licença por arquivo]]"
  - "[[ADR-T71-1 Arquivos do KACTL publicados com permissão do mantenedor]]"
  - "[[ADR-T69-1 Templates de digitação importados do gempro-notebook]]"
  - "[[ADR-T48-1 Templates do notebook publicados com crédito e treino próprio]]"
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T153-1 Saída do KACTL e do gempro-notebook

## Context

Com os verbetes da biblioteca própria publicados na Referência (T146–T151) e
ligados ao treino Notebook (T152), o app não precisa mais distribuir nem
manter código de terceiros do KACTL (`src/ref/kactl/`) ou do `gempro-notebook`
(`src/typing/notebook/data/`). A guarda contra cópia (T145) já preserva a
impressão digital compilada em `src/lib/guard/fingerprint.json`.

## Decision

- Remover `src/ref/kactl/`, `src/ui/KactlScreen*`, a aba `ref-kactl` da
  Referência, os dados e o importador do `gempro-notebook` em
  `src/typing/notebook/` (`data/`, `index.ts`, `extract*`, `import*`,
  `data.test.ts`), os scripts `scripts/kactl-import.mjs` e
  `scripts/notebook-import.mjs`, e o spec `tests/e2e/kactl.spec.ts`.
- Substituir (`supersedes`) os ADRs ADR-T63-1, ADR-T71-1, ADR-T69-1 e ADR-T48-1.
- Redirecionar qualquer endereço `#kactl` ou `#kactl/...` para a Biblioteca
  via `src/lib/kactlRedirect.ts` (`KACTL_REDIRECTS` e `redirectKactlHash`):
  entradas com equivalente na biblioteca própria abrem `#lib/<grupo>/<id>`, e
  os demais casos abrem a capa `#lib`.
- Manter a guarda contra cópia (`src/lib/guard/`) funcionando apenas com o
  `fingerprint.json` commitado.
- Os testes exclusivos do código removido do KACTL e do importador do notebook
  saem junto com o código; os testes compartilhados e de regressão
  (`Highlight.test.tsx`, `T110-kactl-link-flake.test.ts`,
  `src/ref/heuristic.test.ts`, `fingerprint.test.ts`) são migrados para a
  biblioteca própria mantendo as mesmas invariantes.

## Alternatives considered

- **Manter os dados do KACTL numa área "Fontes externas"** — rejeitado pelo
  dono: a saída remove o código externo do bundle e da UI.
- **Apagar apenas `data/notebook.json` e manter o extrator LaTeX morto** —
  deixaria código morto e importadores sem uso no build/lint/cobertura.

## Consequences

- O bundle perde os dados do KACTL e do `gempro-notebook`.
- Links antigos `#kactl/...` continuam resolvendo para a Biblioteca sem erro.
- Recomputar `fingerprint.json` no futuro exigiria ter os dados externos fora
  do repositório; a guarda existente continua ativa indefinidamente.

## Rollback plan

Reverter os commits da T153, restaurar `src/ref/kactl/`, `KactlScreen*`, os
dados/importadores de `src/typing/notebook/` e os scripts de importação, e
registrar um ADR `kind: rollback` revertendo este.
