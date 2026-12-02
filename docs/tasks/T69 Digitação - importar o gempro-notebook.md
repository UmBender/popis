---
id: T69
title: Digitação - importar o gempro-notebook
status: review
depends_on: []
branch: task/T69-notebook-import
adrs: ["[[ADR-T69-1 Templates de digitação importados do gempro-notebook]]"]
tags: [task]
---

# T69 Digitação - importar o gempro-notebook

## Goal

Os templates do **gempro-notebook** (`~/gempro-notebook`) viram dados
commitados no popis, gerados por script. Eles são a fonte da
[[T48 Digitação - templates do notebook do time]], onde está o
levantamento do notebook.

## Decisões do dono (2026-11-28)

- A biblioteca de trechos usa apenas códigos do gempro-notebook.
- O time já concorda com a publicação no site, com o crédito e o link do
  repositório.
- O `profile.json` da T31 continua vindo do `comp`.

## Spec

Decisão de arquitetura: [[ADR-T69-1 Templates de digitação importados do gempro-notebook]]
(emenda o ADR-T34-1).

- **AC-1**: **Extrator puro** `src/typing/notebook/extract.ts`:
  - a partir dos arquivos (`{ path, content }`), devolve
    `{ id, category, title, summary, edition: "core" | "extended",
    code }`;
  - lê os `\templateentry` e o `\ifextended` dos `main.tex`, e o código
    entre os marcadores;
  - um arquivo sem marcadores entra inteiro (os de `contest/`); um
    `\templateentry` cujo arquivo não existe vira um aviso no relatório,
    não um erro.
  - Regras completas em *Contrato do extrator*, abaixo.
  - Testes: `src/typing/notebook/extract.test.ts` (`describe("extractNotebook")`, fixtures reduzidas inline: um `book.tex` com uma categoria dentro de `\ifextended`, um `main.tex` com `\ifextended`/`\else`, um `.cpp` com marcadores, um sem, um caminho que falta, um repetido, uma macro sem argumentos) e `src/typing/notebook/extract.prop.test.ts` ("extraction does not depend on the order of the input files").
- **AC-2**: **Importação** `npm run notebook:import -- <pasta>`
  (`scripts/notebook-import.mjs`), no molde do `library:mine` da T34:
  - lê os arquivos rastreados pelo git na pasta e grava os dados em
    `src/typing/notebook/data/` com o commit de origem e o link do
    repositório;
  - grava o relatório em `docs/architecture/Templates do notebook.md`
    (quantos templates por edição e categoria, os avisos do AC-1 e o
    crédito);
  - rodar duas vezes no mesmo commit não muda nada.
  - Montagem pura dos dados e do relatório em `src/typing/notebook/import.ts`
    (contrato abaixo); o script só lê o git e grava os arquivos.
  - Testes: `src/typing/notebook/import.test.ts` (`describe("notebook import")`: dados com `source`, relatório exato para uma fixture, "Nenhum aviso.", mesma entrada → mesma saída) e `src/typing/notebook/data.test.ts` ("data carries the source commit and repository link", "every core template of the data has code", e os fatos do commit `97f9028` listados no arquivo).
- **AC-3**: **Saem os trechos do `comp`:**
  - os `.cpp` de `src/typing/library/` são apagados, e o `profile.json`
    fica;
  - o `library:mine` passa a gravar só o `profile.json` e o relatório, sem
    os checkboxes de trechos, para não recriar os arquivos;
  - o spec registra um ADR que emenda o ADR-T34-1 (ADR-T69-1);
  - os testes da T34 que exigem a gravação de trechos mudam em commit
    próprio, com a justificativa no *Log*.
  - Testes: `src/typing/mine/output.test.ts` ("mine output writes only profile.json", "report includes commit, inventory counts and flagged files without snippet checkboxes", "caps mined snippets at maxSnippets (default 30) and writes only profile.json", "library folder holds only profile.json") e `src/typing/mine/mine-helpers.test.ts` (o bloco de repositório vazio e de colisão de nomes no último `it`).

### Contrato do extrator (AC-1)

Arquivo `src/typing/notebook/types.ts` (só tipos):

