---
id: T120
title: Digitação - Ctrl+Backspace no código e no Treino do dia
status: review
wave: 0
branch: task/T120-ctrl-backspace-code
depends_on: []
adrs: []
tags: [task]
---

# T120 Digitação - Ctrl+Backspace no código e no Treino do dia

## Goal

Ctrl+Backspace apaga a palavra atual em todas as telas de digitação que
são treino, e não só em Texto e Pontos fracos. Hoje, em Código e no bloco
de digitação do Treino do dia, Backspace apaga uma letra e Ctrl+Backspace
faz o mesmo, porque a tela ignora o modificador.

## Onde o atalho já existe e onde falta

| Tela | Arquivo | Hoje |
|------|---------|------|
| Texto | `src/ui/TextTypingScreen.tsx` | Ctrl/Alt/Meta+Backspace apaga a palavra (`clearWord`, T12) |
| Pontos fracos | `src/ui/WeakTypingScreen.tsx` | idem |
| Código (inclui de memória, rajadas e trechos de CP) | `src/ui/TypingScreen.tsx` | só `backspace` (uma letra); o T10 deixou o atalho fora do escopo |
| Treino do dia (bloco de digitação) | `src/ui/DailyTypingBlock.tsx` | só `backspace` |

Campos de resposta comuns (cálculo, regex, shell, GDB) usam `<input>` do
navegador, que já trata Ctrl+Backspace. O Vim é um emulador e segue as
regras do Vim, onde o atalho é outro.

## Decisões do dono (2026-12-09)

- **Regra:** o atalho **deve existir** em todo treino de digitação. Só os
  tópicos **educacionais** não dão suporte a ele: a trilha de aprendizado
  ([[T116 Digitação - trilha de aprendizado]] e as seguintes) e as telas
  Aprender (`*-learn`). Isso corrige a lacuna do T10, que deixou o
  atalho fora do escopo sem registrar o motivo.
- **Onde falta hoje:** Código e o bloco de digitação do Treino do dia; as
  demais telas de treino já o têm. Esta task cobre só essas duas.

## Spec

Decisões de comportamento tomadas para esta nota (o dono confirma ou
corrige no passo de spec):

- No texto de código, "palavra" é o que o cursor atravessa num
  Ctrl+Backspace de editor: os espaços à esquerda do cursor, depois uma
  sequência de letras, dígitos e `_`, **ou** uma sequência de símbolos.
  Nunca passa de uma quebra de linha.
- Com o cursor logo depois de um auto-indent, apaga o auto-indent inteiro,
  como o Backspace já faz.
- Com o cursor no começo de uma linha sem indentação, apaga só a quebra
  de linha.
- As mesmas teclas das telas de texto: Ctrl, Alt ou Meta junto com
  Backspace.

Critérios:

- **AC-1** — `deleteWord` em `src/typing/engine.ts` (puro) segue as regras
  acima, não mexe em `keystrokes` nem em `correct` e não faz nada com o
  teste terminado ou o texto vazio. *Testes:* `src/typing/engine.test.ts`
  (`describe("deleteWord")`: tabela `deleteWord removes the last word`
  com `foo(bar`, `a == b`, `    x`; `deleteWord removes a whole
  auto-indent`; `deleteWord at the start of an unindented line removes
  only the newline`; `deleteWord never crosses a newline`; `deleteWord
  keeps keystrokes and correct`; `deleteWord does nothing on a finished
  run or empty text`) e `src/typing/engine.prop.test.ts` (`deleteWord
  result is always a shorter prefix of typed`).
- **AC-2** — Em Código, Ctrl, Alt ou Meta+Backspace chama `deleteWord`, e
  Backspace sozinho continua apagando uma letra. *Testes:*
  `src/ui/TypingScreen.test.tsx` (`typing screen Ctrl, Alt or Meta+Backspace
  deletes the last word` e `typing screen plain Backspace still deletes
  one letter`).
