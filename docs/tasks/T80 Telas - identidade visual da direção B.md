---
id: T80
title: Telas - identidade visual da direção B
status: review
wave: 0
branch: task/T80-direction-b-identity
depends_on: [T74, T75, T76, T77, T78, T79]
adrs: ["ADR-T80-1", "ADR-T80-2"]
tags: [task, ui]
---

# T80 Telas - identidade visual da direção B

## Goal

M7 do plano (U14, U15; R5): o app inteiro adota a direção B, com Inter na interface e Hack no código.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

**Decidido no spec:** fontes em [[ADR-T80-1 Fontes Inter e Hack empacotadas]];
cores de sintaxe da tela aprovada com os nomes `--syn-*` em
[[ADR-T80-2 Cores de sintaxe da direção B]] (emenda o ADR-T70-2).

## Spec

- **AC-1** — A interface usa Inter e o código usa Hack, empacotadas com o
  app (`public/fonts/`), sem CDN e sem ligaduras no código
  (ADR-T80-1). *Testes:* `tests/fonts.test.ts` (novo, Vitest, sem DOM):
  - `public fonts hold the eight font files and both licences`:
    `public/fonts/` tem `Inter-{Regular,Bold,Italic,BoldItalic}.ttf`,
    `Hack-{Regular,Bold,Italic,BoldItalic}.ttf`,
    `rsms-inter-fonts-LICENSE.txt` e `source-foundry-hack-fonts-LICENSE.md`.
  - `fonts.css declares four faces of Inter and four of Hack`: os blocos
    `@font-face` de `src/ui/fonts.css` dão exatamente os pares
    (família, `font-weight` 400|700, `font-style` normal|italic) de Inter
    e Hack; cada `src` é `url("/fonts/<arquivo>.ttf") format("truetype")`
    de um arquivo existente em `public/fonts/`, e cada bloco tem
    `font-display: swap`.
  - `fonts.css defines the interface and code font tokens`: o texto
    contém `--font-ui: "Inter", system-ui, sans-serif;` e
    `--font-mono: "Hack", ui-monospace, monospace;`.
  - `every font-family outside @font-face uses a font token`: em todo
    `src/ui/**/*.css`, tirados os blocos `@font-face`, cada valor de
    `font-family` é `var(--font-ui)` ou `var(--font-mono)`.
  - `every monospace rule turns ligatures off`: todo bloco de regra com
    `font-family: var(--font-mono)` tem `font-variant-ligatures: none`.
  - `no stylesheet or page loads from another origin`: nenhum `url(` em
    `src/ui/**/*.css` e nenhum `href`/`src` em `index.html` começa com
    `http:`, `https:` ou `//`.
  - `app.css imports fonts.css`: `src/ui/app.css` contém
    `@import "./fonts.css";`.
  - E2E em `tests/e2e/identity.spec.ts` (projeto `chromium`):
    `interface uses Inter and code uses Hack without ligatures from the app origin`
    — em `/`, o `font-family` computado de `body` começa por `Inter`
    (aspas opcionais); depois de `pickItem(page, "Código")`, o primeiro
    `pre` visível tem `font-family` começando por `Hack` e
    `font-variant-ligatures` `none`; após `document.fonts.ready`, há
    `FontFace` com status `loaded` das famílias `Inter` e `Hack` (sem
    aspas); toda requisição da página tem a origem do app.
  - E2E em `tests/e2e/mobile.spec.ts` (projeto `mobile`, sob `/popis/`):
    `fonts load from the app under /popis/ on a phone` — em `./`, após
    `document.fonts.ready`, Inter tem status `loaded` e alguma resposta
    tem caminho que começa por `/popis/fonts/` e status 200.
- **AC-2** — As telas seguem a direção B, e os itens de toque continuam
  funcionando sem rolagem horizontal. Os cartões da tela inicial ganham o
  fundo e os cantos de `inicio.html`; as três colunas ficam. *Testes:*
  - `tests/e2e/identity.spec.ts`:
    `home cards have the direction B surface and rounded corners` — em
    `/`, os três `.home .card` têm `background-color`
    `rgb(13, 12, 12)` (`--surface`) e `border-radius` `16px`.
  - Os testes existentes de `tests/e2e/mobile.spec.ts` (alvos de toque,
    sem rolagem horizontal) e
    `tests/e2e/regression-T75-home-contests-fold.spec.ts` (a inicial cabe
    em 1280×720 com Inter) continuam passando sem mudança.
- **AC-3** — As cores de sintaxe seguem a decisão do dono, registrada no
  ADR-T80-2: função `#7fa8bc`, string `#8aa86e`, pré-processador
  `#aa88ac`; as outras ficam. *Testes:* `tests/syntax-theme.test.ts`
  (valores novos em `SYNTAX`; o caso de cores reservadas passa a ser
  `no syntax token reuses an error or warning colour`, com `--wrong` e
  `--warning`) e `tests/colors.test.ts` (sem mudança: a tabela do Theme
  sincroniza com `theme.css`).

## Design (para o passo de comportamento)

- `src/ui/fonts.css`: oito `@font-face` + `:root { --font-ui; --font-mono }`.
  `src/ui/app.css` começa com `@import "./fonts.css";` ao lado do de
  `scale.css`; o `:root` usa `font-family: var(--font-ui)`.
