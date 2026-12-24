---
title: Mapa das telas
tags: [architecture, ui]
---

# Mapa das telas

Nota viva: uma linha por item do menu (`SECTIONS` em
`src/ui/shell/sections.ts`). `tests/ui-proposal.test.ts` falha se um item
novo não entrar aqui. As capturas saem de `npm run screenshots`
(`scripts/screenshots.mjs`), em desktop (1440×900) e celular (390×844), e
ficam em `docs/attachments/telas/<data>/`. O diagnóstico e a proposta de
reformulação estão em [[Reformulação das telas]].

Legenda dos estados: *menu* é a tela do item antes de começar (configuração
ou lista), *jogo* é a rodada, *resultado* é o fim da rodada, *Aprender* é o
fluxo de aula. Itens sem captura de celular não aparecem em tela de toque
(`Toque` = `não`).

## Telas

| Item | Pasta | Componente | Estados | Toque | Captura |
|------|-------|------------|---------|-------|---------|
| `daily` | Hoje | `DailyScreen` | menu (plano do dia), jogo (bloco em curso), resultado | sim | [desktop](../attachments/telas/2026-12-02/daily-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/daily-menu-mobile.png) |
| `arithmetic` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/arithmetic-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/arithmetic-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/arithmetic-menu-mobile.png) |
| `algebra` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/algebra-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/algebra-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/algebra-menu-mobile.png) |
| `factoring` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/factoring-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/factoring-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/factoring-menu-mobile.png) |
| `sums` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/sums-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/sums-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/sums-menu-mobile.png) |
| `division` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/division-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/division-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/division-menu-mobile.png) |
| `estimation` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/estimation-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/estimation-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/estimation-menu-mobile.png) |
| `primes` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/primes-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/primes-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/primes-menu-mobile.png) |
| `absolute` | Cálculo | `ConfigScreen` + `GameScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-23/absolute-menu-desktop.png) · [jogo](../attachments/telas/2026-12-23/absolute-jogo-desktop.png) · [celular](../attachments/telas/2026-12-23/absolute-menu-mobile.png) |
| `review` | Hoje | `ConfigScreen` + `GameScreen` | menu (lista de cartões vencidos), jogo (Acertei/Errei), resultado | sim | [desktop](../attachments/telas/2026-12-02/review-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/review-menu-mobile.png) |
| `data` | Hoje | `DataPanel` | exportar, importar, perfil | sim | [desktop](../attachments/telas/2026-12-02/data-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/data-menu-mobile.png) |
| `progress` | Hoje | `ProgressScreen` | menu (gráficos e seletores) | sim | [desktop](../attachments/telas/2026-12-02/progress-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/progress-menu-mobile.png) |
| `typing` | Digitação | `TypingScreen` | menu, jogo, resultado | não | [desktop](../attachments/telas/2026-12-02/typing-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/typing-jogo-desktop.png) |
| `text` | Digitação | `TextTypingScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/text-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/text-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/text-menu-mobile.png) |
| `typing-weak` | Digitação | `WeakTypingScreen` | menu (pontos fracos), jogo | não | [desktop](../attachments/telas/2026-12-02/typing-weak-menu-desktop.png) |
| `notebook` | Digitação | `NotebookTypingScreen` | menu (lista de templates), jogo, resultado | não | [desktop](../attachments/telas/2026-12-02/notebook-menu-desktop.png) |
| `typing-learn` | Digitação | `TypingLearnScreen` | trilha de unidades, lição com teclado virtual, resultado | não | [desktop](../attachments/telas/2026-12-02/typing-learn-menu-desktop.png) · [protótipo](../proposals/telas/b/trilha-digitacao.html) |
| `vim-learn` | Vim | `VimScreen` (Aprender) | Aprender: lista de lições, exemplo, exercício | sim | [desktop](../attachments/telas/2026-12-02/vim-learn-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/vim-learn-menu-mobile.png) |
| `vim-motion` | Vim | `VimScreen` | menu, jogo, resultado | não | [desktop](../attachments/telas/2026-12-02/vim-motion-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/vim-motion-jogo-desktop.png) |
| `vim-edit` | Vim | `VimScreen` | menu, jogo, resultado | não | [desktop](../attachments/telas/2026-12-02/vim-edit-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/vim-edit-jogo-desktop.png) |
| `gdb-learn` | GDB | `GdbScreen` (Aprender) | Aprender: lista de lições, exemplo, exercício | sim | [desktop](../attachments/telas/2026-12-02/gdb-learn-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/gdb-learn-menu-mobile.png) |
| `gdb-commands` | GDB | `GdbScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/gdb-commands-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/gdb-commands-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/gdb-commands-menu-mobile.png) |
| `gdb-output` | GDB | `GdbScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/gdb-output-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/gdb-output-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/gdb-output-menu-mobile.png) |
| `gdb-session` | GDB | `GdbScreen` (Sessão) | menu | sim | [desktop](../attachments/telas/2026-12-02/gdb-session-menu-desktop.png) |
| `shell-learn` | Shell | `ShellScreen` (Aprender) | Aprender: lista de lições, exemplo, exercício | sim | [desktop](../attachments/telas/2026-12-02/shell-learn-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/shell-learn-menu-mobile.png) |
| `shell-commands` | Shell | `ShellScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/shell-commands-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/shell-commands-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/shell-commands-menu-mobile.png) |
| `regex-learn` | Regex | `RegexScreen` (Aprender) | Aprender: lista de lições, exemplo, exercício | sim | [desktop](../attachments/telas/2026-12-02/regex-learn-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/regex-learn-menu-mobile.png) |
| `regex-practice` | Regex | `RegexScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/regex-practice-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/regex-practice-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/regex-practice-menu-mobile.png) |
| `compile-read` | Maratona | `CompileScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/compile-read-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/compile-read-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/compile-read-menu-mobile.png) |
| `wa-hunt` | Maratona | `WaScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/wa-hunt-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/wa-hunt-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/wa-hunt-menu-mobile.png) |
| `stl` | Maratona | `StlScreen` | menu, jogo, resultado | sim | [desktop](../attachments/telas/2026-12-02/stl-menu-desktop.png) · [jogo](../attachments/telas/2026-12-02/stl-jogo-desktop.png) · [celular](../attachments/telas/2026-12-02/stl-menu-mobile.png) |
| `icpc` | Maratona | `IcpcScreen` | menu (placar), simulação, resultado | sim | [desktop](../attachments/telas/2026-12-02/icpc-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/icpc-menu-mobile.png) |
| `guide` | Maratona | `GuideScreen` | menu (trilha de estudo) | sim | [desktop](../attachments/telas/2026-12-02/guide-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/guide-menu-mobile.png) |
| `ref-cpp` | Referência | `RefScreen` | menu (busca e verbetes) | sim | [desktop](../attachments/telas/2026-12-02/ref-cpp-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/ref-cpp-menu-mobile.png) |
| `ref-py` | Referência | `RefScreen` | menu (busca e verbetes) | sim | [desktop](../attachments/telas/2026-12-02/ref-py-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/ref-py-menu-mobile.png) |
| `ref-lib` | Referência | `LibraryScreen` | menu (tópicos, busca e verbetes) | sim | [desktop](../attachments/telas/2026-12-19/ref-lib-menu-desktop.png) · [celular](../attachments/telas/2026-12-19/ref-lib-menu-mobile.png) |
| `contests` | Agenda | `ContestsScreen` | menu (lista de contests) | sim | [desktop](../attachments/telas/2026-12-02/contests-menu-desktop.png) · [celular](../attachments/telas/2026-12-02/contests-menu-mobile.png) |

