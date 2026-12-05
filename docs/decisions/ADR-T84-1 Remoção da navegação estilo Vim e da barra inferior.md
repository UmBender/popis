---
id: ADR-T84-1
title: Remoção da navegação estilo Vim e da barra inferior
status: accepted
kind: decision
date: 2026-12-04
task: T84
builds_on: [ADR-T74-1, ADR-T76-1]
amends: [ADR-T18-1, ADR-T19-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T84-1 Remoção da navegação estilo Vim e da barra inferior

## Context

O aplicativo foi desenhado originalmente (ADR-T18-1, ADR-T19-1) como uma
janela de editor com barra de caminho (`popis/<pasta>/<item>`), barra
inferior no estilo do Neovim (`NORMAL`/`JOGANDO`/`RESULTADO` e lista de
teclas), numeração `1–9` nos itens do menu e atalhos de janela (`j/k`,
setas, `h/l`, `1–9`, `m`, `?` com janela de ajuda e `r` no resultado). Na
prática, o popis funciona como um site pequeno com poucos itens, e esses
atalhos e ornamentos de editor atrapalham mais do que ajudam. O dono pediu
a remoção da navegação estilo Vim e da barra inferior, mantendo apenas os
atalhos úteis de rodada (`Enter`, `Esc`, `Ctrl+Enter`, `Ctrl+Shift+Enter`)
e todas as teclas próprias dos treinos (Vim, GDB, Shell, Regex, Referência
e escolhas internas de Maratona).

## Decision

1. **Menu sem números nem atalhos de janela** (`src/ui/shell/sections.ts`,
   `src/ui/shell/Shell.tsx`):
   - `TreeItem` deixa de ter `shortcut`, e `SHORTCUTS` / `itemByShortcut`
     são removidos. Nenhum item do menu exibe `<kbd>` numérico ao lado
     (apenas o contador `tree-review-count` de `Revisar` permanece).
   - O ouvinte de teclado de `Shell` remove `j/k`, `ArrowDown/ArrowUp`,
     `h/l`, `ArrowLeft/ArrowRight`, `1–9`, `m` e `?`, bem como o estado e
     o diálogo `Help` (`Atalhos`).
   - Os rádios do menu deixam de compartilhar `name="shell-item"` para que
     `Tab` e `Shift+Tab` alcancem cada item dentro do grupo aberto; `Enter`
     em um rádio focado escolhe o item (`onPick`) em vez de iniciar a
     rodada, e `Espaço` segue o clique nativo. `trapTab` e o foco inicial
     da gaveta ignoram elementos dentro de grupos fechados (`[inert]`).
2. **Topo simples e remoção da barra inferior** (`src/ui/shell/Shell.tsx`,
   `src/ui/App.tsx`, `src/ui/app.css`):
   - `header.shell-bar` exibe apenas o botão do menu `☰` (quando o menu
     existe), o link `popis` para o início e `.shell-right`, sem a barra
     de caminho `popis/<pasta>/<item>` (`path` / `shell-path`).
   - `footer.shell-status` (`NORMAL`/`JOGANDO`/`RESULTADO`, `StatusMode` e
     hints) é removido; `.shell` passa a ter duas linhas (`auto 1fr`).
   - Os estilos da janela modal de lição do Vim passam de `.shell-help`
     para `.vim-lesson-modal` em `src/ui/vim/Preview.tsx` e `src/ui/app.css`.
3. **Dica discreta de saída na rodada** (`src/ui/keys.ts`,
   `src/ui/shell/Shell.tsx`, `src/ui/App.tsx`):
   - `MENU_HINTS`, `RESULT_HINTS` e `HELP_HINTS` são removidos; `keys.ts`
     passa a exportar `ROUND_EXIT_HINT = ["Esc", "para sair"]` e
     `VIM_EXIT_HINT = [":q", "para sair"]`.
   - `Shell` recebe `exitHint?: Hint | null` e exibe
     `<p className="round-exit-hint muted" data-testid="round-exit-hint">`
     abaixo do conteúdo da rodada enquanto ela está em andamento.
4. **Botão Revisar erros no resultado** (`src/ui/ResultsScreen.tsx`,
   `src/ui/App.tsx`):
   - O atalho `r` em `onResultKey` é removido; `ResultsScreen` recebe
     `onReview?: () => void` e exibe o botão **Revisar erros** ao lado de
     **Configurar** (com `flex-wrap: wrap` em `.actions`).
5. **Preservação dos atalhos de rodada e conteúdo dos treinos**:
   - Permanecem `Enter` (começar no início/configuração, jogar de novo no
     resultado), `Esc` (sair da rodada, fechar gaveta, voltar de item não
     modo para o último modo, voltar do resultado ao menu, limpar busca na
     Referência), `Ctrl+Enter` (pular), `Ctrl+Shift+Enter` (recomeçar), `/`
     (buscar na Referência) e todas as teclas internas dos treinos.

## Alternatives considered

- **Manter `name="shell-item"` nos rádios** — faria `Tab` pular todos os
  outros itens do grupo aberto direto para fora da lista, impedindo escolher
  itens só com `Tab` + `Enter`/`Espaço` sem setas.
- **Colocar a dica de saída em cada tela de treino** — duplicaria marcação
  em catorze componentes; renderizá-la em `Shell` via `exitHint` mantém um
  único ponto consistente com o estado `running`/`game` já usado em `App`.

## Consequences

- O aplicativo navega como um site comum (clique, toque e `Tab` com
  `Enter`/`Espaço`), sem conflitos com atalhos globais de letras ou dígitos.
- Testes e seletores que dependiam de `shell-path`, `shell-status` ou dos
  atalhos removidos passam a usar títulos (`heading`), estado dos rádios e
  `round-exit-hint`.
- A regra de regressão da T75 passa a medir o botão `Ver agenda` contra a
  borda inferior da janela (`720 px`), já que a barra inferior deixou de
  existir.

## Rollback plan

Reverter os commits da `T84` e registrar um ADR `kind: rollback`
apontando para `ADR-T84-1`.
