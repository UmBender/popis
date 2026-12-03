---
id: T65
title: Refatoração dos arquivos grandes - lógica
status: review
depends_on: [T60]
branch: task/T65-large-logic-refactor
adrs: [ADR-T65-1]
tags: [task, refactor]
---

# T65 Refatoração dos arquivos grandes - lógica

## Goal

A parte da [[T60 Refatoração dos arquivos grandes]] que ficou fora do
recorte dela: dividir por responsabilidade o código com lógica fora de
`src/ui/` (ex.: `shell/parse.ts`, `gdb/commands.ts`, `gdb/cmd-drill.ts`,
`gdb/out-drill.ts`, `shell/check.ts`, `vim/edit.ts`, `regex/drill.ts`), sem
mudar o comportamento.

## Decisões do dono (2026-11-28)

- As da T60: medir primeiro; os dados de teste (`vim/cases/`, transcrições
  do GDB e do Shell) não são divididos, e o `AGENTS.md` ganha a orientação
  de não lê-los inteiros.

## Spec

Desenho (ADR-T65-1): cada `src/<m>/<f>.ts` dos sete vira o **índice**, que
só reexporta (`export { … } from "./<f>/…"` e `export type { … } from
"./<f>/…"`, nada de `import`, `function`, `class`, `const` ou `type X =`,
e todo especificador começa com `./<f>/`). O código vai para
`src/<m>/<f>/<módulo>.ts`, um por responsabilidade, cada um com **menos de
600 linhas**; o índice tem **menos de 80 linhas**. Os corpos das funções
são movidos como estão; só mudam `export`, imports e o `Scanner` (abaixo).
Os nomes que os módulos exportam entre si não entram no índice.

### Mapa dos módulos

As linhas são as do arquivo em `main` (commit `483765a`). "Exporta" diz o
que o módulo novo exporta para os vizinhos; "Índice" diz o que o índice
reexporta dele.

**`src/shell/parse.ts`** → `src/shell/parse/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `ast.ts` | todos os tipos de AST, 1–172 | os 32 tipos |
| `lexicon.ts` | `UNSUPPORTED_KEYWORDS` … `TEST_TOKENS`, `ParseFailure`, `WordToken`, `pushText`, `isSpace`, `isWordStop`, `isSpecialName` (174–300), todos exportados | — |
| `arith.ts` | tokenizador, `ArithParser`, `parseArith`, `arithPrec`, `formatArith` (301–506); exporta `parseArith`, `formatArith` | `formatArith` |
| `scanner.ts` | `export abstract class Scanner`: campos `src` e `pos`, `constructor`, `atWordStart`, `skipSpaces`, `skipBlank`, `peekChar`, `startsWith`, `peekUnquotedWord`, `expectKeyword`, `rejectReservedFuncName`, `readArithInner`, `tryReadRedir`, `readCmdSub`, `readWord`, `readDoubleQuoted`, `readDollar`; e `abstract parseList(stopWords: ReadonlySet<string>, stopParen: boolean): ShellNode;` e `abstract readBacktick(): ShellNode;` | — |
| `parser.ts` | `class Parser extends Scanner` com os outros métodos (`parseList` … `parseSimpleCommand`, `readTestOperand`, `readTestWordToken`, `readBacktick`), e `parseShell` (1310–1330) | `parseShell` |
| `format.ts` | `quoteLiteral` … `wordDisplay` (1332–fim) | `formatShell`, `wordText`, `wordDisplay` |

O `Parser` não ganha `constructor` próprio (herda o do `Scanner`).

**`src/gdb/commands.ts`** → `src/gdb/commands/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `types.ts` | `Location`, `GdbAction`, `CommandEntry`, `ResolveResult`, `ParseResult` (1–62) | os 5 tipos |
| `table.ts` | `COMMAND_TABLE`, `ALIAS_TO_CANONICAL` (63–307), ambos exportados | `COMMAND_TABLE` |
| `resolve.ts` | `GDB_TOP_LEVEL_WORDS`, `GDB_INFO_WORDS`, `GDB_SET_V_WORDS`, `GDB_CATCH_WORDS`, `formatAmbiguous`, `resolveCommandName`, `resolveSubcommand` (308–705) | `resolveCommandName` |
| `condition.ts` | `stripOuterParens` … `normalizeCondition` (706–895) | `normalizeCondition` |
| `parse.ts` | `parsePositiveInt` … `parseCommand` (896–fim) | `parseCommand` |