```ts
export type NotebookEdition = "core" | "extended";
export interface NotebookFile { readonly path: string; readonly content: string }
export interface NotebookTemplate {
  readonly id: string;        // caminho sem o prefixo "content/": "dsa/fenwick-tree.cpp"
  readonly category: string;  // pasta do main.tex: "dsa"
  readonly title: string;
  readonly summary: string;
  readonly edition: NotebookEdition;
  readonly code: string;
}
export type NotebookWarningKind = "missing-file" | "duplicate" | "malformed";
export interface NotebookWarning {
  readonly kind: NotebookWarningKind;
  readonly source: string;    // arquivo .tex onde o problema está
  readonly detail: string;    // caminho do arquivo, ou o nome da macro
}
export interface NotebookExtract {
  readonly templates: readonly NotebookTemplate[];
  readonly warnings: readonly NotebookWarning[];
}
export interface NotebookSource { readonly repository: string; readonly commit: string }
export interface NotebookData {
  readonly source: NotebookSource;
  readonly templates: readonly NotebookTemplate[];
}
```

`src/typing/notebook/extract.ts` exporta
`extractNotebook(files: readonly NotebookFile[]): NotebookExtract`.
Os caminhos de `files` são relativos à raiz do notebook
(`content/dsa/main.tex`).

1. **Livro.** Lê `content/book.tex`. Sem ele: zero templates e o aviso
   `{ kind: "missing-file", source: "content/book.tex", detail: "content/book.tex" }`.
   Cada `\input{content/<cat>/main}` (com ou sem `.tex`) define a
   categoria `<cat>`, na ordem do livro; outros `\input` são ignorados. O
   `main.tex` que falta gera `missing-file` com `source: "content/book.tex"`
   e `detail: "content/<cat>/main.tex"`.
2. **Comentários.** Antes de ler um `.tex`, remove `%` até o fim da linha,
   exceto `\%` (regex `/(?<!\\)%[^\n]*/g`, a mesma do `prepare.py`).
3. **Edição.** `\ifextended` abre um ramo `extended`; `\else` troca o ramo
   aberto para `core`; `\fi` fecha. As palavras de controle só casam
   inteiras (`/\\(ifextended|else|fi)(?![A-Za-z])/`). Um template é
   `extended` se algum ramo aberto (no `main.tex` ou em volta do `\input`
   no `book.tex`) é `extended`; senão é `core`. `\else` ou `\fi` sem
   `\ifextended` aberto são ignorados.
4. **Macros**, lidas em sequência (os argumentos de uma macro são
   consumidos; um `\addtemplate` dentro deles não conta de novo).
   Argumentos são grupos `{…}` com chaves balanceadas, ignorando `\{` e
   `\}`; entre argumentos pode haver espaço e quebra de linha.
   - `\templateentry{título}{core}{extended}{caminho}`: arquivo
     `content/<caminho>`.
   - `\mintedentry{título}{core}{extended}{linguagem}{caminho}`: o caminho
     já vem da raiz (`content/contest/.vimrc`).
   - `\notebookentry{título}{resumo}{corpo}`: é template só se o corpo tem
     `\addtemplate{caminho}`; o resumo é o 2º argumento. Sem
     `\addtemplate` no corpo, não gera nada.
   - `\addtemplate{caminho}` solto: o título é o argumento do último
     `\subsection{…}` ou `\subsubsection{…}` visto antes no mesmo
     `main.tex`; sem nenhum, o nome do arquivo (`fft.cpp`). Resumo `""`.
   - Uma macro dessas sem os argumentos (fim do texto antes de fechar a
     chave, ou outro caractere onde devia abrir `{`) gera
     `{ kind: "malformed", source: <main.tex>, detail: "\\templateentry" }`
     (o nome da macro com a barra) e a leitura segue depois do nome.
5. **Campos.**
   - `id`: o caminho do arquivo sem o prefixo `content/`.
   - `category`: a pasta do `main.tex` onde a entrada está.
   - `title`: o 1º argumento, com `trim` e espaços/quebras colapsados em
     um espaço. LaTeX fica como está (`Árvore de Gomory--Hu`).
   - `summary`: o resumo extended (3º argumento) se não for vazio depois
     de colapsar; senão o resumo core (2º). Mesma normalização do título.
   - `edition`: regra 3.
   - `code`: com `// begin template //` no arquivo, o texto depois do
     **último** `// begin template //` e antes do primeiro
     `// end template //` que vem depois dele, com `trim()` (como
     `prepare.py`); sem marcador, o arquivo inteiro com `trimEnd()`. Tabs
     e linhas longas ficam (a normalização é da T48).
6. **Avisos.** Arquivo citado que não está em `files` → `missing-file`
   (`detail`: `content/…`, `source`: o `main.tex`), e a entrada some. Um
   `id` que já apareceu → `duplicate` (mesmos campos), e vale a primeira
   ocorrência.
