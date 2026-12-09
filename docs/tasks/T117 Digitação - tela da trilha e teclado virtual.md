---
id: T117
title: Digitação - tela da trilha e teclado virtual
status: review
wave: 0
branch: task/T117-typing-learn-screen
depends_on: [T116]
adrs: []
tags: [task]
---

# T117 Digitação - tela da trilha e teclado virtual

## Goal

A tela `typing-learn` ("Aprender" do grupo Digitação): lista de unidades e
lições em ordem, a lição em andamento com o teclado virtual e o dedo da
próxima tecla, e o resultado com a meta de precisão. Usa o núcleo da
[[T116 Digitação - trilha de aprendizado]] (mapas de teclas, motor de lição
e currículo); esta task só desenha e liga as peças.

## Decisões do dono (2026-12-09)

Tomadas no `grill` da T116; aqui só o que toca a tela.

- **Tela:** `typing-learn`, seguindo a convenção `<área>-learn` de
  `docs/architecture/Telas.md`; entra como linha nova da tabela de telas.
- **Teclado virtual:** mostra o teclado do layout escolhido na config (US
  ou ABNT2) e o dedo da próxima tecla. A ajuda é retirada nas unidades
  finais (fading, como no T20).
- **Erro:** o cursor não avança até a tecla certa; a tecla errada pisca.
  O comportamento vem do motor da T116.
- **Avanço:** bloqueio rígido, sem pulo. A lista mostra as lições futuras
  trancadas.
- **Celular:** não. Só teclado físico; a tela fica marcada sem celular,
  como a de Código.
- **Ctrl+Backspace:** a trilha **não** dá suporte (decisão do dono,
  2026-12-09; o atalho vale nos treinos, ver
  [[T120 Digitação - Ctrl+Backspace no código e no Treino do dia]]). Como
  o cursor não avança no erro, não há o que apagar. O spec inclui um
  teste de que Ctrl+Backspace não muda a lição.

## Protótipo

`docs/proposals/telas/b/trilha-digitacao.html` (direção B, só cores da
paleta; abrir no navegador). A barra do topo alterna os estados e o
layout (ABNT2 ou US). A lição aceita teclado de verdade, ou clique nas
teclas:

- **Trilha:** quarta aba "Aprender" no grupo Digitação, resumo com
  "Continuar", 12 unidades (11 no US, sem Acentos), a atual aberta com
  as lições em chips, as seguintes trancadas.
- **Lição:** texto grande com cursor, teclado virtual com a próxima
  tecla e o dedo em destaque, precisão ao vivo.
- **Erro:** a tecla errada pisca, o cursor fica, e a dica diz o que o
  cursor espera.
- **Ajuda retirada:** sem teclado nem dedo, e a dica de erro não revela
  a tecla certa.
- **Acentos:** tecla morta mostrada como "´ depois a" sob o cursor.
- **Resultado:** aprovada (libera a próxima) ou reprovada (a próxima
  continua trancada), com as teclas que erraram.
- **Celular:** aviso de que a trilha precisa de teclado físico.

**Escolhas do protótipo, a confirmar no spec** (não vieram do `grill`):
o teste da unidade é a última lição de cada unidade; reprovar não limita
tentativas e a repetição usa outra sequência; unidade trancada mostra
"libera ao fechar a unidade N"; os dedos aparecem como rótulos de texto
(E/D), sem cor por dedo, para não criar token de cor; o mapa de dedos
do protótipo é ilustrativo, o final é o da T116.

## Spec

Escolhas do protótipo **aceitas pelo dono** (plano do batch): o teste da
unidade é a última lição; reprovar não limita tentativas e cada
tentativa usa uma seed nova (outro texto); unidade trancada mostra
"libera ao fechar a unidade N"; dedos como rótulos de texto, sem cor
por dedo e sem token novo.

### Peças

