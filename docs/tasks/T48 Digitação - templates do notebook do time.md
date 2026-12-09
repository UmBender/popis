---
id: T48
title: Digitação - templates do notebook do time
status: done
depends_on: [T69]
branch: task/T48-notebook-typing
adrs: [ADR-T48-1]
tags: [task]
---

# T48 Digitação - templates do notebook do time

## Goal

Um item **Notebook** na pasta Digitação para treinar o que o time faz na
prova: copiar do notebook impresso para o editor, rápido e sem erro. A
fonte é o notebook que o time usa na maratona, o **gempro-notebook**
(`~/gempro-notebook`). Os templates entram com o título, a descrição e a
edição de origem, e o treino mede a velocidade e os erros por template.

## O que o notebook tem (levantado em 2026-11-24)

- `content/<categoria>/<nome>.cpp`, com 132 `.cpp` nas categorias
  `contest`, `dsa`, `geometry`, `graph`, `math`, `strings`, `problems` e
  outras. O código do template fica entre `// begin template //` e
  `// end template //` (130 arquivos); fora disso há includes e testes.
- `content/<categoria>/main.tex` lista cada template com
  `\templateentry{título}{descrição curta}{descrição}{caminho}`. O que
  está dentro de `\ifextended … \fi` só aparece no `gempro-extended.pdf`,
  e o resto é a **edição core** (`gempro.pdf`, "os templates mais
  importantes").
- `content/contest/` tem o `template.cpp`, o `.bashrc` (funções `c`,
  `cs`, `gen`, `rr`, `chk`), o `.vimrc` e o `gen.py`, que o time digita
  no começo da prova.
- Os arquivos usam tab para indentar, e há linhas com mais de 80
  colunas.
- O repositório é `GEMPRO-CODE/gempro-notebook`, **público e sem
  licença**. A maior parte dos commits é de um colega de time.

## Decisão do dono (2026-11-24)

**Opção 1: publicar no site**, com o crédito e o link do repositório.
Assim:

- `npm run notebook:import -- <pasta>` gera os dados em
  `src/typing/notebook/data/` e eles são commitados, como a biblioteca da
  T34. O site do Pages é construído com eles, sem acessar o notebook.
- A tela e o relatório mostram "Templates do GEMPRO Notebook" com o link
  para `https://github.com/GEMPRO-CODE/gempro-notebook` e o commit de
  origem.
- **Condição para o merge na `main`:** o time concorda com a publicação,
  de preferência com uma licença no notebook. O dono confirma isso no
  *Log* antes de a task ir para `done`. Sem a confirmação, a branch fica
  em `review`.

**2026-11-28:** o dono confirmou que o time já concorda com a publicação.
O extrator e o importador (antes AC-1 e AC-5 desta task) passaram para a
[[T69 Digitação - importar o gempro-notebook]], e a edição core virou a
biblioteca padrão da T32.

## Opções que foram consideradas

O popis é publicado no GitHub Pages. Se os templates entrarem no build,
o código do colega fica público dentro do site, sem licença que permita
isso. Para a T34, o dono já deixou de fora o `icpc_prep/` por esse
motivo. Opções:

1. **Publicar no site**, com o crédito e o link do repositório, depois de
   o time concordar (de preferência com uma licença no notebook).
2. **Só local:** o script gera os dados numa pasta ignorada pelo git, e
   o item só aparece no `npm run dev` e nos builds locais.
3. **Importar no navegador:** a pessoa escolhe a pasta do notebook (ou o
   `.zip`), e os templates ficam no armazenamento local, como no upload
   da T32.

## Spec

Decisões em [[ADR-T48-1 Templates do notebook publicados com crédito e treino próprio]].
Dados: só `src/typing/notebook/data/notebook.json` (T69). Contrato da tela
(papéis e `data-testid`) nos testes.

- **AC-1**: movida para a T69.
- **AC-2**: **Normalização para digitação** (`normalizeCode`, `splitParts`,
  `notebookParts` em `src/typing/notebook/normalize.ts`):
  - tab no começo da linha vira 4 espaços (indentação da T10); espaços no
    fim saem; linhas em branco saem (regra do corpus); CRLF vira LF; sem
    newline no fim;
  - template com mais de 60 linhas é dividido em blocos de nível zero;
    blocos vizinhos são juntados enquanto couberem em 60 linhas; um bloco
    único maior que 60 linhas é uma parte só;
  - Testes: `src/typing/notebook/normalize.test.ts` ("normalizeCode turns
    leading tabs into four spaces", "… strips trailing spaces", "… drops
    blank lines", "… converts CRLF", "splitParts keeps a short template in
    one part", "splitParts splits at top-level blocks", "splitParts keeps
    one oversized block whole", "notebookParts of every committed template
    fits the engine rules"); `src/typing/notebook/normalize.prop.test.ts`
    (juntar as partes reconstrói o código normalizado; nenhuma parte passa
    de 60 linhas, a não ser um bloco único maior; a normalização é
    idempotente; o resultado não tem tab, linha em branco nem espaço no
    fim).
- **AC-3**: **Treino Notebook** (`src/ui/NotebookTypingScreen.tsx`, quarta
  aba da pasta Digitação, "Notebook"):
  - **AC-3a** edição, categoria e busca (`src/typing/notebook/plan.ts`:
    `templatesOf`, `categoriesOf`, `searchTemplates`, `plainLatex`);
    core é o padrão e `extended` mostra todos. Testes: `plan.test.ts`
    ("templatesOf core lists only core templates", "templatesOf extended
    lists every template", "categoriesOf keeps the order of first
    appearance", "searchTemplates matches title, id and summary ignoring
    case", "searchTemplates requires every word", "plainLatex unwraps
    texttt and math"), `NotebookTypingScreen.test.tsx` ("edition defaults
    to core and extended lists more templates", "category and search
    filter the template list");
  - **AC-3b** o código é digitado com o motor da T10, parte por parte; o
    resultado mostra CPM, precisão, tempo total e as linhas com mais erro.
    Testes: `NotebookTypingScreen.test.tsx` ("a template is typed with
    auto-indent and shows the result", "a long template is typed part by
    part", "result lists the lines with most errors");
  - **AC-3c** histórico por template (`src/storage/notebook.ts`:
    `loadNotebookResults`, `appendNotebookResult`, `templateHistory`) com
    melhor tempo e tendência; "Treinar os mais lentos" sorteia entre os 5
    de menor melhor CPM (`slowestIds`, `pickSlowest` em `plan.ts`). Testes:
    `src/storage/notebook.test.ts` ("results round-trip", "corrupt data
    loads as empty", "history reports best time and trend", "store keeps
    only the latest 200 results"), `plan.test.ts` ("slowestIds returns the
    five templates with the lowest best CPM", "pickSlowest is
    deterministic for a seed"), `NotebookTypingScreen.test.tsx` ("a
    finished template is saved to the history and shown on the list",
    "Treinar os mais lentos picks among the slowest and is disabled
    without history");
  - **AC-3d** "Início de prova" monta `template.cpp`, `.bashrc`, `.vimrc`
    (`contestStart`) e mede o tempo total. Testes: `plan.test.ts`
    ("contestStart returns template.cpp, .bashrc and .vimrc in order",
    "contestStart throws when a file is missing"),
    `NotebookTypingScreen.test.tsx` ("Início de prova types the three
    files in sequence and saves the total time");
  - **AC-3e** eventos da T22: drill `typing.notebook`, KC
    `typing.notebook.<id>`, um por linha, `extra.i` contínuo nas partes.
    Testes: `src/stats/event.test.ts` ("DRILLS includes typing.notebook"),
    `NotebookTypingScreen.test.tsx` ("typing a template records
    typing.notebook events with the template KC");
  - **AC-3f** item na árvore e aba: `notebook` em `sections.ts` (Digitação,
    sem toque), `TYPING_TABS` e `App.tsx`. Testes: `sections.test.ts`
    (estendidos com `notebook`), `coherence.test.tsx` (título
    "Digitação"), `tests/e2e/notebook-typing.spec.ts` (abrir o item, digitar
    um template inteiro, ver o resultado e o crédito).
- **AC-4**: removido, porque a T32 virou `dropped`.
- **AC-5**: movida para a T69. Fica aqui só o crédito na tela do treino.
  - Testes: `src/ui/NotebookTypingScreen.test.tsx` ("credit line links to
    the notebook repository").

## Out of scope

- Mudar o notebook. O popis só lê.
- O `.tex` dos tópicos teóricos (`extra/`): não é código para digitar.
  Pode entrar na Referência (T46) num passo futuro.

## Files owned

- `src/typing/notebook/normalize.ts` (novo) e os testes
- `src/ui/NotebookTypingScreen.tsx`, `src/ui/App.tsx`, `src/ui/shell/sections.ts`
- `src/stats/event.ts`, `tests/e2e/notebook-typing.spec.ts`
- `src/typing/notebook/plan.ts` (novo) e `src/storage/notebook.ts` (novo),
  com os testes; `src/ui/TypingScreen.tsx` (aba), e os testes existentes
  `src/ui/shell/sections.test.ts` e `src/ui/coherence.test.tsx` (só
  acrescentam o item novo). Motivo no ADR-T48-1.

## Subtasks (one commit each)

- [x] spec: ADR-T48-1 (templates do notebook publicados com crédito, gerados por script e commitados) e testes nomeados
- [x] tests
- [x] models
- [x] behaviour
- [x] quality: `npm run check`, coverage e e2e
- [x] docs

## Log

- 2026-11-28 — A T32 virou `dropped`. A task fica só com a cópia do
  notebook, sem a ligação com o De memória, e depende apenas da T69.
- 2026-12-09 — Passos 1–4 (spec, testes, modelos) commitados antes; passo 5
  implementa `normalize.ts`, `plan.ts`, `storage/notebook.ts` e a tela. A
  tela usa o motor da T10 (`typeText`, `pressEnter`, `backspace`) e o
  `traceCode`/`codeEvents` da T22, com o drill trocado para
  `typing.notebook` e `extra.i` somado ao deslocamento da parte.
- 2026-12-09 — Passo 6: `npm run check` verde e o e2e
  `tests/e2e/notebook-typing.spec.ts` passa. Fora de *Files owned*, mas
  exigido por testes que já existiam: `popis.notebook` entrou em
  `ROUND_KEYS` (`src/storage/profile.ts`) e em `INCLUDED`
  (`profile.test.ts`, só acrescenta), a linha `notebook` em
  `docs/architecture/Telas.md` com a captura
  `notebook-menu-desktop.png`, e o item em `scripts/screenshots.mjs`.
  Também: um `as number` desnecessário saiu de
  `NotebookTypingScreen.test.tsx` (lint, sem mudar a asserção) e o código
  na tela é renderizado em trechos de mesma marca, porque um `<span>` por
  caractere deixava os testes de template longo lentos (15 s, limite 20 s).
- 2026-12-09 — UNATTENDED CHOICE: a tendência do histórico compara o
  último tempo com a média dos até 3 anteriores, com margem de 5%
  (`faster` abaixo de 95%, `slower` acima de 105%, senão `steady`); o spec
  não fixava a margem.
- 2026-12-09 — Manual checks: `plainLatex` só desembrulha `\texttt{}` e
  `$`, como no spec; a lista ainda mostra LaTeX como `\le`, `\log` e
  `\texttt{\{r,m\}}` em alguns resumos. Conferir se vale uma task para
  limpar mais macros. Conferir o visual da tela (captura em
  `docs/attachments/telas/2026-12-02/notebook-menu-desktop.png`).
- 2026-12-10 — Integração: o e2e completo mostrou que o mapa
  `GROUP_BY_LABEL` de `tests/e2e/coherence.spec.ts` não tinha o Notebook (o
  teste esperava o `h1` "Notebook", e o certo é "Digitação"). O teste foi
  corrigido na `main`; o app já estava certo.