7. **Ordem.** Templates na ordem das categorias do livro e, dentro de cada
   uma, na ordem do `main.tex`; avisos na ordem em que são achados. A
   ordem de `files` não importa.

### Contrato da importação (AC-2)

`src/typing/notebook/import.ts` exporta:

- `NOTEBOOK_REPOSITORY = "https://github.com/GEMPRO-CODE/gempro-notebook"`;
- `buildNotebookData(extract: NotebookExtract, commit: string): NotebookData`
  → `{ source: { repository: NOTEBOOK_REPOSITORY, commit }, templates: extract.templates }`
  (chaves nessa ordem);
- `buildNotebookReport(extract: NotebookExtract, commit: string): string`,
  linhas unidas por `"\n"` e terminando em `"\n"`:

```
---
tags: [architecture]
source_commit: <commit>
---

# Templates do notebook

> [!NOTE]
> Gerado por `npm run notebook:import -- <pasta>` (T69). Não edite à mão.

Templates do GEMPRO Notebook: <https://github.com/GEMPRO-CODE/gempro-notebook>, commit `<commit>`. Publicados no site com a concordância do time.

## Por edição

| Edição | Templates |
| --- | ---: |
| core | <n core> |
| extended | <n extended> |
| total | <n> |

## Por categoria

| Categoria | core | extended | total |
| --- | ---: | ---: | ---: |
| <categoria> | <core> | <extended> | <total> |

## Avisos

- `<kind>` `<detail>` em `<source>`
```

  Uma linha por categoria que tem template, na ordem dos templates. Sem
  avisos, a seção tem a linha `Nenhum aviso.`.

`src/typing/notebook/index.ts` exporta
`NOTEBOOK_DATA: NotebookData` (o `data/notebook.json` importado e
convertido com `as NotebookData`) e reexporta os tipos.

`scripts/notebook-import.mjs` (script `"notebook:import": "node scripts/notebook-import.mjs"`
no `package.json`), no molde de `scripts/library-mine.mjs`:

- sem argumento, ou pasta sem `.git`: mensagem de uso e `exitCode = 1`;
- `git -C <pasta> status --porcelain -- content` não vazio: recusa
  ("working tree is dirty") com `exitCode = 1`;
- `commit = git rev-parse HEAD`; lê `git ls-files -- content` (só
  arquivos regulares, sem byte nulo) como `{ path, content }`;
- carrega `extract.ts` e `import.ts` por `runnerImport` do Vite;
- grava `src/typing/notebook/data/notebook.json` com
  `prettier.format(JSON.stringify(data), { ...(await resolveConfig(OUT)), parser: "json" })`
  e `docs/architecture/Templates do notebook.md` com o relatório;
- imprime `gempro-notebook <sha7>: <n> templates (<c> core, <e> extended), <w> warnings`;
- nunca executa nada do notebook (só `git` de leitura).

### Contrato do `library:mine` (AC-3)

- `mineLibrary` devolve `files` só com `profile.json`. `template` e
  `snippets` continuam calculados em `MineOutput` (o limite
  `maxSnippets` vale para `snippets`).
- `buildReport` perde as seções `## Template` e `## Trechos` (e os campos
  `template` e `snippets` de `ReportInput`). O aviso `> [!IMPORTANT]` vira:

```
> [!NOTE]
> Só o `profile.json` é gravado em `src/typing/library/`. Os trechos de digitação vêm do gempro-notebook (ADR-T69-1).
```

- `scripts/library-mine.mjs` deixa de apagar `.cpp`/`.py` da pasta e o
  log termina em `-> profile.json`. Código que fica morto
  (`assignFilenames`, `DEFAULT_MAX_SNIPPETS` se não for mais usado) sai,
  para manter 100% de cobertura em `src/typing/**`.
- `docs/architecture/Biblioteca de trechos.md` é editado à mão (o
  `library:mine` precisa do `~/comp`, que o batch não roda): sai o
  `> [!IMPORTANT]`, as seções *Template* e *Trechos*; entra o `> [!NOTE]`
  acima. O resto fica.
- Os 31 `.cpp` de `src/typing/library/` são apagados com
  `git rm src/typing/library/*.cpp` (ou, se o comando for recusado,
  `find src/typing/library -name "*.cpp" -delete` e
  `git add src/typing/library`).

### Ordem dos passos na fase 2