- `pre, code, kbd, samp` e os elementos que alinham por coluna (texto e
  `textarea` da Digitação, cursor-fantasma, buffer do Vim, terminal do
  Shell e do GDB, linhas do Regex): `font-family: var(--font-mono);
  font-variant-ligatures: none;`. Os `var(--mono, monospace)` e
  `var(--font-mono)` soltos de `app.css` viram `var(--font-mono)` com
  ligaduras desligadas.
- `src/ui/scale.css` ganha `--radius: 1rem;`; `.home .card` em
  `src/ui/home/home.css` usa `background: var(--surface);
  border-radius: var(--radius); padding: var(--space-4);`. Se a inicial
  deixar de caber em 1280×720 (regressão T75), reduza o padding para
  `var(--space-3)`.
- `src/ui/theme.css` e a tabela de `docs/architecture/Theme.md`: os três
  valores novos de `--syn-*`.
- `docs/architecture/Shell.md`: a linha *Fonte* passa a citar Inter e
  Hack (ADR-T80-1).
- Modelos (passo 4): não há tipos TypeScript novos; o passo cria
  `src/ui/fonts.css` só com os tokens e o `@import` em `app.css`, e copia
  as fontes e licenças de `.batch/fonts/` para `public/fonts/`.

## Out of scope

- Mudar o destaque de sintaxe além das cores.
- Converter as fontes para WOFF2.

## Files owned

- `src/ui/`
- `public/fonts/` (novo: fontes e licenças)
- `tests/fonts.test.ts` (novo)
- `tests/syntax-theme.test.ts` (valores da T70 que o dono trocou)
- `tests/e2e/identity.spec.ts`, `tests/e2e/mobile.spec.ts`
- `docs/decisions/`
- `docs/architecture/Theme.md`
- `docs/architecture/Shell.md` (a linha *Fonte* cita JetBrains Mono)

## Subtasks (one commit each)

- [x] spec — `docs(T80): …`
- [x] tests — `test(T80): …`
- [x] models — `feat(T80): …`
- [x] behaviour — `feat(T80): …`
- [x] quality — sem mudança de código: `check` já verde após o passo 5 (passo pulado, nada a produzir)
- [x] docs — `docs(T80): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: Inter e os
  cartões mudam as medidas da tela inicial; ela tem de continuar cabendo em
  1280×720 com nomes longos de contests
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`; os nomes são
  cortados na segunda linha). Os cartões da tela inicial ainda não têm
  fundo nem cantos como em `inicio.html` (AC-2). A disposição em três
  colunas fica como está até o dono decidir (o protótipo usa duas), assim
  como o conteúdo da rodada anotado no Log da T76.
- 2026-12-04 — spec (batch, fase 1): ADR-T80-1 (fontes) e ADR-T80-2
  (cores). UNATTENDED CHOICE: fontes TTF em `public/fonts/` via
  `@font-face`, padrão recomendado do plano. Files owned ampliado com
  `public/fonts/`, os testes e `docs/architecture/Shell.md` (cita a fonte
  antiga). O caso de cores reservadas de `tests/syntax-theme.test.ts`
  deixa de proibir `--accent` e `--correct` por decisão do dono
  (ADR-T80-2).
- 2026-12-04 — testes (batch, fase 1): `tests/fonts.test.ts` (7 casos do
  AC-1, vermelhos por asserção: faltam `public/fonts/`, `fonts.css`, o
  `@import` e os tokens), valores novos em `tests/syntax-theme.test.ts`
  (AC-3), dois casos em `tests/e2e/identity.spec.ts` e um em
  `tests/e2e/mobile.spec.ts`. O caso de origem ignora URLs `data:` e
  `blob:` (não são requisições de rede). `no stylesheet or page loads from
  another origin` já passa: é uma guarda.
- 2026-12-04 — modelos (batch, fase 1): sem tipos TypeScript novos. `src/ui/fonts.css` só com `--font-ui` e `--font-mono`, `@import "./fonts.css";` em `app.css` logo depois do de `scale.css`, e as oito fontes e as duas licenças copiadas de `.batch/fonts/` para `public/fonts/`. Falta para o passo 5: os oito `@font-face`, `font-family` em tokens com ligaduras desligadas, `--radius` e os cartões, e os valores `--syn-*` (ver *Design*).
- Verificações manuais para o dono: ver o app inteiro; telas de
  digitação e cores de sintaxe (string pendente contra caractere
  acertado).
- 2026-12-04 — comportamento (batch, fase 2): oito `@font-face`,
  `--font-ui`/`--font-mono`, ligaduras desligadas no código, `--radius` em
  `app.css` (o teste da T74 fixa o conjunto de tokens de `scale.css`),
  cartões da inicial com `--surface` e cantos de 1rem, e os três valores
  `--syn-*` em `theme.css`, `Theme.md` e `Shell.md`.
- 2026-12-04 — qualidade: passo pulado (nada a refatorar; sem `todo`
  restante). `npm run check` e `npm run coverage` verdes (297 arquivos,
  5805 testes). `npm run test:e2e`: 89 passam; `shell-drill.spec.ts`
  (projeto `mobile`, T39) falhou uma vez em `shell-path` com a máquina
  carregada e passou ao rodar sozinho (instável por carga, não ligado à
  T80).
- 2026-12-04 — docs: status `review`, ADR-T80-1 e ADR-T80-2 `accepted`.
  Sem desvios do spec.
