---
id: T85
title: Telas - rodada e resultado centralizados
status: ready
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

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: na rodada de cálculo, o conjunto (tempo e acertos, questão,
  campo) fica centrado na horizontal e na vertical, com tempo e acertos
  próximos da questão. *Teste:* e2e medindo os retângulos em 1280×720 e
  1600×1000.
- **AC-2**: as demais rodadas (digitação, GDB, Shell, Regex, Maratona,
  Vim) ficam centradas na horizontal; as de bloco largo (código, buffer do
  Vim, saída do GDB) mantêm o texto alinhado à esquerda dentro do bloco.
- **AC-3**: em 390 px não há rolagem horizontal, e o campo continua
  visível com o teclado do celular.
- **AC-4**: uma questão longa quebra de linha sem sair da janela.
- **AC-5**: a tela de resultado, em todos os treinos, fica centrada na
  horizontal: placar, vereditos, tabelas e botões num bloco só no meio da
  janela. Tabelas e código mantêm o alinhamento interno à esquerda.
  *Teste:* e2e medindo os retângulos em 1280×720 e 1600×1000.

## A resolver no spec

- Se a T84 (sem barra inferior nem caminho no topo) vier antes, centrar
  já na janela que sobra.

## Out of scope

- Telas de configuração (T86 e T87) e de consulta.

## Files owned

- `src/ui/app.css`, `src/ui/shell/RoundBar.tsx`, as telas de rodada e de
  resultado em `src/ui/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T85): …`
- [ ] tests — `test(T85): …`
- [ ] models — `feat(T85): …`
- [ ] behaviour — `feat(T85): …`
- [ ] quality — `chore(T85): …`
- [ ] docs — `docs(T85): …`

## Log

- 2026-12-04: nota criada a pedido do dono. O protótipo aprovado já
  mostrava a rodada centrada; a T76 e a T80 não tinham um critério que
  exigisse isso.
- 2026-12-04: o dono incluiu a tela de resultado no pedido.