**`src/gdb/cmd-drill.ts`** → `src/gdb/cmd-drill/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `shared.ts` | `GDB_CMD_KINDS`, `GdbCmdKind`, `GDB_CMD_KIND_LABELS`, `BreakpointMark`, `DisplayMark`, `StackFrame`, `StopState`, `GdbCommandItem`, `ItemSpec` (6–102) | os 2 valores e os 6 tipos públicos |
| `breakpoints.ts` | `genIniciar` … `genIgnore` (137–520) | — |
| `navigate.ts` | `genAndar`, `genOlhar`, `genPilha` (521–929) | — |
| `state.ts` | `genVigia`, `genMudar`, `genCrash` (930–1180) | — |
| `generate.ts` | `mustParse`, `buildItem` (104–135) e `generateCommandItem` (1181–fim) | `generateCommandItem` |

**`src/gdb/out-drill.ts`** → `src/gdb/out-drill/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `shared.ts` | `GDB_OUT_KINDS`, `GdbOutKind`, `GdbOutLevel`, `GDB_OUT_LEVELS`, `GDB_OUT_KIND_LABELS`, `OutputLocal`, `GdbOutputItem`, `Draft`, `cppCharLit`, `hexLit` (23–108) | os 3 valores e os 4 tipos públicos |
| `values.ts` | `genFormato`, `genChar`, `genExpressao` (109–453) | — |
| `aggregates.ts` | `genArray`, `genString`, `genStruct` (454–720) | — |
| `pointers.ts` | `genPonteiro`, `genSizeof`, `genMemoria` (721–1094) | — |
| `generate.ts` | `buildItem`, `generateOutputItem` (1095–fim) | `generateOutputItem` |

**`src/shell/check.ts`** → `src/shell/check/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `shared.ts` | `ShellCommandRef`, `SHELL_COMMAND_TABLE`, `CheckOptions`, `ShellExpected`, `CheckResult`, `FlagSpec`, `FLAG_SPECS` (18–156) | `SHELL_COMMAND_TABLE` e os 4 tipos públicos |
| `normalize-words.ts` | `litWord` … `redirKey` (157–316) | — |
| `normalize.ts` | `normalizeGppArgs`, `normalizeFlagCommand`, `normalizeCommandWords`, `normalizeShell` (317–607) | `normalizeShell` |
| `diagnose.ts` | `childNodes` … `diagnoseMismatch`, com `nodesEqual` (608–904) | `nodesEqual` |
| `verdict.ts` | `checkShellCommand`, `equivalentForms` (905–fim) | `checkShellCommand`, `equivalentForms` |

**`src/vim/edit.ts`** → `src/vim/edit/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `register-view.ts` | `export { registerText } from "../registers";` e `registerView` (42–55) | `registerText`, `registerView` |
| `operators.ts` | `Range` … `motionTarget` (57–367) | — |
| `insert.ts` | `insertText` … `pressInsert` (369–491) | — |
| `commands.ts` | `toggleCase`, `put`, `replaceChars`, `toggleChars`, `afterUndo`, `undo`, `redo`, `joinCommand` (494–604 e 621–635) | — |
| `dispatch.ts` | `repeatChange` (605–620), `runCommand` (636–712) e todo o ponto de entrada (713–fim, até `pressEditKey`) | `pressEditKey` |

`runCommand`, `repeatChange`, `runMacro` e `dispatch` se chamam em ciclo,
por isso ficam juntos em `dispatch.ts`.

**`src/regex/drill.ts`** → `src/regex/drill/`

