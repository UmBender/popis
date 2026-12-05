---
id: T85
title: Telas - rodada e resultado centralizados
status: review
wave: 0
branch: task/T85-centered-screens
depends_on: [T76, T80]
adrs: []
tags: [task]
---

# T85 Telas - rodada e resultado centralizados

## Goal

Durante a rodada, a questão, o campo de resposta, o tempo e os acertos
ficam juntos no centro da janela, como no protótipo aprovado
`docs/proposals/telas/b/treino.html`. A tela de resultado, no fim da
rodada, também fica centrada.

## Pedido do dono (2026-12-04)

- "A tela de cálculo ficou no canto da tela, isso ficou ruim, coloque
  centralizado na tela." A ideia da reformulação era deixar a interface
  mais bonita e utilizável.
- "A tela dos resultados também está no canto dessa forma esquisita."

## O que está hoje

Visto numa janela de 1600×1000: a rodada ocupa o canto superior esquerdo.
`.shell-main > .screen` limita a largura a `80ch` sem centrar, `.game` não
centra o conteúdo, e a barra da rodada espalha tempo e acertos pelas
pontas desse bloco. O `.stage` do protótipo centra tudo nos dois eixos.

## Spec

A T84 veio antes (ramo base `task/T84-remove-vim-navigation`), sem barra
inferior nem caminho no topo; portanto toda a centralização é feita em
`.shell-main` (a área restante abaixo de `.shell-bar`, que ocupa a largura
total da janela sempre que a árvore lateral está oculta).

- **AC-1**: na rodada de cálculo (`.screen.game`), o conjunto (`RoundBar`
  com `tempo` e `acertos`, questão, campo de resposta e a dica discreta de
  saída) fica centrado na horizontal e na vertical dentro de `.shell-main`
  em desktop (`1280×720` e `1600×1000`), com `tempo` e `acertos` próximos
  entre si e próximos da questão (sem serem empurrados para as pontas de
  `80ch` nem para o topo enquanto a questão fica no meio). Quando o
  conteúdo ultrapassar a altura disponível, o bloco não corta o topo.
  - Teste: `tests/e2e/centered-screens.spec.ts` —
    `"calculation round is centered horizontally and vertically at 1280x720 and 1600x1000 with metrics near prompt"`
- **AC-2**: as demais rodadas (digitação: Código, Texto, Pontos fracos;
  GDB: Comandos, Saída; Shell: Comandos; Regex: Prática; Maratona: Ler o
  erro, Caça ao WA, STL, Placar; Vim: Movimento, Edição) ficam centradas
  na horizontal dentro de `.shell-main`; as de bloco largo (código em
  digitação, buffer do Vim, saída do GDB, terminal do Shell, linhas do
  Regex, código da Maratona) mantêm o texto alinhado à esquerda dentro do
  bloco.
  - Teste: `tests/e2e/centered-screens.spec.ts` —
    `"other round screens are centered horizontally while keeping wide code and output blocks left-aligned"`
- **AC-3**: em `390 px` não há rolagem horizontal (`scrollWidth <= clientWidth`),
  e na rodada de cálculo a questão, o campo de resposta e eventuais opções
  permanecem na metade superior da tela (acima do teclado do celular).
  - Testes:
    - `tests/e2e/centered-screens.spec.ts` —
      `"calculation and other rounds have no horizontal scroll at 390px and keep input in top half"`
    - `tests/e2e/mobile.spec.ts` —
      `"every mode fits a phone in config, game and results"`,
      `"text typing fits a phone"`
    - `tests/e2e/coherence.spec.ts` —
      `"mobile game stacks prompt above answer box"`
- **AC-4**: uma questão longa quebra de linha dentro do bloco sem sair da
  janela nem gerar rolagem horizontal em `1280×720` e em `390 px` (blocos
  `.prompt.code` mantêm `white-space: pre`, `text-align: left` e
  `overflow-x: auto`).
  - Testes:
    - `tests/e2e/centered-screens.spec.ts` —
      `"long calculation prompt wraps within viewport without horizontal overflow at 1280x720 and 390px"`
    - `tests/e2e/sums.spec.ts` —
      `"loop code keeps its lines and indentation in the real app"`
- **AC-5**: a tela de resultado, em todos os treinos (`ResultsScreen` em
  cálculo e `<Result>` nas demais telas de rodada), fica centrada na
  horizontal dentro de `.shell-main` em `1280×720` e `1600×1000`: placar,
  vereditos, tabelas e botões num bloco só no meio da janela (em cálculo,
  com a árvore oculta, no meio da largura total da janela). Tabelas e
  blocos de código/saída mantêm o alinhamento interno à esquerda.
  - Testes:
    - `tests/e2e/centered-screens.spec.ts` —
      `"calculation results screen is centered horizontally at 1280x720 and 1600x1000 with left-aligned tables"`,
      `"drill results screens are centered horizontally within main area with left-aligned tables and code"`

## Contratos (modelos e layout)

Não há novos tipos, interfaces ou assinaturas TypeScript: a tarefa é pura
de CSS em `src/ui/app.css`, usando os elementos e `data-testid` já
existentes (`RoundBar`, `GameScreen`, `ResultsScreen`, `Result`, `Shell` e
telas de treino). O passo 4 (`models`) não produz nada e é pulado.

