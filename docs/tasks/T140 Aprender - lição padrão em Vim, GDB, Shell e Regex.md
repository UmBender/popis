---
id: T140
title: Aprender - lição padrão em Vim, GDB, Shell e Regex
status: review
branch: task/T140-learn-lesson-frame
depends_on: [T139]
adrs: [ADR-T140-1]
tags: [task]
---

# T140 Aprender - lição padrão em Vim, GDB, Shell e Regex

## Goal

A tela da lição de Vim, GDB, Shell e Regex ganha a moldura da lição da Digitação:
cartão, título com **Voltar à trilha** no topo, etapas como botões arredondados e
`Button` no lugar dos botões antigos.

## Spec

O modelo é o `LessonView` de `src/ui/TypingLearnScreen.tsx`. As três etapas do
ADR-T77-1 (Entender, Ver, Praticar) continuam; onde a Digitação mostra os três
estágios, aqui aparecem as três etapas.

- **AC-1** — **Moldura comum:** `LessonFrame` (`src/ui/learn/LessonFrame.tsx` e
  `.css`) usa `Card`, o título em `<h2>`, um espaço opcional para etiqueta (o
  dialeto no Regex) e o botão **Voltar à trilha** no topo. Ele substitui o botão
  `Lições` do rodapé. Os quatro módulos o usam.
  *Testes:* `src/ui/learn/LessonFrame.test.tsx` (título em `h2`, etiqueta
  opcional, `Voltar à trilha` chama `onBack`), `src/ui/learn/learn-screens.test.tsx`
  (`… lesson uses the frame`: cada módulo abre a lição com `Voltar à trilha`, sem
  botão `Lições`, e `Voltar à trilha` leva à trilha; Regex mostra o dialeto).
  Assinatura: `LessonFrame({ title, tag?, onBack, children })`.
- **AC-2** — **Etapas clicáveis:** `LessonSteps` mostra um grupo `Etapas` com os
  botões `1/3 Entender`, `2/3 Ver` e `3/3 Praticar`. A etapa atual é primária e tem
  `aria-current="step"`; clicar em qualquer uma vai direto para ela. O texto
  `Etapa k de 3 · nome` (`lesson-stage`) continua no DOM só para leitor de tela
  (`.visually-hidden`).
  *Teste:* `src/ui/learn/LessonSteps.test.tsx` (grupo `Etapas` com três botões,
  `aria-current`, `btn-primary`, clique direto, texto `.visually-hidden`).
- **AC-3** — **Navegação mantida:** `Etapa anterior`, `Próxima etapa` (primário) e
  `Pular para Praticar` continuam com o mesmo comportamento. Lição nova abre em
  Entender e lição concluída, em Praticar.
  *Teste:* `src/ui/learn/LessonSteps.test.tsx` (os testes já existentes de
  `Próxima etapa`, `Etapa anterior`, `Pular para Praticar` e da etapa inicial) e
  os `src/ui/*ScreenLearn.test.tsx`.
- **AC-4** — **Botões:** todo botão da lição nos quatro módulos (exemplo, exercício
  e etapas) é o `Button` comum. Nenhum `<button>` direto sobra nos quatro
  `LearnDrill.tsx` nem em `LessonSteps.tsx`.
  *Teste:* `src/ui/learn/learn-screens.test.tsx` (`… lesson has no plain
  <button>`: todo `button` dentro da lição tem a classe `btn`) e
  `src/ui/learn/LessonSteps.test.tsx`.
- **AC-5** — **Registro:** um ADR `ADR-T140-1` emenda o ADR-T77-1: o indicador de
  etapas passa a ser navegável. O ADR-T77-1 não é reescrito.
- **AC-6** — **Navegador:** os specs `vim`, `gdb`, `shell-drill`, `regex`,
  `mobile`, `coherence` e `typing-learn` de `tests/e2e/` passam, adaptados só onde
  esta nota muda a tela. Sem rolagem horizontal em 390 px.
  *Testes:* os specs citados; só `tests/e2e/vim.spec.ts` muda (`Lições` →
  `Voltar à trilha`). A rolagem horizontal já é conferida em `mobile`.

### Testes existentes a adaptar

O botão `Lições` passa a se chamar `Voltar à trilha`. A lista `Etapas` vira um
grupo de botões.

Adaptar é trocar o seletor ou o texto que mudou aqui; a verificação de
comportamento continua a mesma. Nenhum caso é apagado nem afrouxado.

## Out of scope

- `RoundBar`, resultado, `Enter` e `Esc` (T141).
- A janela de lição aberta dentro do treino do Vim (`LessonModal`).
- Conteúdo dos currículos e regras dos exercícios. O dono quer estender as
  lições no futuro, em tasks próprias.
- Trancar unidades: nos quatro módulos toda lição continua aberta.
- Tela de Aprender da Digitação, que é o modelo.

## Files owned

- `src/ui/learn/LessonFrame*`, `src/ui/learn/LessonSteps*`
- `src/ui/learn/learn-screens.test.tsx`
- `docs/decisions/ADR-T140-1 *.md`
- `src/ui/vim/LearnDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/shell-drill/LearnDrill.tsx`, `src/ui/regex/LearnDrill.tsx`
- `src/ui/*ScreenLearn*.test.tsx` (menos `TypingLearnScreen*`), `src/ui/App*.test.tsx`,
  `src/ui/Adaptive.test.tsx`, `src/ui/coherence.test.tsx`, os specs de
  `tests/e2e/` citados no último AC
- `src/ui/app.css`, `src/ui/common/Card.css` (remover estilos que ficarem sem uso)

## Subtasks (one commit each)

- [x] spec — `docs(T140): …`
- [x] tests — `test(T140): …`
- [x] models — `feat(T140): …`
- [x] behaviour — `feat(T140): …`
- [x] quality — `chore(T140): …`
- [x] docs — `docs(T140): …`

## Log

- 2026-12-16 — task criada. Depende da T139, que mexe nos mesmos arquivos.
- 2026-12-16 — spec. UNATTENDED CHOICE: `LessonFrame` não leva `data-panel`; a moldura é só um `Card`, como na Digitação. UNATTENDED CHOICE: `Voltar à trilha` fica só no topo; o `div.actions` do rodapé com `Lições` sai. ADR-T140-1 emenda o ADR-T77-1.
- 2026-12-16 — tests, modelos e comportamento. `LessonFrame` (Card, `h2`, etiqueta, `Voltar à trilha`) e `LessonSteps` (grupo `Etapas` de botões, `Próxima etapa` primário, texto da etapa `.visually-hidden`) prontos; os quatro `LearnDrill.tsx` usam `LessonFrame` e `Button`, e o botão `Lições` do rodapé saiu.
- 2026-12-16 — UNATTENDED CHOICE (revisa o spec): `LessonFrame` envolve o corpo num `div data-panel="area"`. Sem ele, o `Enter` da `App.tsx` (que busca `[data-panel=area] input`) deixava de focar o campo da lição (`App.navigation.test.tsx`). O `Card` continua sem `data-panel`.
- 2026-12-16 — qualidade. Passo sem commit: nada a refatorar; nenhum `todo` sobrou e nenhum estilo ficou sem uso (`.regex-item-head` ainda serve ao `PracticeDrill`). `npm run check` verde; Playwright `vim gdb shell-drill regex mobile coherence typing-learn`: 47 passam.
- Manual checks: ver a moldura da lição (título, etiqueta do dialeto no Regex, botões das etapas) nos quatro módulos, em 390 px e em desktop.
