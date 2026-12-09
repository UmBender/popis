---
id: T120
title: Digitação - Ctrl+Backspace no código e no Treino do dia
status: todo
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
  teste terminado ou o texto vazio. *Teste:* `src/typing/engine.test.ts`
  ("deleteWord …", tabela com `foo(bar`, `a == b`, `    x`, auto-indent e
  quebra de linha) e `src/typing/engine.prop.test.ts` (o resultado é
  sempre prefixo do digitado e nunca é mais longo).
- **AC-2** — Em Código, Ctrl, Alt ou Meta+Backspace chama `deleteWord`, e
  Backspace sozinho continua apagando uma letra. *Teste:*
  `src/ui/TypingScreen.test.tsx`.
- **AC-3** — No bloco de digitação do Treino do dia, o mesmo. *Teste:*
  `src/ui/DailyTypingBlock.test.tsx`.
- **AC-4** — Texto e Pontos fracos continuam como estão: Ctrl+Backspace
  apaga a palavra e Backspace uma letra. *Testes:* os que já existem em
  `src/ui/TextTypingScreen.test.tsx` e `src/ui/WeakTypingScreen.test.tsx`
  seguem verdes, sem edição.
- **AC-5** — As telas educativas não passam a tratar o atalho: nas telas
  Aprender que existem hoje, Ctrl+Backspace não muda o estado da lição
  nem apaga nada além do que o Backspace já apagava. *Teste:* o caso
  `Ctrl+Backspace` entra em `src/ui/coherence.test.tsx`, que já percorre
  as telas, ou em teste novo ao lado dele (o spec escolhe).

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

- [ ] spec — `docs(T120): …`
- [ ] tests — `test(T120): …`
- [ ] models — `feat(T120): …`
- [ ] behaviour — `feat(T120): …`
- [ ] quality — `chore(T120): …`
- [ ] docs — `docs(T120): …`

## Log

- 2026-12-09: nota criada. O T10 deixou o atalho fora do escopo
  ("Ctrl+Backspace … fora"), e o T12 o implementou só para Texto; o T30
  herdou o de Texto.
