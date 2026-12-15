---
id: T132
title: Digitação - alinhar estética do Aprender aos outros módulos
status: review
branch: task/T132-typing-learn-ui-alignment
depends_on: [T117, T130, T131]
adrs: []
tags: [task]
---

# T132 Digitação - alinhar estética do Aprender aos outros módulos

## Goal

Criar um componente genérico de trilha de aprendizado (`LearnTrack`) no padrão
visual de faixas horizontais por seção + grade de sub-cards escuros de tarefas
(sem limite fixo de tarefas por seção, pronto para ser replicado em Vim, GDB,
Shell e Regex depois), modernizar o componente compartilhado `Button` para o
estilo arredondado das telas recentes e aplicá-los ao *Aprender* de digitação
(`TypingLearnScreen`) junto com foco total na lição (`RoundBar`, sem
`GroupTabs`), tela de resultado estruturada com `Refazer` sempre disponível e
atalhos de teclado (`Enter` / `Esc`).

## Spec

Decisões fechadas em sessão de `/grill-me` (todas as cores usando apenas tokens
Kanagawa Dragon de `src/ui/theme.css`):

- **AC-1 — Componente genérico `LearnTrack` (`src/ui/learn/LearnTrack.tsx` + `LearnTrack.css`):**
  renderiza uma lista ordenada de seções (`sections`) sem limitar a quantidade de
  seções nem de tarefas por seção (grade responsiva de sub-cards escuros à
  direita e cabeçalho/progresso da seção à esquerda). Suporta os estados de seção
  `current` (faixa destacada em `--selection`, expandida), `done` (faixa
  compacta recolhível via `<details>` quando `collapsible !== false`, expansível
  para refazer qualquer tarefa), `available` e `locked` (faixa discreta com
  `lockedReason`, sem exigir bloqueio em módulos que não o usam). Cada tarefa
  exibe título, metadado opcional (ex.: `1/3`, `✓`), estado (`current`,
  `done`, `available`, `locked`) e botão/CTA arredondado (`Button`).
  Contrato: `LearnTrackProps` (`ariaLabel?: string` padrão `"Trilha"`, `className?: string`,
  `sections: readonly LearnTrackSection[]`), `LearnTrackSection` (`id`, `title`,
  `subtitle?`, `progress?`, `status: "current" | "done" | "available" | "locked"`,
  `collapsible?`, `defaultOpen?`, `lockedReason?`, `tasks: readonly LearnTrackTask[]`),
  `LearnTrackTask` (`id`, `title`, `meta?`, `ctaLabel?`, `status`, `ariaLabel?`, `onSelect`).
  *Test:* `src/ui/learn/LearnTrack.test.tsx` (`renders arbitrary sections and task counts`, `collapses completed sections in details and expands on click`, `renders locked sections and disabled locked tasks`, `highlights current section and triggers task selection`).

- **AC-2 — Botões arredondados compartilhados (`src/ui/common/Button.tsx` + `Button.css`):**
  atualiza `Button` para o padrão visual arredondado recente (bordas em pílula /
  raio suave `999px`, estados `hover`, `focus-visible`, `active` e `disabled`, variante
  `primary` preenchida em `--accent` com texto `--bg` e `default` contornada em
  `--muted`/`--text`), usado no `LearnTrack` e no `TypingLearnScreen` no lugar
  dos botões quadrados antigos.
  *Test:* `src/ui/common/common.test.tsx` (`Button renders rounded pill styling tokens and disabled state`) e `tests/colors.test.ts`.

- **AC-3 — Trilha de digitação em `.screen.config` com `LearnTrack` e `Enter`:**
  a tela inicial do *Aprender* de digitação usa `.screen.config`, `GroupTabs`,
  subtítulo `.lead`, barra superior com seletor de layout (`ABNT2`/`US` em
  `Segmented`) e botão `Continuar` (`Button` primário), seguida pelo
  `LearnTrack` mapeando as unidades e lições do currículo (unidade atual
  expandida sem `<details>`, concluídas recolhíveis em `<details>`, futuras bloqueadas com
  `libera ao fechar a unidade N`, cada lição com `X/3` ou `✓`). Pressionar
  `Enter` fora de controles na trilha abre a próxima lição/estágio pendente.
  *Test:* `src/ui/TypingLearnScreen.test.tsx` (`path uses config layout with Segmented, LearnTrack, and lead subtitle`, `Enter opens next pending lesson from path`) e `src/ui/TypingLearnScreen.flow.test.tsx`.

