---
id: T90
title: Telas - Vim, GDB, Shell e Regex no padrão novo
status: todo
wave: 0
branch: task/T90-code-drills-config
depends_on: [T87]
adrs: []
tags: [task]
---

# T90 Telas - Vim, GDB, Shell e Regex no padrão novo

## Goal

Os treinos de Vim, GDB, Shell e Regex seguem o padrão da T87, e nenhuma
caixa em estilo `[x]` resta no app.

## Pedido do dono (2026-12-04)

- Os problemas das telas de Cálculo valem também para as de Código.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Vim (Movimento, Edição), GDB (Comandos, Saída), Shell
  (Comandos) e Regex (Prática) têm a página de configuração e a página só
  da rodada, com o fluxo, os blocos e os controles da T87.
- **AC-2**: os tipos viram cartões marcáveis numa seção recolhida, com a
  contagem no título ("12 de 18 marcados"). Recolhida, a Configuração cabe
  em 1280×720; aberta, a página pode rolar.
- **AC-3**: em Vim Movimento e Edição, "Comandos deste nível" fica só na
  página de configuração, num bloco entre Configuração e Desempenho.
- **AC-4**: em Aprender (Vim, GDB, Shell, Regex), a lista de unidades ganha
  bloco, centramento e itens com cara de clicáveis; a lição não muda.
- **AC-5**: em Maratona (Ler o erro, Caça ao WA, Placar, Guia), no Diário e
  nas linhas marcáveis do Regex, a caixa `[x]` vira o controle novo; o CSS
  `[x]` é apagado. Sem rolagem horizontal em 390 px.

## Decisões do dono (2026-12-04)

- Todo treino cronometrado do grupo Código vira duas páginas.
- Tipos recolhidos, com contagem.
- "Comandos deste nível" só na configuração.
- Aprender: só a lista de unidades.
- Fora do grupo Código, só a troca das caixas.

## Out of scope

- Redesenho das telas de Maratona e do Diário, o conteúdo das aulas e as
  teclas dos treinos de Vim.

## Files owned

- `src/ui/VimScreen.tsx`, `src/ui/vim/`, `src/ui/gdb/`,
  `src/ui/shell-drill/`, `src/ui/regex/`, `src/ui/common/`,
  `src/ui/app.css`, `tests/`
- Só a troca das caixas: `src/ui/CompileScreen.tsx`,
  `src/ui/WaScreen.tsx`, `src/ui/IcpcScreen.tsx`,
  `src/ui/GuideScreen.tsx`, `src/ui/DailyScreen.tsx`

## Subtasks (one commit each)

- [ ] spec — `docs(T90): …`
- [ ] tests — `test(T90): …`
- [ ] models — `feat(T90): …`
- [ ] behaviour — `feat(T90): …`
- [ ] quality — `chore(T90): …`
- [ ] docs — `docs(T90): …`

## Log

- 2026-12-04: nota criada na divisão da T87.