| Módulo | Conteúdo (linhas) | Índice |
|--------|-------------------|--------|
| `shared.ts` | `pad2` (13) | — |
| `casar.ts` | `CasarBuilder`, `makeCasar`, `CASAR_BUILDERS`, `CASAR_FAMILIES` (15–399) | `CASAR_FAMILIES` |
| `extrair.ts` | `ExtrairBuilder`, `makeExtrair`, `EXTRAIR_BUILDERS` (401–527) | — |
| `trocar.ts` | `TrocarBuilder`, `makeTrocar`, `TROCAR_BUILDERS` (528–678) | — |
| `ler.ts` | `LerBuilder`, `makeLer`, `LER_BUILDERS` (679–836) | — |
| `generate.ts` | `generateRegexItem` (837–fim) | `generateRegexItem` |

### Critérios

Testes em `src/logic-split.test.ts` (uma tabela com os sete índices; os
valores fixados ficam em `src/__snapshots__/logic-split.test.ts.snap`). Os
nomes têm o caminho do índice no lugar de `<f>`, ex.:
`src/shell/parse.ts directory holds the planned modules`.

- **AC-1**: a medição (linhas e commits, com os comandos) fica no *Log*
  antes de qualquer divisão e define a ordem. Prova: a entrada *Medição*
  do *Log*, commitada no passo de spec (registro, sem teste automático).
- **AC-2**: cada um dos sete arquivos é dividido conforme o *Mapa*. Testes:
  - `<f> directory holds the planned modules` (lista exata e ordenada);
  - `<f> modules each stay below 600 lines`;
  - `<f> index stays below 80 lines`;
  - `<f> index only re-exports from its own directory`.
- **AC-3**: a API pública não muda. Testes:
  - `<f> keeps the public value exports` (lista literal no teste);
  - `<f> keeps the public type exports` (cada nome de tipo aparece como
    palavra no texto do índice; o `tsc` dos consumidores cobre o resto);
  - `<f> exported data matches the pinned hash` (SHA-256 dos valores que
    não são função, como na T60).
- **AC-4**: o comportamento não muda. Testes:
  - `gdb command items match the pinned hash` (`generateCommandItem`,
    seeds 1–25, índices 0–13, todos os tipos);
  - `gdb output items match the pinned hash` (`generateOutputItem`, seeds
    1–25, índices 0–8, níveis 1–3);
  - `regex items match the pinned hash` (`generateRegexItem`, seeds 1–25,
    índices 0–11, dialetos `python` e `ere`);
  - e todos os testes existentes, sem nenhuma alteração.
- **AC-5**: o `AGENTS.md` ganha, no fim de *Onde as coisas ficam* (antes de
  *Skills de agente*), a seção `### Arquivos de dados grandes`, que diz
  para não ler inteiros `src/vim/cases/`, `src/gdb/cases/transcripts.ts` e
  `src/shell/cases/transcripts.ts`, e como consultá-los (`grep -n` pelo id
  ou comando, depois `Read` com `offset`/`limit`). Teste:
  `AGENTS.md tells agents how to read the large test-data files` (a seção
  existe e cita os três caminhos, `grep` e `offset`).

Os testes de AC-3 e AC-4 fixam o estado atual: já passam antes da divisão
e precisam continuar passando. Os de AC-2 e AC-5 começam vermelhos.

### Para o passo de implementação

- Ordem: Regex, GDB (cmd-drill, out-drill, commands), Vim, Shell (check,
  parse); um arquivo por vez, rodando `npx vitest run` a cada um.
- Mova os blocos de texto com `Read`/`Write`/`Edit`, sem script. Mantenha
  os comentários `/** … */` junto da declaração.
- Funções movidas que eram privadas ganham `export` só quando um vizinho
  as usa.
- `readBacktick` vai como está para o `Parser` (chama `parseShell`, que
  fica no mesmo arquivo); no `Scanner` fica só a declaração abstrata.
- Nenhum consumidor muda de import; nenhum teste existente muda.
- Os limiares de cobertura não mudam (o código só muda de lugar).

## Out of scope

- `src/ui/`, CSS e os `curriculum.ts`.
- Os outros arquivos de lógica grandes, como `src/gdb/interp/parser.ts`
  (998 linhas) e `src/shell/drill.ts` (710), que não estavam na lista do
  dono.
- Dividir ou regenerar os dados de teste.

## Files owned

