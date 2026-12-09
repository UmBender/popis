---
id: T119
title: Digitação - acentos e teclas mortas
status: review
wave: 0
branch: task/T119-typing-accents
depends_on: [T117]
adrs: [ADR-T119-1]
tags: [task]
---

# T119 Digitação - acentos e teclas mortas

## Goal

Uma unidade de acentos em português na trilha de digitação, só para o
layout ABNT2: `ç`, `´`, `~`, `^` e crase. A tecla de acento não produz
caractere sozinha (tecla morta), então o motor de lição da
[[T116 Digitação - trilha de aprendizado]] precisa tratá-la.

## Decisões do dono (2026-12-09)

- **Acentos:** a trilha ganha a unidade de acentos, contra a recomendação
  de ficar fora da v1. O custo (teclas mortas no motor) está aceito.
- **Layout:** a unidade só existe no ABNT2. No US ela some, a trilha segue
  e o texto fica sem acento. Sem US-Internacional.
- Os treinos de texto continuam com a opção de acentos do T12.

## Protótipo

O estado "Acentos" de `docs/proposals/telas/b/trilha-digitacao.html`
mostra a unidade: o teclado destaca a tecla morta, e sob o cursor
aparece "´ depois a". Troque para o layout US na barra do protótipo e a
unidade some da lista.

## Spec

Decisão: [[ADR-T119-1 Teclas mortas em dois passos]]. Uma letra acentuada
são dois passos (acento, depois a letra composta); cada passo conta na
precisão e entra no keytrace.

### Modelos

`src/typing/learn/accents.ts` (novo):

- `ACCENTED_CHARS = "áéíóúàãõâêô"`.
- `type DeadChar = "´" | "`" | "~" | "^"`;
  `type DeadKey = { char: DeadChar; code: "BracketLeft" | "Quote"; shift: boolean }`;
  `type Composition = { dead: DeadKey; letter: string }`.
- `composition(layout, ch): Composition | null`: no ABNT2, `á é í ó ú` →
  `´` (`BracketLeft`, sem Shift); `à` → `` ` `` (`BracketLeft`, Shift);
  `ã õ` → `~` (`Quote`, sem Shift); `â ê ô` → `^` (`Quote`, Shift);
  `letter` é a vogal sem acento. `null` para qualquer outro caractere e
  para tudo no US.
- `deadCharFor(code, shift): DeadChar | null`: o acento que o `code` dá no
  ABNT2 (`BracketLeft` → `´`/`` ` ``, `Quote` → `~`/`^`); `null` para
  outro `code`.
- `compositionHint(ch): string | null`: `"´ depois a"` para `á` (acento,
  `" depois "`, letra); `null` sem composição no ABNT2.

`src/typing/learn/lesson-engine.ts`:

- `LessonState` ganha `deadPending: boolean` (`false` no `startLesson`).
- `pressDeadKey(state, code, shift, now)`: com a lição feita, devolve o
  estado igual. Senão conta uma tecla e marca `startedAt`. Certo quando o
  caractere no cursor tem `composition("abnt2", ch)`, `deadPending` é
  `false` e `deadCharFor(code, shift) === composition.dead.char`: vira
  `deadPending: true`, `lastError: null`, cursor parado. Senão é erro:
  `errors + 1`, `lastError = deadCharFor(code, shift) ?? "Dead"`,
  `deadPending: false`.
- `pressKey` com o cursor numa letra acentuada: sem acento pendente, toda
  tecla de um caractere é erro (`lastError` = a tecla, cursor parado).
  Com acento pendente, a letra composta certa avança o cursor e zera
  `deadPending`; outra tecla é erro e zera `deadPending`. Fora de letra
  acentuada, nada muda.
- `lessonAccuracy = (keystrokes - errors) / keystrokes` (1 sem teclas).
- `expectedStep(state): string`: o acento (`composition.dead.char`) quando
  o cursor está numa letra acentuada sem acento pendente; senão o
  caractere no cursor; `""` com a lição feita.