Captura da abertura do app (a tela que a pessoa vê ao carregar):
[desktop](../attachments/telas/2026-12-02/inicio-menu-desktop.png) ·
[celular](../attachments/telas/2026-12-02/inicio-menu-mobile.png).

## Componentes comuns

Já existem e são o ponto de partida da reformulação:

- **Janela de editor com menu recolhível** (`ADR-T18-1`):
  `src/ui/shell/Shell.tsx`, com a barra de status (`mode`, `hints`) e a
  árvore de pastas. Todas as telas moram nele; `Brand` aparece à direita
  fora da rodada.
- **Teclas e componentes comuns de treino** (`ADR-T19-1`):
  `src/ui/keys.ts` (`MENU_HINTS`, `ROUND_HINTS`, `VIM_ROUND_HINTS`,
  `matchTrainingKey`), `src/ui/shell/RoundBar.tsx` (tempo e acertos) e
  `src/ui/shell/Result.tsx`, `History.tsx` e `panel.tsx`.

| Componente | Usado por | Reimplementado em |
|------------|-----------|-------------------|
| `RoundBar` (tempo e acertos) | 14 arquivos de `src/ui`: `GameScreen`, `TypingScreen`, `TextTypingScreen`, `WeakTypingScreen`, `CompileScreen`, `WaScreen`, `StlScreen`, `IcpcScreen`, `VimScreen` e os drills de Vim, GDB, Shell e Regex | o laço de `setInterval` do timer é repetido em cada tela (ver *Diagnóstico*) |
| `ConfigScreen` | os modos de questão (de `arithmetic` a `review`) | configuração própria em `TypingScreen`, `TextTypingScreen` e `ProgressScreen` |
| `Result`/`ResultsScreen` | modos de questão | resultados próprios nos drills de Vim, GDB, Shell, Regex e na Maratona |
| `LearnDrill` | um por família: `vim/`, `gdb/`, `shell-drill/`, `regex/` | quatro cópias da mesma ideia (lista de lições, exemplo, exercício) |

A contagem atual e o plano de unificação estão em
[[Reformulação das telas]] (*Diagnóstico*, ideias de sistema de design e
de aulas).
