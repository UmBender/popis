---
id: T134
title: Digitação - treinos de posicionamento e isolamento de dedos
status: review
branch: task/T134-typing-finger-positioning-drills
depends_on: [T132]
adrs: []
tags: [task]
---

# T134 Digitação - treinos de posicionamento e isolamento de dedos

## Goal

Adicionar novas seções e modos de treino no *Aprender* de digitação voltados a
corrigir vícios de posicionamento das mãos, impedir invasão de dedos errados
(como trocar a mão em `y`/`t`/`g`/`h`/`b`/`n`) e reforçar o retorno automático
à fileira base (`f` e `j`).

## Spec

Decisões fechadas em sessão de `/grill-me` (mantendo toda lógica de geração,
validação e restrições em TypeScript puro em `src/typing/learn/`, reutilizável
futuramente em uma tela dedicada estilo *Pontos fracos*):

- **AC-1 — Modelo tipado de tarefas de treino (`DrillKind` e restrições em `src/typing/learn/`):**
  estende o currículo (`curriculum.ts`) para que toda lição carregue um tipo
  explícito de tarefa (`new-keys`, `practice`, `unit-test`, `anchor-hold`,
  `homing-return`, `finger-isolation`, `center-split`, `blind-homing-reset`,
  `same-finger-bigram`, `opposite-shift`) e restrições opcionais
  (`anchorKey?: string`, `oppositeShift?: boolean`). IDs das novas lições são
  próprios e estáveis (ex.: `index-homing`, `top-2-anchor-f`, `shift-opposite`)
  para preservar progresso já salvo.
  *Test:* `src/typing/learn/curriculum.test.ts` (`exposes all seven positioning drill kinds with stable ids and full unit targets`, `preserves existing lesson ids across all units`).

  Lista das 13 lições de técnica adicionadas (inseridas após `practice` e antes de `unit-test` em cada unidade, preservando os IDs numéricos existentes `${unit}-${n}`):
  - `index`: `index-homing` (`homing-return`), `index-split` (`center-split`)
  - `top-1`: `top-1-homing` (`homing-return`), `top-1-anchor-f` (`anchor-hold`, `anchorKey: "f"`), `top-1-anchor-j` (`anchor-hold`, `anchorKey: "j"`)
  - `top-2`: `top-2-anchor-f` (`anchor-hold`, `anchorKey: "f"`), `top-2-anchor-j` (`anchor-hold`, `anchorKey: "j"`), `top-2-split` (`center-split`)
  - `bottom`: `bottom-isolation` (`finger-isolation`), `bottom-sfb` (`same-finger-bigram`)
  - `shift`: `shift-opposite` (`opposite-shift`, `oppositeShift: true`)
  - `numbers`: `numbers-homing-reset` (`blind-homing-reset`)
  - `punctuation`: `punctuation-homing-reset` (`blind-homing-reset`)

- **AC-2 — Geradores determinísticos para as 7 abordagens (`src/typing/learn/lesson-text.ts`):**
  implementa geração com seed para cada `DrillKind` (nos 3 estágios de
  comprimento da T131):
  1. `anchor-hold`: sequências apenas com teclas da mão/dedos-alvo compatíveis
     com a tecla-âncora (`f` para mão direita / fronteira `y h n u m`, `j` para
     mão esquerda / fronteira `t g b r v`, e isolamento de anelar/mindinho).
  2. `homing-return`: padrões de ida e volta intercalados com a tecla-base
     (`frf`, `ftf`, `fgf`, `jyj`, `juj`, `jhj`, `kik`, `lol`, `sws`, `ded`, `aqa`).
  3. `finger-isolation`: colunas verticais por dedo (`aqaza`, `swsx`, `dedc`,
     `kik,`, `lol.`, `pçp/` ou `p;p/`).
  4. `center-split`: alternâncias na fronteira central entre mãos (`ty`, `gh`,
     `bn`, `fytj`, `jgtf`, `bnhg`).
  5. `blind-homing-reset`: blocos de alcance longo (números/pontuação) seguidos
     de retorno imediato a `fj` / `asdf jkl;`.
  6. `same-finger-bigram`: pares verticais de mesmo dedo (`de`/`ed`, `ju`/`uj`,
     `my`/`ym`, `ki`/`ik`, `lo`/`ol`, `sw`/`ws`, `un`/`nu`).
  7. `opposite-shift`: maiúsculas e símbolos cobrindo ambas as mãos para
     exercitar troca entre `ShiftLeft` e `ShiftRight`.
  *Test:* `src/typing/learn/lesson-text.prop.test.ts` (propriedades existentes cobrem todas as lições para `abnt2`/`us` + `anchor-hold lessons only emit opposite-hand keys and spaces`, `blind-homing-reset alternates reach tokens with home-row resets`, `opposite-shift lessons cover both left-hand and right-hand shifted keys`).