- `stepKey(state): string`: o caractere cuja tecla o aluno aperta agora:
  o acento, a `letter` com o acento pendente, ou o caractere do cursor;
  `""` com a lição feita.

`src/stats/keytrace.ts`: `traceLesson` usa `expected = expectedStep(before)`
e `ok = after.errors === before.errors` (os dois passos entram; antes `ok`
era o cursor andar).

`src/typing/learn/curriculum.ts`: `UnitId` ganha `"accents"`, título
`Acentos`, chaves `chars(ACCENTED_CHARS)`, só no ABNT2, entre `punctuation`
e `cp-1`. Lições: `á é í`, `ó ú à`, `ã õ â`, `ê ô`, Prática, Teste da
unidade (6). O US fica com as 11 unidades de antes.

### Tela (`src/ui/TypingLearnScreen.tsx`)

- `keydown` com `key === "Dead"` (sem Ctrl/Meta/Alt) chama
  `pressDeadKey(state, event.code, event.shiftKey, now)` com
  `preventDefault`; o resto segue como antes.
- `wrongKeys` guarda `expectedStep(state)` do estado anterior.
- Dedo, `+ Shift` e `VirtualKeyboard next` usam `keyStroke(layout,
  stepKey(state))` (`´` destaca a tecla `´`; com acento pendente, a vogal).
- `Esperado: …` usa `keyCaption(expectedStep(state))`.
- Sob o texto, `data-testid="typing-learn-compose"` mostra
  `compositionHint` do caractere no cursor quando existe (ex.:
  `´ depois a`); não aparece fora de letra acentuada.

### Critérios de aceite

- **AC-1** No ABNT2 o currículo tem a unidade `accents` (`Acentos`) entre
  Pontuação e CP I, com 6 lições e as 11 letras acentuadas; o US não tem.
  Testes: `curriculum.test.ts` › `curriculum for abnt2 has 12 units …`,
  `curriculum for us has 11 units …`, `every lesson on %s …`.
- **AC-2** O mapa de composição e de teclas mortas do ABNT2.
  Testes: `accents.test.ts` (tabela de `composition`, `deadCharFor`,
  `compositionHint`, US → `null`).
- **AC-3** Acento certo + letra composta avança; precisão 100% com dois
  passos por letra. Testes: `lesson-engine.test.ts` › `dead key then
  composed letter advances …`, `accuracy counts both steps …`.
- **AC-4** Erros: letra sem acento, acento errado, tecla morta fora de
  acento e letra errada após o acento (que perde o acento pendente).
  Testes: `lesson-engine.test.ts` › os casos `… is an error …`.
- **AC-5** `expectedStep`/`stepKey` e os dois passos no keytrace.
  Testes: `lesson-engine.test.ts` › `expectedStep …`, `stepKey …`;
  `keytrace.test.ts` › `traceLesson records the dead key and the letter …`.
- **AC-6** Na tela, a unidade Acentos aceita `Dead` + letra, mostra
  `´ depois a`, destaca a tecla morta e conta a precisão.
  Testes: `TypingLearnScreen.test.tsx` › `accents lesson …`.
- **AC-7** O texto das lições de acento só usa as chaves vistas.
  Teste: `lesson-text.prop.test.ts` (já cobre toda lição de todo layout).

Escolhas sem o dono (UNATTENDED CHOICE): ver *Log*.

## Out of scope

- US-Internacional e outros layouts.
- Acentos nos treinos que não são da trilha.
- Celular.

## Files owned

- `src/typing/learn/accents.ts`, `src/typing/learn/accents.test.ts` (novos)
- `src/typing/learn/lesson-engine.ts`, `lesson-engine.test.ts`
- `src/typing/learn/curriculum.ts`, `curriculum.test.ts`
- `src/stats/keytrace.ts`, `src/stats/keytrace.test.ts` (o `traceLesson`
  precisa dos dois passos; fora de `src/typing/`, ver *Log*)