Regras em `src/ui/app.css`:

1. **Centralização horizontal de rodadas e resultados** (mantendo telas de
   configuração e consulta inalteradas, fora do escopo):
   - `.shell-main > :is(.game, .results, .typing, .text-typing, .weak-typing, .vim, .gdb, .shell-drill, .regex, .compile, .wa, .stl, .icpc)`
     recebe `margin-inline: auto;` (mantendo `max-width: 80ch` e `120ch`
     em `.vim-edit`).
   - `.round-exit-hint` recebe `width: 100%; max-width: 80ch; margin-inline: auto;`
     (e `.vim-edit + .round-exit-hint { max-width: 120ch; }`).
2. **Centralização vertical e horizontal da rodada de cálculo em desktop**
   (`@media screen and (min-width: 48.0625rem)`):
   - `.shell-main:has(> .game)` usa `display: flex; flex-direction: column;`.
   - `.shell-main > .screen.game` usa `min-height: 0; flex-shrink: 0; margin: auto auto 0; align-items: center; text-align: center;`
     (e `:last-child { margin-bottom: auto; }` quando não há dica de saída).
   - `.shell-main > .screen.game + .round-exit-hint` usa
     `flex-shrink: 0; margin: var(--space-3) auto auto; text-align: center;`.
   - Usar `margin-block: auto` em flex garante centralização sem cortar o
     topo em caso de overflow.
3. **Bloco interno de `.game` e quebra de linha**:
   - `.game .round-bar`: `justify-content: center; gap: var(--space-3) var(--space-5); margin-bottom: 0;`.
   - `.game .problem`: `justify-content: center; max-width: 100%; padding: var(--space-2) 0;`.
   - `.game .problem .prompt`: `min-width: 0; max-width: 100%; overflow-wrap: anywhere;`
     (`.prompt.code` preserva `text-align: left; white-space: pre; overflow-x: auto;`).
   - `.game .choices`: `justify-content: center; max-width: 100%;`.
4. **Celular (`@media (max-width: 48rem)`)**:
   - `.game` mantém `min-height: 0; margin: 0 auto; align-items: center; text-align: center;`
     para permanecer na metade superior acima do teclado virtual.
   - `.game .problem` mantém `flex-direction: column; align-items: center; gap: var(--space-2); padding: var(--space-2) 0;`.
5. **Blocos largos e tabelas**:
   - Telas além de `.game` não recebem `text-align: center`, preservando o
     alinhamento interno à esquerda em código, buffers do Vim, saída do GDB,
     terminal do Shell, Regex, Maratona e tabelas de resultados.

## Out of scope

- Telas de configuração (T86 e T87) e de consulta.

## Files owned

- `src/ui/app.css`
- `tests/e2e/centered-screens.spec.ts`
- `docs/tasks/T85 Telas - rodada e resultado centralizados.md`
- (Disponíveis caso precisem de ajuste mínimo sem alterar contratos:
  `src/ui/shell/RoundBar.tsx` e as telas de rodada e resultado em `src/ui/`.)

## Subtasks (one commit each)

- [x] spec — `docs(T85): specify centered screens acceptance criteria`
- [x] tests — `test(T85): add failing e2e tests for centered round and result screens`
- [x] models — *(pulado: alteração apenas de CSS em `src/ui/app.css`, sem novos tipos ou assinaturas)*
- [x] behaviour — `feat(T85): center round and result screens`
- [x] quality — `chore(T85): pass lint, format and coverage ratchet`
- [x] docs — `docs(T85): record centered screens log`

## Log

- 2026-12-04: nota criada a pedido do dono. O protótipo aprovado já
  mostrava a rodada centrada; a T76 e a T80 não tinham um critério que
  exigisse isso.
- 2026-12-04: o dono incluiu a tela de resultado no pedido.
- 2026-12-04: spec fechado em cima da base `task/T84-remove-vim-navigation`.
  Sem modelos novos (passo 4 pulado). Tests e2e especificados em
  `tests/e2e/centered-screens.spec.ts`.
- 2026-12-05 — TEST REPAIR: `centered-screens.spec.ts` ("calculation round is centered horizontally and vertically..."), `<input autoFocus>` em `GameScreen` rola `.shell-main` para baixo numa janela de `1280×220` (`scrollTop = 350`), mas o teste assumia `scrollTop === 0` para verificar que o CSS não corta o topo; AC-1 exige apenas que o bloco não corte o topo quando o conteúdo ultrapassa a altura disponível, então o teste agora zera `el.scrollTop = 0` antes de medir `barBox.y >= mainBox.y`.
- 2026-12-05: centralização das telas de rodada e resultado implementada em `src/ui/app.css` conforme os contratos (passo 4 pulado por não haver modelos novos). `npm run check` (298 arquivos, 5813 testes), `npm run coverage` e `npm run test:e2e` (99 testes) verdes.
- Manual checks: conferir visualmente a centralização da rodada de cálculo e das telas de resultado em desktop (`1280×720` / `1600×1000`) e celular (`390 px`).