1. **models** (`feat`): `types.ts`; `extract.ts` e `import.ts` com corpos
   `throw new Error("todo")`; `index.ts`; um
   `data/notebook.json` provisório
   `{ "source": { "repository": "", "commit": "" }, "templates": [] }`
   para o typecheck; o script `notebook:import` e
   `scripts/notebook-import.mjs`.
2. **behaviour** (`feat`): extrator, importação e o `library:mine` sem
   trechos, com os `.cpp` apagados e o relatório da T34 editado. Ficam
   vermelhos só os testes de `data.test.ts`.
3. **data** (`feat`): `npm run notebook:import -- /home/bender/gempro-notebook`
   (commit `97f9028`), em commit próprio com os dados e o relatório.
4. **quality**, **docs** como sempre (o ADR-T69-1 vai para `accepted`).

## Out of scope

- Mudar o notebook. O popis só lê.
- Telas de treino (T48).
- Gerar o `profile.json` a partir do notebook.
- Remover os trechos do `comp` do histórico do git.

## Files owned

- `src/typing/notebook/extract.ts`, `src/typing/notebook/data/` (gerado e commitado) e os testes
- `src/typing/notebook/types.ts`, `src/typing/notebook/import.ts`, `src/typing/notebook/index.ts` (novos: tipos, montagem pura dos dados e do relatório, e o ponto de entrada da T48)
- `scripts/notebook-import.mjs`, `package.json`
- `src/typing/mine/`, `scripts/library-mine.mjs`, `src/typing/library/`
- `docs/architecture/Templates do notebook.md` (gerado), `docs/architecture/Biblioteca de trechos.md`
- `docs/decisions/ADR-T69-1 Templates de digitação importados do gempro-notebook.md`

## Subtasks (one commit each)

- [x] spec
- [x] tests (dois commits: os testes da T34 mudados, com o motivo; os testes novos)
- [x] models
- [x] behaviour (os `.cpp` foram apagados no commit `02cd5be`; ver *Log*)
- [x] data: import real do `~/gempro-notebook`, em commit próprio
- [x] quality: `npm run check` e coverage
- [x] docs: *Log* e status `review`

## Notas para o batch

- **Permissões:** leitura de `~/gempro-notebook`, inclusive pelo `git`.
- **Bloquear se:** a pasta não existir ou não for um repositório git.

## Log

- 2026-11-28: a T32 virou `dropped`. A T48 é a única consumidora dos
  dados.
- 2026-12-01 — spec (batch, fase 1). O notebook em `/home/bender/gempro-notebook`
  está no commit `97f9028f4127176272cfd14bd679506592c73b88`. Levantamento:
  além do `\templateentry`, o notebook usa `\mintedentry` (`contest/` e
  `dsa/gnu-extensions.cpp`), `\notebookentry` com `\addtemplate` (Dinic e
  fluxo de custo mínimo) e `\addtemplate` solto (FFT e NTT), e o
  `book.tex` põe a categoria `problems` inteira em `\ifextended`. Só
  `contest/template.cpp` e `dsa/gnu-extensions.cpp` não têm marcadores.
- 2026-12-01 — UNATTENDED CHOICE: o extrator lê também `book.tex`,
  `\mintedentry`, `\notebookentry` e o `\addtemplate` solto (ADR-T69-1),
  porque sem eles saem da biblioteca templates da edição core
  (`template.cpp`, Dinic, FFT) e `problems` viraria core.
- 2026-12-01 — UNATTENDED CHOICE: `summary` é o resumo extended (o mais
  completo) e cai no core quando vazio; título e resumo ficam em LaTeX,
  com espaços colapsados. Renderizar é da T48.
- 2026-12-01 — UNATTENDED CHOICE: `id` é o caminho sem `content/`
  (`dsa/fenwick-tree.cpp`), único por construção; um caminho repetido vira
  aviso `duplicate` e vale a primeira ocorrência.
- 2026-12-01 — UNATTENDED CHOICE: novos arquivos `types.ts`, `import.ts` e
  `index.ts` em `src/typing/notebook/` (acrescentados em *Files owned*),
  para a montagem dos dados e do relatório ficar pura e testada (100% de
  cobertura em `src/typing/**`) e a T48 ter um ponto de entrada tipado.
  Dados num arquivo só, `data/notebook.json`.
- 2026-12-01 — UNATTENDED CHOICE: o `library:mine` continua calculando
  `template` e `snippets` em `MineOutput` (só não grava nem lista no
  relatório), para mudar o mínimo da T34.