- `src/ui/TypingLearnScreen.tsx`, `TypingLearnScreen.test.tsx`
- `docs/decisions/ADR-T119-1 Teclas mortas em dois passos.md`

## Subtasks (one commit each)

- [x] spec — `docs(T119): …`
- [x] tests — `test(T119): …`
- [x] models — `feat(T119): …`
- [x] behaviour — `feat(T119): …`
- [x] quality — `chore(T119): …`
- [x] docs — `docs(T119): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
- 2026-12-09: spec escrito (batch). `src/stats/keytrace.ts` entra em
  *Files owned*: o keytrace da T118 precisa registrar os dois passos.
- 2026-12-09 — UNATTENDED CHOICE: a unidade Acentos fica entre Pontuação e
  CP I; as lições novas agrupam `á é í`, `ó ú à`, `ã õ â`, `ê ô`.
- 2026-12-09 — UNATTENDED CHOICE: letra errada depois do acento perde o
  acento pendente (o sistema já consumiu a tecla morta); tecla morta
  desconhecida grava `Dead` como tecla errada.
- 2026-12-09 — UNATTENDED CHOICE: precisão passa a `(teclas - erros) /
  teclas`; os testes existentes de currículo (11 unidades nos dois
  layouts) e de `startLesson` (sem `deadPending`) mudam porque o spec mudou.
- 2026-12-09: passos 1–4 feitos (batch, fase de spec). Os stubs de
  `accents.ts` e `lesson-engine.ts` lançam `todo`; o passo 5 implementa
  `composition`, `deadCharFor`, `compositionHint`, `pressDeadKey`,
  `expectedStep`, `stepKey`, a regra de `pressKey` com acento, a nova
  `lessonAccuracy`, a unidade `accents` no currículo do ABNT2, o
  `traceLesson` e a tela (ver *Spec*). Commit
  `test(T119): assert the accents unit exists …` troca um `TypeError` por
  asserção no teste da unidade, sem mudar o que ele exige.

- 2026-12-09 — TEST REPAIR: `curriculum.test.ts` (`new keys come in blocks…`, `lessonPassed checks…`) indexed the ABNT2 units by position (`units[9]` = CP II, `[8]` = CP I); the Acentos unit (AC-1) shifts them to `[10]` and `[9]`. Same assertions, same values.
- 2026-12-09 — TEST REPAIR: `TypingLearnScreen.flow.test.tsx` `typeAll` typed each char of the lesson as a plain key; the lessons after Acentos (practice, CP, final) now contain accented letters, which AC-3/AC-4 say need the dead key first. `typeAll` sends `Dead` before an accented letter; no assertion changed.
- 2026-12-09: passos 5–7 feitos (batch, fase de implementação). Passo 5:
  `accents.ts`, `pressDeadKey`/`expectedStep`/`stepKey`, regra de
  `pressKey` com acento, `lessonAccuracy` nova, unidade `accents` no
  ABNT2, `traceLesson` e a tela (`Dead` + `typing-learn-compose`).
  Passo 6: removidos os `?? ""` inalcançáveis do motor (limiar de 100%
  de ramos em `src/typing`). Gates: `npm run check` verde (357 arquivos,
  6576 testes), `tests/e2e/typing-learn.spec.ts` verde, cobertura
  direcionada sem `ERROR`.
- 2026-12-09: sem desvio do spec nem de *Files owned*, exceto os dois
  `TEST REPAIR` acima (índices das unidades no currículo e `typeAll` do
  teste de fluxo) e o `TypingLearnScreen.flow.test.tsx`, que entra em
  *Files owned* só para o reparo.
- Verificações manuais: digitar a unidade Acentos num teclado ABNT2 real
  no Chromium e no Firefox (os eventos de tecla morta diferem).