- **AC-3 — Distribuição na trilha com 3 estágios e metas rigorosas:**
  as novas lições entram distribuídas nas unidades correspondentes do currículo
  (após aprender as teclas da unidade e antes do `Teste da unidade`), usando o
  mesmo modelo de 3 estágios (`1/3`, `2/3`, `3/3`) e mantendo **alta exigência
  de precisão e WPM da unidade** no estágio 3 em todas as 7 abordagens
  (inclusive `anchor-hold`), para que avançar de fase seja genuinamente
  desafiador.
  *Test:* `src/typing/learn/curriculum.test.ts` (`technique lessons keep 3 stages and full unit accuracy and wpm targets`).

- **AC-4 — Mecânica de âncora segurada (`anchor-hold`) no motor e na tela:**
  o motor (`lesson-engine.ts`) aceita o conjunto de teclas atualmente mantidas
  pressionadas (`heldKeys` via `keydown`/`keyup`, com limpeza no `blur` e
  ignorando `event.repeat` da âncora). Em lições com `anchorKey`:
  - digitar a tecla-alvo sem a âncora pressionada **bloqueia o avanço**,
    **conta como erro** (reduzindo a precisão) e retorna motivo específico para
    a UI exibir `"Segure <TECLA> enquanto digita"`;
  - pressionar/segurar a própria âncora não gera erro nem avança o cursor;
  - `VirtualKeyboard` destaca a âncora (`data-anchor="true"` e
    `data-anchor-held="true"|"false"`) usando tokens de `theme.css`
    (`--warning` solta, `--correct` segurada).
  *Test:* `src/typing/learn/lesson-engine.test.ts` (`anchor-hold rejects target key when anchor is released and advances when held`, `anchor-hold ignores pressing the anchor key itself`), `src/ui/learn/VirtualKeyboard.test.tsx` (`virtual keyboard marks anchor key as released or held`) e `src/ui/TypingLearnScreen.test.tsx` (`anchor-hold rejects target key when anchor is released and advances when held`, `anchor-hold ignores key repeat on anchor`, `anchor-hold clears held state on blur`).

- **AC-5 — Mecânica de Shift cruzado (`opposite-shift`) no motor e na tela:**
  em lições com `oppositeShift: true`, o motor recebe qual Shift está ativo
  (`ShiftLeft` / `ShiftRight` via `event.code`, com limpeza no `blur`) e valida
  contra a mão da tecla-alvo em `layouts.ts`:
  - tecla da mão esquerda exige `ShiftRight`; tecla da mão direita exige
    `ShiftLeft`;
  - digitar o caractere com o Shift da **mesma mão** bloqueia o avanço,
    **conta como erro** e exibe `"Use Shift direito"` ou `"Use Shift esquerdo"`;
  - a indicação de dedo mostra explicitamente `"Shift direito"` / `"Shift esquerdo"`.
  *Test:* `src/typing/learn/lesson-engine.test.ts` (`opposite-shift rejects same-hand shift and accepts opposite-hand shift`) e `src/ui/TypingLearnScreen.test.tsx` (`opposite-shift rejects same-hand shift and accepts opposite-hand shift`, `opposite-shift shows explicit Shift hand in finger hint and clears on blur`).

