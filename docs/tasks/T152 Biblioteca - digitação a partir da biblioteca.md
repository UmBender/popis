---
id: T152
title: Biblioteca - digitação a partir da biblioteca
status: review
branch: task/T152-library-typing
depends_on: [T147, T148, T149, T150, T151]
adrs: [ADR-T152-1]
tags: [task]
---

# T152 Biblioteca - digitação a partir da biblioteca

## Goal

Digitação → **Notebook** passa a usar a biblioteca própria como única fonte,
e cada verbete da Biblioteca ganha **Treinar digitação**. Ideia B5.

## Spec

- **AC-1** — **Fonte:** o treino Notebook sorteia e lista os templates dos
  verbetes da biblioteca própria (`loadLibrary()`, mapeando `id`, `title`,
  `group` como categoria, `when` como resumo e `code` como conteúdo
  digitável), sem filtro `core`/`extended` e usando `contest-template` e
  `file-hash` em **Início de prova**. Os dados do gempro-notebook continuam
  no repositório até a T153.
  *Teste:* `src/typing/notebook/plan.test.ts`,
  `src/typing/notebook/normalize.test.ts` e
  `src/ui/NotebookTypingScreen.test.tsx`.
- **AC-2** — **Treinar digitação:** a página do verbete (T151) ganha o botão
  **Treinar digitação**, que abre `NotebookTypingScreen` direto no template
  daquele verbete via navegação em `App.tsx`.
  *Teste:* `src/ui/LibraryScreen.test.tsx` (`T152 AC-2 train typing button`)
  e `src/ui/App.library.test.tsx` (`T152 AC-2 opens notebook typing from library entry`).
- **AC-3** — **Registro:** `ADR-T152-1` emenda o ADR-T48-1 e o ADR-T69-1: a
  fonte do treino passa a ser a biblioteca própria.
  *Teste:* `docs/decisions/ADR-T152-1 Treino Notebook usa a biblioteca própria como fonte.md`.
- **AC-4** — **Navegador:** os specs de digitação (e biblioteca/coerência) de
  `tests/e2e/` continuam passando, incluindo o fluxo de digitar um verbete da
  biblioteca pelo item Notebook e pelo botão **Treinar digitação**.
  *Teste:* `tests/e2e/notebook-typing.spec.ts`, `tests/e2e/library.spec.ts`,
  `tests/e2e/typing.spec.ts`, `tests/e2e/coherence.spec.ts`.

## Out of scope

- Apagar os dados do notebook (`src/typing/notebook/data/`, T153).

## Files owned

- `src/typing/notebook/*` (fonte/plano em `types.ts`, `plan.ts`; testes `plan.test.ts`, `normalize.test.ts`)
- `src/ui/LibraryScreen.tsx`, `src/ui/LibraryScreen.test.tsx`
- `src/ui/NotebookTypingScreen.tsx`, `src/ui/NotebookTypingScreen.test.tsx`
- `src/ui/App.tsx`, `src/ui/App.library.test.tsx`
- `tests/e2e/notebook-typing.spec.ts`
- `docs/decisions/ADR-T152-1 Treino Notebook usa a biblioteca própria como fonte.md`

## Subtasks (one commit each)

- [x] spec — `docs(T152): specify library typing source`
- [x] tests — `test(T152): add failing tests for library typing source`
- [x] models — `feat(T152): add library typing source types`
- [x] behaviour — `feat(T152): implement library typing source`
- [x] quality — `refactor(T152): simplify notebook typing screen states`
- [x] docs — `docs(T152): record library typing source log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **2026-12-20.** Spec fechado conforme `.batch/plan.md`:
  - *Files owned* ampliado para incluir `src/ui/NotebookTypingScreen.tsx`, `src/ui/App.tsx` e `src/ui/App.library.test.tsx`, necessários porque a tela do treino Notebook troca a fonte para `loadLibrary()` e o botão **Treinar digitação** em `LibraryScreen.tsx` navega via callback em `App.tsx`.
  - `UNATTENDED CHOICE:` **Início de prova** usa os dois verbetes de `infra` em ordem (`contest-template`, `file-hash`) para preservar a sequência de múltiplos passos.
  - `UNATTENDED CHOICE:` `NotebookTypingScreen` carrega os verbetes via prop `load` (padrão `loadLibrary` de `src/lib/load.ts`) para manter o código da biblioteca fora do chunk inicial (`ADR-T146-1`).
  - `UNATTENDED CHOICE:` O botão **Treinar digitação** fica no cabeçalho `.lib-entry-head` do verbete em `LibraryScreen.tsx`, mantendo `data-testid="lib-template"` com apenas o botão de copiar.
- **2026-12-20.** Implementado e revisado (`ADR-T152-1` aceito):
  - `src/typing/notebook/plan.ts` e `types.ts` passam a mapear `LibraryEntry` em `LibraryTemplate` (`libraryTemplates`) usando `id`, `title`, `group` (rótulos de `LIBRARY_TOPICS`), `when` e `code`, sem filtro `core`/`extended` e sequenciando `contest-template` e `file-hash` em **Início de prova** (`CONTEST_START_IDS`).
  - `NotebookTypingScreen.tsx` carrega a biblioteca sob demanda via `loadLibrary()`, remove o filtro `core`/`extended` e o crédito antigo, aceita `initialTemplateId` + `onConsumeInitial` e unifica o cabeçalho/estado de carregamento e erro.
  - `LibraryScreen.tsx` adiciona o botão **Treinar digitação** no cabeçalho de cada verbete, e `App.tsx` conecta a navegação para abrir `NotebookTypingScreen` diretamente no template escolhido.
  - Verificação: `npm run check` verde (432 arquivos, 7294 testes passando, 2 condicionais ignorados, lint, prettier e build com `entries` em chunk separado); 12/12 casos E2E passando em `notebook-typing.spec.ts`, `library.spec.ts`, `typing.spec.ts` e `coherence.spec.ts`.
  - *Manual checks:* abrir um verbete na Biblioteca, clicar em **Treinar digitação** e conferir visualmente que o treino abre com o código do verbete.
