---
id: T132
title: Digitação - alinhar estética do Aprender aos outros módulos
status: todo
branch: task/T132-typing-learn-ui-alignment
depends_on: [T117]
adrs: []
tags: [task]
---

# T132 Digitação - alinhar estética do Aprender aos outros módulos

## Goal

Alinhar a estética, hierarquia visual e padrões de componente do *Aprender* de
digitação (`TypingLearnScreen`) aos demais módulos *Aprender* do app (Vim, GDB,
Shell e Regex), mantendo a ergonomia própria do treino de digitação (teclado
virtual, foco imediato no teclado e fluxo rápido sem cliques desnecessários).

## Spec

> [!NOTE]
> Task reservada para sessão de `/grill-me` antes de fechar o spec e iniciar a
> implementação (depois de [[T130 Digitação - acesso às lições anteriores na trilha]]
> e [[T131 Digitação - lições mais longas e graduais em três estágios]]).

Pontos a alinhar no grill:

- Comparar `TypingLearnScreen` com `VimScreen`, `GdbScreen`, `ShellScreen` e
  `RegexScreen` (cabeçalhos, cards, estados de conclusão, tela de resultado com
  `Result`, barra de rodada).
- Decidir o que faz sentido adotar de `LessonSteps` (`src/ui/learn/LessonSteps.tsx`)
  e o que deve permanecer específico da digitação para não criar atrito.
- Revisar `src/ui/TypingLearnScreen.css` para reaproveitar os estilos comuns do
  design system (`docs/architecture/Telas.md` e `Theme.md`).

## Out of scope

- Alterações no currículo ou regras de aprovação ([[T131 Digitação - lições mais longas e graduais em três estágios]]).

## Files owned

- `src/ui/TypingLearnScreen.tsx`
- `src/ui/TypingLearnScreen.css`
- `src/ui/TypingLearnScreen.test.tsx` e `src/ui/TypingLearnScreen.flow.test.tsx`

## Subtasks (one commit each)

- [ ] spec — `docs(T132): specify typing learn visual alignment`
- [ ] tests — `test(T132): update typing learn UI tests`
- [ ] behaviour — `feat(T132): align typing learn screen with other learn screens`
- [ ] quality — `chore(T132): clean up typing learn styles`
- [ ] docs — `docs(T132): mark task ready for review`

## Log

- 2026-12-14 — task criada; aguardando `/grill-me` para fechar decisões de design.