- **AC-6 — Reuso futuro do motor desacoplado da UI:**
  toda a definição de `DrillKind`, restrições (`anchorKey`, `oppositeShift`),
  geração de texto e validação de tecla/restrição vive em `src/typing/learn/`
  sem depender de React/DOM, permitindo que uma tela dedicada futura (estilo
  *Pontos fracos*) instancie os mesmos treinos diretamente.
  *Test:* `tests/purity.test.ts` + testes unitários em `src/typing/learn/` (`ShiftCode`, `LessonConstraintError`, `PressKeyOptions`, `requiredShiftFor` em `lesson-engine.ts`; `DrillKind` e `DrillConstraint` em `curriculum.ts`).

## Out of scope

- Criar a página dedicada de treinos de técnica separada da aba *Aprender*
  (fica viabilizada pelos tipos de `src/typing/learn/`, para uma task futura).
- Alterações no motor de digitação livre (`TypingScreen`, `TextTypingScreen`).

## Files owned

- `src/typing/learn/curriculum.ts` e `src/typing/learn/curriculum.test.ts`
- `src/typing/learn/lesson-text.ts` e `src/typing/learn/lesson-text.prop.test.ts`
- `src/typing/learn/lesson-engine.ts` e `src/typing/learn/lesson-engine.test.ts`
- `src/ui/learn/VirtualKeyboard.tsx`, `src/ui/learn/VirtualKeyboard.test.tsx`, `src/ui/learn/typing-help.ts` e `src/ui/learn/typing-help.test.ts`
- `src/ui/TypingLearnScreen.tsx`, `src/ui/TypingLearnScreen.css`, `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [x] spec — `docs(T134): specify finger positioning and isolation drills`
- [x] tests — `test(T134): add unit, property and UI tests for finger positioning drills`
- [x] models — `feat(T134): define DrillKind and anchor/shift constraint types`
- [x] behaviour — `feat(T134): implement finger positioning drills and keyboard constraints`
- [x] quality — `chore(T134): clean up and run checks`
- [x] docs — `docs(T134): mark task ready for review`

## Log

- 2026-12-14 — task criada a partir do `/grill-me` da T132, com pesquisa de sete abordagens de treino de posicionamento e isolamento de dedos.
- 2026-12-14 — `/grill-me` concluído: todas as 7 abordagens entram como `DrillKind` tipados em `src/typing/learn/` (prontos para reuso futuro numa tela própria), distribuídas nas unidades correspondentes da trilha com 3 estágios e metas completas de precisão e WPM; `anchor-hold` e `opposite-shift` bloqueiam avanço e contam erro quando a restrição é violada. Permanece `todo` até a conclusão da `T132`.
- 2026-12-14 — spec detalhado com os 13 IDs estáveis das lições de técnica (inseridas após `practice` e antes de `unit-test` para preservar IDs numéricos existentes), tipos do motor e testes por `AC-n`; adicionado `src/ui/learn/typing-help.test.ts` em *Files owned* para cobrir `shiftLabel` e `lessonHint`. Status → `in-progress`.
- 2026-12-15 — implementação e qualidade concluídas: 7 `DrillKind`s, 13 lições de técnica distribuídas nas unidades com 3 estágios e metas completas da unidade, validação de `anchor-hold` e `opposite-shift` em `lesson-engine.ts` e `TypingLearnScreen.tsx`, e destaque da âncora em `VirtualKeyboard.tsx`. Cobertura direcionada em `src/typing/learn/` (100% linhas/ramos/funções), `VirtualKeyboard.tsx` e `typing-help.ts` (100%), e `TypingLearnScreen.tsx` (100% linhas/funções, 97,23% ramos); `npm run check` verde (406 arquivos de teste, 6987 testes passando, build OK). Status → `review`.
  - **Manual checks:** testar em teclado físico ABNT2/US a sensação e o rollover de `anchor-hold` (segurar `f` digitando `y/h/n/u/m` e `j` digitando `t/g/b/r/v`) e `opposite-shift` (`ShiftLeft` vs `ShiftRight`); rodar `npx playwright test tests/e2e/typing-learn.spec.ts` fora da sandbox (o executável `chrome-headless-shell` não estava disponível em `/home/bender/.cache/ms-playwright/` no ambiente da sandbox).