- `src/shell/parse.ts`, `src/gdb/commands.ts`, `src/gdb/cmd-drill.ts`,
  `src/gdb/out-drill.ts`, `src/shell/check.ts`, `src/vim/edit.ts`,
  `src/regex/drill.ts` e os diretórios novos `src/shell/parse/`,
  `src/gdb/commands/`, `src/gdb/cmd-drill/`, `src/gdb/out-drill/`,
  `src/shell/check/`, `src/vim/edit/`, `src/regex/drill/`.
- `src/logic-split.test.ts` e `src/__snapshots__/logic-split.test.ts.snap`.
- `AGENTS.md` (só a seção *Arquivos de dados grandes*).
- `docs/decisions/ADR-T65-1 Arquivos de lógica divididos atrás de um índice que só reexporta.md`.

## Subtasks (one commit each)

- [x] spec — `docs(T65): specify logic file split`
- [x] tests — `test(T65): pin public API and generator output`
- [x] models — pulado: nenhum tipo novo (só movimentação de código)
- [x] behaviour — `refactor(T65): split large logic files by responsibility`
  e `docs(T65): add large data files guidance to AGENTS.md` (pode ser um
  commit só)
- [x] quality — `chore(T65): pass check` (pulado se nada mudar)
- [x] docs — `docs(T65): record logic split log`

## Log

- 2026-11-28: separada da T60.
- 2026-12-02 — Medição (antes de dividir), com `wc -l <arquivos>` e
  `git log --format= --name-only main -- <arquivos> | sort | uniq -c`
  (commits que tocam cada arquivo):

  | Arquivo | Linhas | Commits |
  |---------|--------|---------|
  | `src/shell/parse.ts` | 1498 | 7 |
  | `src/vim/edit.ts` | 897 | 7 |
  | `src/shell/check.ts` | 1015 | 6 |
  | `src/gdb/commands.ts` | 1239 | 3 |
  | `src/gdb/cmd-drill.ts` | 1239 | 3 |
  | `src/gdb/out-drill.ts` | 1182 | 3 |
  | `src/regex/drill.ts` | 865 | 3 |

  Dados de teste (não divididos): `src/gdb/cases/transcripts.ts` 1395,
  `src/shell/cases/transcripts.ts` 1321. Fora da lista e não divididos:
  `src/gdb/interp/parser.ts` 998, `src/shell/drill.ts` 710.
- 2026-12-02 — UNATTENDED CHOICE: os sete arquivos da lista do dono são
  todos divididos (todos passam de 800 linhas ou quase). A ordem vai do
  menos alterado ao mais alterado, como na T60, para acertar o desenho nos
  geradores (blocos independentes) antes do parser do Shell (o mais
  alterado e o único que pede herança).
- 2026-12-02 — UNATTENDED CHOICE: a classe `Parser` do Shell é dividida
  em `Scanner` (abstrata) e `Parser` (ADR-T65-1), para nenhum módulo
  passar de 600 linhas.
- 2026-12-02 — UNATTENDED CHOICE: o `AGENTS.md` cita só os três dados de
  teste decididos pelo dono; os JSON grandes (`kactl/data.json`,
  `notebook.json`) ficam de fora até o dono pedir.
- 2026-12-02 — Run dividida: a spec e os testes (passos 1–3) foram feitos
  numa sessão; os passos 4–7 seguem este mapa sem decidir nada novo.
- 2026-12-02 — Testes (`src/logic-split.test.ts`): 53 testes, 24 verdes
  (fixam nomes, dados e saída dos geradores antes da divisão; o snapshot
  tem 10 hashes) e 29 vermelhos (28 de disposição, 1 do `AGENTS.md`). O
  serializador da T60 ganhou `bigint`, `Uint8Array` e ciclos (`cycle`),
  porque o `MemoryState` das saídas do GDB tem structs que apontam para si.
  Nenhum teste existente foi tocado.
- 2026-12-02 — Implementação: os sete arquivos viraram índices que só
  reexportam (2–35 linhas) com módulos por responsabilidade; o maior módulo
  novo tem 566 linhas (`src/shell/parse/parser.ts`). Passo de modelos
  pulado (nenhum tipo novo). `npm run check` e `npm run coverage` verdes
  (5488 testes); nenhum teste foi alterado. Sem desvios do spec. O
  `AGENTS.md` ganhou a seção *Arquivos de dados grandes*.