- 2026-12-01 — tests (T34 mudados, commit próprio). Motivo: a decisão do
  dono (2026-11-28, ADR-T69-1) tira os trechos do `comp`, então os testes
  que exigiam gravar `.cpp`/`.py` passam a exigir o contrário. Em
  `output.test.ts`: "every written snippet passes the T32 snippet rules"
  virou "mine output writes only profile.json" (as regras da T32 seguem
  testadas direto em `validateSnippetRules`); "report includes commit,
  inventory counts, snippet checkboxes and flagged files" virou "… and
  flagged files without snippet checkboxes" (saem as linhas `- [x] manter`
  e as datas dos trechos, entra o aviso novo); o teste do limite de 30
  passa a medir `snippets` (e um limite de 5) com `files` só com o
  `profile.json`; entra "library folder holds only profile.json". Em
  `mine-helpers.test.ts`, o repositório vazio e a colisão de nomes passam
  a conferir `snippets` e a ausência das seções. Os 5 testes falham pelo
  comportamento antigo.
- 2026-12-01 — tests (novos). `extract.test.ts` (13), `extract.prop.test.ts`
  (3), `import.test.ts` (6) e `data.test.ts` (9) falham porque
  `extract.ts`, `import.ts`, `types.ts` e `index.ts` não existem; o lint
  só acusa `no-unsafe-*` desses tipos ausentes. Para garantir que os
  testes são coerentes entre si, rodei-os contra uma implementação
  descartável em `test-results/t69check/` (ignorada pelo git, fora do
  `src/`; não é referência para a fase 2): 31 de 31 passam, e o
  `data.test.ts` passou lendo o `content/` real no commit `97f9028`.
  Resultado esperado da importação real (conferência manual da fase 2):
  134 templates, 80 core e 54 extended; por categoria (core/extended)
  contest 4/0, math 13/9, dsa 17/17, graph 15/8, tree 5/5, strings 10/2,
  geometry 16/3, problems 0/10; nenhum aviso. Os números exatos estão
  fixados no `data.test.ts`.
- 2026-12-01 — impl (batch, fase 2). Commits de models, behaviour, data e
  refactor feitos. A importação real em `97f9028` deu 134 templates (80
  core, 54 extended) e 0 avisos; uma segunda execução gerou os dois
  arquivos com o mesmo `sha256sum`. O refactor separa as palavras de
  controle do `book.tex` das dos `main.tex` e tira ramos inalcançáveis
  (cobertura de 100% em `src/typing/**`), sem mudar testes nem dados. O
  relatório da T34 foi editado à mão (o `library:mine` não foi rodado). Os
  limiares de cobertura não mudaram. O `test:e2e` não foi rodado: a task
  não mexe em `src/ui/`.
- 2026-12-01 — BLOCKED (batch): falta só apagar os 31 `.cpp` de
  `src/typing/library/` (AC-3). Os dois comandos do spec foram recusados
  pelo modo de permissões: `find src/typing/library -name "*.cpp" -delete`
  e `git rm -q src/typing/library/*.cpp` (`git rm` não está em
  `.batch/settings.json`). Não apaguei por outro caminho (Python ou teste),
  para não contornar a recusa. Estado dos gates: typecheck, lint, format,
  build e `test:fuzz` (306/306) passam; no `vitest run --coverage
  --coverage.reportOnFailure`, 4864 de 4865 testes passam, sem `ERROR:` de
  limiar. O único vermelho é "library folder holds only profile.json", e
  por isso o `npm run check` ainda falha. Correção recomendada: na branch,
  rodar `git rm src/typing/library/*.cpp` e commitar como
  `feat(T69): remove the mined snippet files` (ou liberar
  `Bash(git rm *)` e retomar a task). Depois: `npm run check`, `npm run
  coverage`, marcar os subtasks, ADR-T69-1 para `accepted` e status
  `review`.
- 2026-12-01 — o dono apagou os 31 `.cpp` no commit `02cd5be`, e o
  bloqueio acabou. Gates no último commit de código: `npm run check`
  verde (4865 testes, build ok) e `npm run coverage` sem `ERROR:` de
  limiar (`src/typing/**` em 100%). O `test:fuzz` já tinha passado antes
  (306/306), e o código não mudou desde então. ADR-T69-1 `accepted`.
  Conferência manual do dono: o relatório `Templates do notebook.md`, a
  divisão core/extended (80/54) e a edição à mão de `Biblioteca de
  trechos.md`.
