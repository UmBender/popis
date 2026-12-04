---
id: T77
title: Telas - aulas em três etapas
status: review
wave: 0
branch: task/T77-lesson-flow
depends_on: [T74]
adrs: [ADR-T16-1, ADR-T74-1, ADR-T77-1]
tags: [task, ui]
---

# T77 Telas - aulas em três etapas

## Goal

M4 do plano (U12, U13; R3): as aulas de Vim, GDB, Shell e Regex seguem um fluxo comum, Entender → Ver → Praticar.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

Decisão: [[ADR-T77-1 Aula em três etapas sem reprodução automática]]
(muda o autoplay do ADR-T16-1). As etapas não são rodada: as regras de
rodada da T76 não mudam.

### Contrato (nomes exatos)

Componente comum `src/ui/learn/LessonSteps.tsx`:

- `export type LessonStep = "entender" | "ver" | "praticar";`
- `export const LESSON_STEPS: readonly LessonStep[]` = `["entender", "ver", "praticar"]`.
- `export const STEP_LABELS: Readonly<Record<LessonStep, string>>` =
  `Entender`, `Ver`, `Praticar`.
- `export function initialLessonStep(done: boolean): LessonStep` —
  `"praticar"` se `done`, senão `"entender"`.
- `export function LessonSteps(props: { done: boolean; entender: ReactNode; ver: ReactNode; praticar: ReactNode }): ReactNode`
  — guarda a etapa num `useState(() => initialLessonStep(done))` (mudar
  `done` depois não muda a etapa) e renderiza, nesta ordem:
  1. `<p data-testid="lesson-stage">Etapa {k} de 3 · {rótulo}</p>`
     (ex.: `Etapa 1 de 3 · Entender`);
  2. `<ol aria-label="Etapas">` com um `<li>` por etapa (texto = rótulo) e
     `aria-current="step"` só no da etapa atual;
  3. **só** o nó da etapa atual (os outros não são montados);
  4. botões: `Etapa anterior` (só fora de Entender), `Próxima etapa` (só
     fora de Praticar) e `Pular para Praticar` (só fora de Praticar).

Hook comum `src/ui/learn/useExampleStepper.ts`:

- `export function useExampleStepper(last: number, stepMs: number): ExampleStepper`
  com `export type ExampleStepper = { index: number; running: boolean; next(): void; prev(): void; toggle(): void; restart(): void }`.
- Começa em `index = 0` e `running = false` (nada toca sozinho).
  `next`/`prev` andam um quadro, presos em `0..last`. `toggle` liga a
  reprodução (no fim, volta a 0 antes) ou a pausa. `restart` vai a 0 e liga
  a reprodução. Enquanto `running && index < last`, um `setInterval` de
  `stepMs` avança um quadro.

Função pura `src/ui/vim/exampleChange.ts`:

- `export function describeFrameChange(before: Frame, after: Frame): string`
  (`Frame` de `src/vim/lessons.ts`), na ordem:
  1. linhas diferentes (tamanho ou conteúdo) → `Mudou: o texto da linha {n}.`,
     `n` = primeiro índice diferente + 1 (uma linha que falta conta como
     diferente);
  2. senão, modo diferente → `Mudou: o modo, de {a} para {b}.`, com
     `normal` → `normal`, `insert` → `inserção`, `visual` → `visual`,
     `cmdline` → `linha de comando`;
  3. senão, cursor diferente → `Mudou: o cursor, da linha {l1}, coluna {c1} para a linha {l2}, coluna {c2}.`
     (base 1);
  4. senão → `Nada mudou.`