- `src/storage/typing-learn.ts`: chave `TYPING_LEARN_KEY =
  "popis.typing-learn"`, JSON `{ version: 1, layout, passed: { abnt2: [],
  us: [] } }`. `parseTypingLearn(value: unknown): TypingLearnProgress`
  descarta lixo (layout inválido → `"abnt2"`; ids que não existem no
  currículo do layout somem; sem duplicatas; ordem do currículo).
  `loadTypingLearn(store)` (JSON quebrado ou store que lança → vazio),
  `saveTypingLearn(store, progress)` (best effort, não lança),
  `passTypingLesson(store, layout, lessonId)` e
  `setTypingLearnLayout(store, layout)` devolvem o progresso novo e
  gravam. A chave entra em `EXCLUDED_KEYS` de `src/storage/profile.ts`,
  como `popis.shell-learn`/`gdb-learn`/`regex-learn` (fora do backup,
  igual a elas).
- `src/ui/learn/typing-help.ts` (puro): `fingerLabel(finger)` →
  `"E mínimo" | "E anelar" | "E médio" | "E indicador" | "D indicador" |
  "D médio" | "D anelar" | "D mínimo" | "polegar"`;
  `showsKeyboardHelp(unitId)` é `false` só para `cp-1`, `cp-2` e `final`
  (fading); `keyCaption(ch)` → `"espaço"` para `" "`, o próprio char nos
  outros.
- `src/ui/learn/VirtualKeyboard.tsx`: `VirtualKeyboard({ layout, next,
  wrong })` desenha `LAYOUTS[layout].rows` (char base de cada tecla) e a
  barra de espaço, dentro de `data-testid="virtual-keyboard"`. Cada
  tecla tem `data-key="<char base>"` (espaço: `data-key=" "`); a tecla
  de `keyStroke(layout, next)` tem `data-next="true"`, a de
  `keyStroke(layout, wrong)` tem `data-wrong="true"` (a classe pisca via
  CSS com tokens). `next`/`wrong` `null` → nenhuma marcada.
- `src/ui/TypingLearnScreen.tsx`: `TypingLearnScreen({ clock, store,
  newSeed, onBack, onRunning?, onSelectTab?, autoFocusTab? })`, com as
  abas `TYPING_TABS` (agora com `{ id: "typing-learn", label:
  "Aprender" }` no fim; `TypingTabId` ganha `"typing-learn"`).
- Registro: `ItemId` e a pasta Digitação de `src/ui/shell/sections.ts`
  ganham `["typing-learn", "Aprender", false]` (quarto item, sem
  celular); `src/ui/App.tsx` ganha o `case "typing-learn"`, igual ao de
  `typing-weak`. `docs/architecture/Telas.md` ganha a linha.

### Critérios

