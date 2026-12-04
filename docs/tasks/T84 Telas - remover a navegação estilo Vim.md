---
id: T84
title: Telas - remover a navegação estilo Vim
status: ready
wave: 0
branch: task/T84-remove-vim-navigation
depends_on: [T79, T82]
adrs: []
tags: [task]
---

# T84 Telas - remover a navegação estilo Vim

## Goal

O app se usa como um site comum: menu por clique e Tab, sem atalhos de
navegação nem aparência de editor. O popis é pequeno e não precisa disso.

## Pedido do dono (2026-12-04)

- Remover a numeração do menu.
- Remover toda a navegação "estilo Vim": "ninguém vai utilizar isso".

## Decisões do dono (2026-12-04)

- Saem `j/k`, as setas como atalho de janela, `h/l`, os dígitos 1–9 (e os
  números ao lado dos itens), `m`, `?` e a janela de ajuda.
- Ficam Enter (começar, jogar de novo), Esc (sair), Ctrl+Enter (pular) e
  Ctrl+Shift+Enter (recomeçar).
- Saem a barra inferior (modo `NORMAL`/`JOGANDO`/`RESULTADO` e lista de
  teclas) e o caminho `popis/<pasta>/<item>` no topo. O topo mostra `popis`
  (link para o início) e o botão do menu. Na rodada, uma dica discreta de
  que Esc sai.
- Os treinos de Vim não mudam: as teclas deles, inclusive `:q` e Ctrl+P,
  são o conteúdo treinado.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: nenhum item do menu mostra número, e dígitos, `j/k`, `h/l`,
  `m` e `?` não fazem nada fora dos treinos. O menu abre, recolhe e escolhe
  por clique, toque e Tab com Enter/Espaço.
- **AC-2**: Enter, Esc, Ctrl+Enter e Ctrl+Shift+Enter continuam como hoje.
  No resultado sai o atalho `r`, que hoje é o único caminho para "revisar
  erros" nessa tela: ela ganha um botão **Revisar erros** no lugar dele.
- **AC-3**: não há barra inferior nem caminho no topo; durante a rodada
  aparece a dica de saída (nos treinos de Vim, a de `:q`).
- **AC-4**: nenhum texto da interface cita um atalho removido.

## A resolver no spec

- ADR novo que altera o ADR-T18-1 e o ADR-T19-1; atualizar
  `docs/architecture/Shell.md` e a skill `run-popis`.
- Muitos testes usam `shell-path`, `shell-status` e os atalhos. Eles
  mudam só no caminho e nos seletores; casos que provam um atalho removido
  deixam de valer por decisão do dono, e o *Log* lista cada um.
- `tests/regressions/` e os `regression-*.spec.ts` não são apagados nem
  afrouxados. O da T75 mede contra a barra inferior: migrar o limite para
  a borda de baixo da janela.
- O `/` que foca a busca nas telas de Referência não é navegação do Vim:
  fica, a menos que o dono diga o contrário.

## Out of scope

- As teclas dos treinos (Vim, GDB, Shell, Regex e as respostas dos demais).

## Files owned

- `src/ui/`, `tests/`, `docs/`, `.claude/skills/run-popis/`

## Subtasks (one commit each)

- [ ] spec — `docs(T84): …`
- [ ] tests — `test(T84): …`
- [ ] models — `feat(T84): …`
- [ ] behaviour — `feat(T84): …`
- [ ] quality — `chore(T84): …`
- [ ] docs — `docs(T84): …`

## Log

- 2026-12-04: nota criada a pedido do dono, depois de integrar T77–T80.
- 2026-12-04: corrigido o AC-2. A `ResultsScreen` não tem botão de
  revisar erros, só o atalho.