Em cada aula (`src/ui/vim/LearnDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
`src/ui/shell-drill/LearnDrill.tsx`, `src/ui/regex/LearnDrill.tsx`) o
`LessonView` usa `LessonSteps` (já tem `key` pela aula, então trocar de
aula volta ao começo). O botão `Lições` fica fora das etapas, sempre
visível.

- **Entender:** só o conteúdo que já existe, sem título novo —
  `learn-explanation`, `learn-commands` (Vim, GDB, Shell) ou
  `learn-tokens` (Regex) e, no Vim, `learn-readonly-notice`.
- **Ver:** o exemplo de hoje, trocando o `useState`/`setInterval` próprio
  por `useExampleStepper(frames.length - 1, STEP_MS)` (cada modo mantém o
  seu `STEP_MS`). Acrescenta `<p data-testid="learn-example-step">Passo {index} de {last}</p>`
  e os botões `Passo anterior`, `Próximo passo`, `Tocar`/`Pausar`
  (`Pausar` só enquanto `running && index < last`) e `Recomeçar`. No Vim,
  com `index > 0`, mostra também
  `<p data-testid="learn-typed">Você digitou {tecla}.</p>` (`tecla` =
  `formatKeys([frames[index].key])`) e
  `<p data-testid="learn-changed">{describeFrameChange(frames[index-1], frames[index])}</p>`;
  `learn-keys` continua com todas as teclas até ali.
- **Praticar:** o exercício de hoje, sem mudança. Como só é montado nesta
  etapa, o foco que ele já pede ao montar só acontece na chegada.

### Critérios

- **AC-1** — Só a etapa atual aparece, com indicador; dá para voltar e
  pular, e aula concluída abre na prática. *Testes:* em cada um de
  `src/ui/VimScreenLearn.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`,
  `src/ui/ShellScreenLearn.test.tsx`, `src/ui/RegexScreenLearn.test.tsx`,
  um `describe("lesson steps (T77 AC-1)")` com:
  - `lesson opens on Entender with only the explanation mounted` —
    `lesson-stage` = `Etapa 1 de 3 · Entender`, `aria-current="step"` em
    `Entender`; `learn-explanation` presente; exemplo (`Próximo passo`) e
    exercício (`learn-step`) ausentes; sem botão `Etapa anterior`;
  - `Próxima etapa moves to Ver and Etapa anterior goes back` —
    `Etapa 2 de 3 · Ver`, `learn-explanation` ausente, `learn-example-step`
    presente; voltar mostra `Etapa 1 de 3 · Entender`;
  - `Pular para Praticar jumps to the exercise` — `Etapa 3 de 3 · Praticar`,
    `learn-step` presente, sem `Próxima etapa` nem `Pular para Praticar`;
  - `completed lesson opens on Praticar` — com a aula gravada como feita
    no store, abrir mostra `Etapa 3 de 3 · Praticar`.
  - e `src/ui/learn/LessonSteps.test.tsx`: `initialLessonStep` e
    `LESSON_STEPS`/`STEP_LABELS`.
- **AC-2** — Em Ver nada toca sozinho: o exemplo avança por tecla, mostra o
  que foi digitado e o que mudou, com reprodução automática opcional.
  *Testes:* `src/ui/VimScreenLearn.test.tsx`,
  `describe("Ver step (T77 AC-2)")`:
  - `Ver starts paused on the first frame` — depois de 10 s de relógio
    falso, `Passo 0 de {n}` e `learn-keys` vazio;
  - `Próximo passo advances one key and shows what changed` —
    `Passo 1 de {n}`, `learn-typed` começa com `Você digitou`,
    `learn-changed` começa com `Mudou:` ou é `Nada mudou.`;
  - `Passo anterior goes back one key`;
  - `Tocar plays the example to the end`.
  E `src/ui/vim/exampleChange.test.ts`: tabela dos quatro casos de
  `describeFrameChange` (texto, linha a mais, modo, cursor, nada), com os
  textos exatos acima. Em GDB, Shell e Regex, os testes existentes do
  exemplo apertam `Tocar` antes de avançar o relógio.
- **AC-3** — Praticar só recebe o foco quando a pessoa chega nela.
  *Teste:* `src/ui/GdbScreenLearn.test.tsx`,
  `describe("practice focus (T77 AC-3)")`:
  - `opening a lesson does not focus the practice input` — em Entender e
    em Ver, `document.activeElement` não é um `input`;
  - `arriving at Praticar focuses the practice input` — com
    `Próxima etapa` duas vezes, o campo do exercício tem o foco.

### Testes existentes a adaptar (passo de testes)

Só o caminho até a tela (clicar `Próxima etapa`/`Pular para Praticar`,
apertar `Tocar` antes de avançar o relógio), nunca as asserções:
os quatro `src/ui/*ScreenLearn.test.tsx`, `src/ui/RegexScreen.test.tsx`,
`src/ui/GuideScreen.test.tsx` (se abrir uma aula) e
`tests/e2e/vim.spec.ts`, `tests/e2e/gdb.spec.ts`,
`tests/e2e/shell-drill.spec.ts`, `tests/e2e/regex.spec.ts`.

## Out of scope

- Conteúdo novo de aula.

## Files owned

- `src/ui/`
- `tests/e2e/` (adaptar o caminho até as aulas; política *Existing tests* do batch)
- `docs/decisions/` (ADR novo que muda o autoplay do ADR-T16-1)

## Subtasks (one commit each)

- [x] spec — `docs(T77): …`
- [x] tests — `test(T77): …`
- [x] models — `feat(T77): …`
- [x] behaviour — `feat(T77): …`
- [x] quality — `chore(T77): …`
- [x] docs — `docs(T77): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: o app abre na
  tela inicial (testes que renderizam o `App` saem dela com
  `src/ui/testing/leaveHome.ts`); durante uma rodada painéis de opções,
  histórico e referência não são montados, inclusive no `DailyScreen`. As
  etapas das aulas não são rodada. Teste em `tests/regressions/` precisa ser
  `.test.ts` (o Vitest não pega `.tsx` ali).
- 2026-12-04 — spec (batch, sem dono no teclado). UNATTENDED CHOICE:
  botões de passo uniformes nas quatro aulas (`Passo anterior`/`Próximo
  passo`, não `Próxima tecla` do protótipo), sem atalho de teclado novo;
  `Recomeçar` continua voltando ao início e tocando (é pedido da pessoa);
  "o que mudou" calculado dos quadros, sem texto novo por aula.
- 2026-12-04 — testes (batch): AC-1 nos quatro `*ScreenLearn.test.tsx`
  e em `learn/LessonSteps.test.tsx`; AC-2 em `VimScreenLearn.test.tsx` e
  `vim/exampleChange.test.ts`; AC-3 em `GdbScreenLearn.test.tsx`. Caminho
  adaptado (só cliques de etapa e `Tocar`) nos testes existentes e nos e2e
  de Vim, GDB, Shell e Regex. `RegexScreen.test.tsx` e
  `GuideScreen.test.tsx` só olham `learn-explanation` (Entender): sem
  mudança. No Vim somente leitura, `learn-readonly-notice` é conferido
  antes de ir a Ver (o aviso fica em Entender). Vermelhos pelo motivo
  certo: botões de etapa, `lesson-stage` e os módulos novos ausentes.
- 2026-12-04 — modelos (batch): `src/ui/learn/LessonSteps.tsx` (tipos,
  `LESSON_STEPS`, `STEP_LABELS`; `initialLessonStep` e `LessonSteps` com
  `todo`), `src/ui/learn/useExampleStepper.ts` (`ExampleStepper`, hook com
  `todo`) e `src/ui/vim/exampleChange.ts` (`describeFrameChange` com
  `todo`). Typecheck verde. Falta (passo 5): implementar os três e ligar
  `LessonSteps`/`useExampleStepper` nos quatro `LearnDrill.tsx` como diz o
  *Contrato*.
- 2026-12-04 — TEST REPAIR: `src/ui/coherence.test.tsx` (`vim drills exit with :q and keep Esc for vim`) e `src/ui/Highlight.test.tsx` (`VimScreen learn highlights the example and the exercise as C++`) abrem uma aula do Vim e olham o exemplo ou o exercício; só o caminho (`Próxima etapa`, `Pular para Praticar`) mudou, nenhuma asserção. O AC-1 manda a aula abrir em Entender e o spec listava só os `*ScreenLearn` como testes a adaptar; estes dois ficaram de fora.
- 2026-12-04 — TEST REPAIR: `tests/e2e/shell-drill.spec.ts` (`T54: a script lesson shows the annotated file next to each line`) clica em `Pular para Praticar` antes de ler `learn-reference` e preencher o exercício, que só é montado em Praticar (AC-1). Só o caminho mudou; nenhuma asserção.
- 2026-12-04 — comportamento (batch): `LessonSteps`, `useExampleStepper` e `describeFrameChange` implementados e ligados nos quatro `LearnDrill.tsx`; o Vim mostra `learn-typed` e `learn-changed` em Ver.
- 2026-12-04 — qualidade (batch): sem commit. Nenhum `todo` restou e `npm run check` já estava verde após o passo de comportamento; não havia o que refatorar.
- 2026-12-04 — docs (batch): `npm run check`, `npm run coverage` e `npm run test:e2e` (83 casos) verdes. ADR-T77-1 já está `accepted` e descreve o que foi feito. Verificação manual para o dono: ver as quatro aulas no navegador (indicador de etapas, botões, leitura no celular).