- **AC-4 — Lição ativa em modo focado (`RoundBar`, sem `GroupTabs`, sem `LessonSteps`):**
  ao abrir uma lição, `GroupTabs` é ocultado para foco total (como em Vim, GDB,
  Shell e Regex). O topo exibe o título da lição, botão `Voltar à trilha`
  (arredondado, além de `Esc`), o seletor arredondado dos 3 estágios de T131
  (`1/3`, `2/3`, `3/3`) sem impor `LessonSteps` (`Entender → Ver → Praticar`), e
  `RoundBar` com métricas ao vivo (`estágio`, `precisão` e `tempo` quando o
  estágio tiver limite). Mantém foco imediato no teclado, dica de dedo e
  `VirtualKeyboard` centralizado.
  *Test:* `src/ui/TypingLearnScreen.test.tsx` (`hides GroupTabs while lesson is active`, `shows RoundBar live metrics and back button`, `stage 3 shows live tempo metric in RoundBar`).

- **AC-5 — Tela de resultado estruturada, `Refazer` sempre visível e `Enter`:**
  ao concluir um estágio, `GroupTabs` permanece oculto e o resultado é exibido em
  card estruturado alinhado ao `Result` do app: título `Aprovada` (`--correct`)
  ou `Reprovada` (`--wrong`), grade `<dl className="pairs">` com Precisão/Meta e
  (quando aplicável) PPM/Meta e Tempo/Limite, motivo de reprovação e teclas
  erradas. Botões arredondados:
  - **Aprovada:** `Próximo estágio` ou `Próxima lição` (primário, acionado por
    `Enter`), `Refazer` (sempre visível para rodar o mesmo estágio novamente) e
    `Voltar à trilha` (`Esc`).
  - **Reprovada:** `Tentar de novo` (primário, acionado por `Enter`) e
    `Voltar à trilha` (`Esc`).
  *Test:* `src/ui/TypingLearnScreen.test.tsx` (`approved result hides GroupTabs, uses pairs grid, offers Refazer, and Enter advances`, `failed result Enter retries`) e `src/ui/TypingLearnScreen.flow.test.tsx` (`Refazer restarts the same stage from an approved result`).

## Out of scope

- Alterações no currículo ou regras de aprovação ([[T131 Digitação - lições mais longas e graduais em três estágios]]).
- Migrar `VimScreen`, `GdbScreen`, `ShellScreen` e `RegexScreen` para `LearnTrack` (task futura usando o componente criado aqui).
- Novos treinos de posicionamento/isolamento de dedos ([[T134 Digitação - treinos de posicionamento e isolamento de dedos]]).

## Files owned

- `src/ui/common/Button.tsx` e `src/ui/common/Button.css`
- `src/ui/learn/LearnTrack.tsx`, `src/ui/learn/LearnTrack.css` e `src/ui/learn/LearnTrack.test.tsx`
- `src/ui/TypingLearnScreen.tsx` e `src/ui/TypingLearnScreen.css`
- `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [x] spec — `docs(T132): specify typing learn visual alignment and LearnTrack`
- [x] tests — `test(T132): add LearnTrack and typing learn alignment tests`
- [x] models — `feat(T132): define LearnTrack types and Button styles`
- [x] behaviour — `feat(T132): implement LearnTrack and align TypingLearnScreen`
- [x] quality — `chore(T132): clean up typing learn styles and run checks`
- [x] docs — `docs(T132): mark task ready for review`

## Log

- 2026-12-14 — task criada; aguardando `/grill-me` para fechar decisões de design.
- 2026-12-14 — `/grill-me` concluído: definido componente genérico `LearnTrack` (faixas horizontais + grade de sub-cards escuros sem limite de tarefas), atualização do `Button` arredondado, foco total na lição com `RoundBar` (sem `GroupTabs` nem `LessonSteps`), resultado com `<dl className="pairs">`, botão `Refazer` sempre visível e atalho `Enter`. Criada também [[T134 Digitação - treinos de posicionamento e isolamento de dedos]].
- 2026-12-14 — implementado `LearnTrack` (`src/ui/learn/LearnTrack.tsx`, `LearnTrack.css`), modernizado `Button` (`src/ui/common/Button.css`) com tokens Kanagawa Dragon e alinhado `TypingLearnScreen` (`.screen.config` com `Segmented` e `Enter`, lição focada com `RoundBar` sem `GroupTabs`, resultado com `<dl className="pairs">` e `Refazer`). Cobertura direcionada em `LearnTrack.tsx`, `Button.tsx` e `TypingLearnScreen.tsx`: 100% linhas/statements/funções, 98,15% branches. `npm run check` verde (406 arquivos, 6969 testes passando).
- 2026-12-14 — Manual checks: revisar visualmente `LearnTrack`, lição ativa com `RoundBar` e card de resultado com botões arredondados no navegador (desktop e largura estreita) e rodar `npx playwright test tests/e2e/typing-learn.spec.ts` fora do sandbox (binário do Chromium não montado no cache do sandbox).