- **AC-3** — No bloco de digitação do Treino do dia, o mesmo. *Teste:*
  `src/ui/DailyTypingBlock.test.tsx`.
- **AC-4** — Texto e Pontos fracos continuam como estão: Ctrl+Backspace
  apaga a palavra e Backspace uma letra. *Testes:* os que já existem em
  `src/ui/TextTypingScreen.test.tsx` e `src/ui/WeakTypingScreen.test.tsx`
  seguem verdes, sem edição.
- **AC-5** — As telas educativas não passam a tratar o atalho: nas telas
  Aprender que existem hoje, Ctrl+Backspace não muda o estado da lição
  nem apaga nada além do que o Backspace já apagava. *Teste:*
  `src/ui/coherence.test.tsx` (`describe("T120 AC-5")`, `learn screens
  ignore Ctrl+Backspace`), que já percorre a tela Aprender do Vim; as
  demais telas Aprender usam `<input>` ou o mesmo emulador e não são
  tocadas por esta task (escolha do spec: o guarda cobre a tela
  Aprender do Vim, onde o Ctrl+Backspace poderia ser capturado por um
  tratador de teclas).

`deleteWord` ajusta `autoIndents` como o `backspace` (descarta as marcas
que terminam depois do novo fim) e os espaços que ele apaga não passam do
fim do último auto-indent: com `\n    ` + `  ` digitados, o primeiro
Ctrl+Backspace apaga só os dois espaços extras e o seguinte apaga o
auto-indent inteiro.

## Out of scope

- Dar suporte ao atalho na trilha de aprendizado (T116 a T119) ou em qualquer tela
  Aprender: é proibido pela decisão do dono, e o AC-5 o vigia.
- Texto e Pontos fracos (já têm o atalho).
- O emulador de Vim e os campos `<input>`.
- Fechamento automático de parênteses.
- Mostrar o atalho numa legenda de teclas: hoje nenhuma tela lista o
  Ctrl+Backspace; se o dono quiser, é uma task à parte.

## Files owned

- `src/typing/engine.ts`, `src/typing/engine.test.ts`,
  `src/typing/engine.prop.test.ts`.
- `src/ui/TypingScreen.tsx`, `src/ui/TypingScreen.test.tsx`.
- `src/ui/DailyTypingBlock.tsx`, `src/ui/DailyTypingBlock.test.tsx`.

## Subtasks (one commit each)

- [x] spec — `docs(T120): …`
- [x] tests — `test(T120): …`
- [x] models — `feat(T120): …`
- [x] behaviour — `feat(T120): …`
- [x] quality — `chore(T120): …`
- [x] docs — `docs(T120): …`

## Log

- 2026-12-09: nota criada. O T10 deixou o atalho fora do escopo
  ("Ctrl+Backspace … fora"), e o T12 o implementou só para Texto; o T30
  herdou o de Texto.
- 2026-12-09: passos 3 a 5 commitados (`test`, `feat` modelo, `feat`
  comportamento). Passo 6 (qualidade) não produziu mudança: `npm run check`
  ficou verde direto no passo 5 e não sobrou `todo`; sem commit próprio.
- 2026-12-09: `deleteWord` apaga espaços à direita, depois uma sequência
  de palavra (`\w`) ou de símbolos. UNATTENDED CHOICE: a tabela do teste
  exige `"a == "` → `"a"` e `"a =="` → `"a "`; então um símbolo cercado
  de espaços leva junto os espaços à esquerda (só quando havia espaços à
  direita). O piso é o fim do último auto-indent da linha, ou o começo
  da linha.
- 2026-12-09: AC-2 e AC-3 ligados em `TypingScreen.tsx` e
  `DailyTypingBlock.tsx` (Ctrl, Alt ou Meta+Backspace). AC-4 e AC-5 sem
  edição de código; testes existentes e o guarda de `coherence.test.tsx`
  verdes.
