---
id: T83
title: Contests - cartões na tela inicial e cores por site
status: dropped
wave: 0
branch: task/T83-contest-cards
depends_on: [T75, T80]
adrs: []
tags: [task]
---

# T83 Contests - cartões na tela inicial e cores por site

## Goal

Em "Próximos contests", na tela inicial, cada contest é um cartão próprio,
legível de relance, com a mesma cor por site da tela Contests. O LeetCode
passa a ser vermelho nas duas telas, para não se confundir com o CodeChef.

## Pedido do dono (2026-12-04)

- A lista atual é pouco legível, "parece tudo junto": usar cartões.
- Usar na tela inicial o esquema de cores por site da tela Contests.
- Trocar só a cor do LeetCode, para vermelho.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: cada contest da tela inicial é um cartão separado dos outros,
  com o site, o nome, o horário e quanto falta em linhas distinguíveis,
  como os cartões da tela Contests.
- **AC-2**: o site aparece com nome e cor nas duas telas: Codeforces
  `--accent`, AtCoder `--correct`, CodeChef `--warning` (como hoje).
- **AC-3**: o LeetCode é vermelho nas duas telas e nos filtros da tela
  Contests. Cor da paleta de origem, por token em `theme.css`
  (recomendado: token próprio de site com `#d16961`), registrada em ADR.
- **AC-4**: a tela inicial continua mostrando o contest em andamento e os
  5 próximos (AC-4 da T75), e em 1280×720 nada precisa de rolagem
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`). Cartões ocupam
  mais altura: o spec escolhe a disposição (o protótipo
  `docs/proposals/telas/b/inicio.html` usa duas colunas).

## Out of scope

- Os dados e a busca dos contests (T38).

## Files owned

- `src/ui/home/`, a tela Contests, `src/ui/app.css`, `src/ui/theme.css`,
  `docs/architecture/Theme.md`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T83): …`
- [ ] tests — `test(T83): …`
- [ ] models — `feat(T83): …`
- [ ] behaviour — `feat(T83): …`
- [ ] quality — `chore(T83): …`
- [ ] docs — `docs(T83): …`

## Log

- 2026-12-04: nota criada a pedido do dono, depois de integrar T77–T80.
- 2026-12-04: `dropped` por decisão do dono no refinamento da tela
  inicial: os pedidos foram absorvidos pela
  [[T88 Telas - hierarquia da tela inicial]].