- **AC-1 Registro.** "Aprender" é o quarto item de Digitação na árvore,
  `touch: false`, e a quarta aba de `TYPING_TABS`. Testes:
  `src/ui/learn/typing-learn-wiring.test.ts` ("typing folder lists
  Aprender fourth and hides it on touch screens", "typing tabs end with
  Aprender").
- **AC-2 Trilha.** A região "Trilha" lista as unidades de
  `curriculum(layout)` em ordem (`role="listitem"` com o título). A
  unidade atual (a da `nextLesson`) mostra suas lições como botões: as
  liberadas habilitadas, as trancadas `disabled`. Cada unidade depois da
  atual mostra "libera ao fechar a unidade N" (N = número 1-based da
  unidade anterior a ela). O botão "Continuar" abre a `nextLesson`.
  Testes: `TypingLearnScreen.test.tsx` → "path lists every unit and
  locks the units after the current one", "path enables passed and next
  lessons and disables locked ones", "continue opens the next lesson".
- **AC-3 Layout.** Radiogroup "Teclado" com "ABNT2" e "US"; padrão
  ABNT2; a escolha é gravada e volta ao reabrir; o progresso é por
  layout. Teste: "layout choice is saved and progress is per layout".
- **AC-4 Lição.** O texto é `generateLesson(layout, lesson, newSeed())`
  em `data-testid="typing-learn-text"`, um `span` por char; o char do
  cursor tem `data-cursor="true"`. Tecla certa avança; tecla errada não
  avança, e `data-testid="typing-learn-hint"` diz `Esperado: <keyCaption>`.
  "Precisão N%" ao vivo (`Math.round(lessonAccuracy*100)`). Ao começar
  a lição chama `onRunning(true)`; ao sair, `onRunning(false)`. Testes:
  "lesson advances on the right key and stays on a wrong key", "lesson
  shows live accuracy".
- **AC-5 Teclado virtual.** Com ajuda, a lição mostra o
  `VirtualKeyboard` com a próxima tecla marcada, e
  `data-testid="typing-learn-finger"` com `fingerLabel` do dedo da
  próxima tecla (mais " + Shift" quando `keyStroke(...).shift`); depois
  de um erro, a tecla errada fica `data-wrong`. Testes:
  `src/ui/learn/VirtualKeyboard.test.tsx` ("virtual keyboard marks the
  next key", "virtual keyboard marks the wrong key", "virtual keyboard
  marks nothing without keys", "us layout draws its own keys") e
  "lesson shows the finger of the next key"; `typing-help.test.ts`.
- **AC-6 Ajuda retirada.** Em lições de `cp-1`, `cp-2` e `final` não há
  teclado virtual nem dedo, e a dica de erro é só "Tecla errada", sem a
  tecla esperada. Teste: "help fades in the last units".
- **AC-7 Ctrl+Backspace.** Backspace e Ctrl+Backspace não mudam a lição
  (cursor, erros, precisão). Teste: "ctrl backspace does not change the
  lesson".
- **AC-8 Resultado.** Ao fim do texto, a região "Resultado" mostra
  "Aprovada" ou "Reprovada" (`lessonPassed`), precisão e meta
  ("meta 95%"/"meta 97%"), e "Teclas erradas: a s" (chars esperados
  onde houve erro, sem repetição, em ordem; ausente sem erros).
  Aprovada: grava com `passTypingLesson` e mostra "Próxima lição";
  Reprovada: não grava, mostra "Tentar de novo", que reabre a mesma
  lição com uma seed nova. "Voltar à trilha" volta à lista. Testes:
  "passing a lesson saves it and unlocks the next", "failing a lesson
  keeps the next locked and retry uses a new text".
- **AC-9 Esc.** Esc na lição volta à trilha sem gravar. Teste: "escape
  leaves the lesson without saving".
- **AC-10 Gravação.** Testes de `src/storage/typing-learn.test.ts`:
  vazio sem dado, ida e volta, lixo descartado, store que lança, e
  `EXCLUDED_KEYS` contém a chave.
- **AC-11 App de verdade.** `tests/e2e/typing-learn.spec.ts`: abre
  Aprender pela árvore, Continuar, digita a primeira lição certa, vê
  "Aprovada", volta à trilha e a lição 2 está habilitada.

O aviso de celular do protótipo não vira tela: como Código, o item some
da árvore em telas de toque (`touch: false`).

## Out of scope

- Mapas de teclas, motor de lição e currículo (T116).
- Gravar no `keytrace`, pontos fracos e passo sugerido no Início (T118).
- Unidade de acentos e teclas mortas (T119).
- Jogos, histórias animadas e vídeos; celular.

## Files owned

- `src/ui/TypingLearnScreen.tsx`, `src/ui/TypingLearnScreen.test.tsx`.
- `src/ui/learn/` (`VirtualKeyboard.tsx`, `typing-help.ts` e testes,
  `typing-learn-wiring.test.ts`).
- `src/storage/typing-learn.ts` e teste; `src/storage/profile.ts` (chave
  em `EXCLUDED_KEYS`).
- `src/ui/TypingScreen.tsx` (`TypingTabId`/`TYPING_TABS`),
  `src/ui/shell/sections.ts` (item), `src/ui/App.tsx` (`case`),
  `src/ui/theme.css` ou CSS da tela (só `var(--token)`).
- `tests/e2e/typing-learn.spec.ts`.
- `docs/architecture/Telas.md` (linha nova).

## Subtasks (one commit each)

- [x] spec — `docs(T117): …`
- [x] tests — `test(T117): …`
- [x] models — `feat(T117): …`
- [x] behaviour — `feat(T117): …`
- [x] quality — `chore(T117): …`
- [x] docs — `docs(T117): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
- 2026-12-09: spec escrito (batch, fase 1). *Files owned* ampliado com
  storage, `TypingScreen.tsx`, `sections.ts`, `App.tsx`, `profile.ts` e o
  e2e: registrar a aba e gravar o progresso exige esses arquivos (padrão
  recomendado no plano).
- 2026-12-09 — UNATTENDED CHOICE: não existe config de layout de teclado;
  a escolha ABNT2/US fica num radiogroup "Teclado" da própria trilha,
  gravado em `popis.typing-learn`, com progresso separado por layout.
- 2026-12-09 — UNATTENDED CHOICE: o fading esconde a ajuda nas unidades
  com meta de velocidade (`cp-1`, `cp-2`, `final`).
- 2026-12-09 — UNATTENDED CHOICE: sem aviso de celular na tela; o item
  some da árvore em toque (`touch: false`), como Código.
- 2026-12-09 — UNATTENDED CHOICE: `popis.typing-learn` fica fora do
  backup e do perfil (`EXCLUDED_KEYS`), como shell/gdb/regex-learn.
- 2026-12-09: modelos commitados. `src/storage/profile.test.ts` passou a
  listar `popis.typing-learn` entre as chaves excluídas (expectativa pedida
  pelo AC-10, commit `test` próprio). Spec gate conferido: typecheck limpo,
  testes antigos verdes, os 25 novos falham só por `todo` ou asserção.
  Fase 2: registrar o item em `sections.ts`, a aba em `TYPING_TABS` e o
  `case` em `App.tsx`, e atualizar os testes de `src/ui/shell` que listam
  a árvore.
- 2026-12-09: fase 2 (batch). Comportamento, qualidade e docs commitados.
  - TEST REPAIR: `tests/e2e/typing-learn.spec.ts`, o spec usava
    `getByRole("tab")`, mas as abas do grupo são botões (`aria-pressed`)
    dentro de uma `navigation`; trocado o localizador, mesmo fluxo e mesmas
    asserções (AC-11).
  - Desvio: o item da árvore ganhou `ariaLabel` "Aprender (Digitação)"
    (como GDB, Shell e Regex), senão `radio "Aprender"` ficava ambíguo com
    o do Vim e quebrava testes existentes. O rótulo visível segue
    "Aprender". Os testes de `sections.test.ts`, `coherence.test.tsx` e
    `tests/e2e/coherence.spec.ts` ganharam a entrada nova (nada afrouxado).
  - Arquivos fora de *Files owned*, pelo mesmo motivo (registro da tela):
    `scripts/screenshots.mjs` (linha do item) e
    `docs/attachments/telas/2026-12-02/typing-learn-menu-desktop.png`
    (exigida por `tests/ui-proposal.test.ts` para a linha de `Telas.md`).
  - Testes novos de cobertura em `src/ui/TypingLearnScreen.flow.test.tsx`
    (aba, repetir lição aprovada, Voltar à trilha, teclas ignoradas,
    trilha completa, Shift no dedo, tecla sem mapa no teclado).
  - CSS em `src/ui/TypingLearnScreen.css` (só `var(--token)`; mono com
    ligaduras desligadas, exigido por `tests/fonts.test.ts`).
  - Gates: `npm run check:full` verde (356 arquivos, 6490 testes, build);
    `npm run test:e2e` verde depois do ajuste do mapa de coerência.
  - Checagem manual para o dono: aparência da trilha e do teclado
    virtual (animação de pisca da tecla errada) e a captura desktop.
- 2026-12-10 — Integração na `main`. A T48, integrada antes, pôs
  "Notebook" no mesmo grupo da Digitação. Os testes desta task listavam
  exatamente quatro itens ("Aprender" em quarto) e exigiam que as abas
  terminassem em "Aprender". A resolução mantém "Aprender" por último, depois
  de "Notebook". O teste `typing folder lists Aprender fourth …` virou
  `… lists Aprender last …` e ganhou a linha do Notebook: continua conferindo
  a lista exata. A correção foi feita no próprio commit de merge, porque o
  teste só falha quando as duas tasks se encontram.

