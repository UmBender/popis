---
id: T88
title: Telas - hierarquia da tela inicial
status: ready
wave: 0
branch: task/T88-home-hierarchy
depends_on: [T75, T80]
adrs: []
tags: [task, ui]
---

# T88 Telas - hierarquia da tela inicial

## Goal

A tela inicial distribui as informações com hierarquia: o próximo treino
domina, e o resumo da semana e os contests ganham espaço proporcional ao
conteúdo.

## Estado atual (2026-12-04)

- Em 1280×720, três cartões em colunas iguais, da altura da janela
  (`src/ui/home/home.css`). "Próximo treino" e "Resumo da semana" ficam mais
  da metade vazios; "Próximos contests" concentra 6 itens em texto pequeno.
- O protótipo `docs/proposals/telas/b/inicio.html` usa duas colunas.
- A [[T83 Contests - cartões na tela inicial e cores por site]] (`ready`) já
  pede um cartão por contest e cores por site.

## Decisões do dono (2026-12-04)

- Problema a resolver: distribuição e hierarquia. O próximo treino domina a
  tela; nada de colunas vazias nem apertadas.
- Disposição no computador: duas colunas, como em
  `telas/b/inicio.html`. À esquerda, "Próximo treino" (maior) sobre "Resumo
  da semana"; à direita, "Próximos contests" na altura inteira. No celular,
  uma coluna: treino, semana, contests.
- A T83 foi absorvida (agora `dropped`). Herdado do pedido do dono nela:
  um cartão por contest, legível de relance; as cores por site da tela
  Contests também na tela inicial (Codeforces `--accent`, AtCoder
  `--correct`, CodeChef `--warning`); LeetCode vermelho nas duas telas e
  nos filtros, por token em `theme.css` (recomendado: token próprio com
  `#d16961`), vira ADR no passo de spec.
- Continuam valendo: contest em andamento e os 5 próximos (AC-4 da T75) e
  nada de rolagem em 1280×720
  (`tests/e2e/regression-T75-home-contests-fold.spec.ts`).
- Formato do cartão de contest: faixa na borda esquerda com a cor do site;
  linha 1 com o nome do site e, à direita, quanto falta (ou "em
  andamento"); linha 2 com o nome, em uma linha, cortado; linha 3 com data
  e hora.
- O cartão de contest inteiro é um link para a página do contest, em nova
  aba, com realce ao passar o mouse e no foco.
- "Próximo treino" mostra título grande, motivo, a lista dos blocos do
  Treino do dia (nome e duração, o primeiro destacado) e um Começar grande
  (os blocos já vêm de `buildDailyPlan`).
- "Resumo da semana" em números e marcas: 7 marcas de dia (treinado ou
  não), a tendência como número grande colorido e as habilidades mais
  fracas como etiquetas.
- Com o Treino do dia concluído: marca "✓ Treino do dia concluído", os
  blocos de hoje todos marcados e, abaixo, a sugestão de repetir o último
  treino com o botão.
- Os blocos listados são só leitura; Começar e Enter iniciam o bloco 1.
- Protótipo feito e aprovado nesta sessão, antes da implementação, em
  `docs/proposals/telas/b/inicio-v2.html`.
- O registro da sessão diária (`DailySessionRecord`) ganha um campo
  opcional com nome e duração dos blocos feitos; sessões antigas mostram só
  o resultado. Mudança de persistência: vira ADR no passo de spec.

- Protótipo aprovado: `docs/proposals/telas/b/inicio-v2.html` (o checkbox
  no topo mostra o dia concluído). A moldura (árvore e barras) é só
  ilustração; os dados são de exemplo.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: em 1280×720, duas colunas sem rolagem: "Próximo treino" sobre
  "Resumo da semana" à esquerda, o treino maior; "Próximos contests" à
  direita, na altura inteira. Em 390 px, uma coluna (treino, semana,
  contests) sem rolagem horizontal.
- **AC-2**: "Próximo treino" mostra título grande, motivo, blocos do plano
  (o primeiro destacado, só leitura), Começar grande e duração; Enter
  continua começando o bloco 1.
- **AC-3**: com o plano concluído, mostra a marca de concluído, os blocos
  gravados marcados e o botão de repetir o último treino; registro antigo,
  sem blocos, mostra só o resultado.
- **AC-4**: o registro da sessão diária grava nome e duração dos blocos
  feitos (campo opcional); dados antigos continuam carregando.
- **AC-5**: "Resumo da semana" mostra 7 marcas de dia, a tendência como
  número colorido e as habilidades mais fracas como etiquetas, com textos
  neutros quando faltam dados.
- **AC-6**: o contest em andamento e os 5 próximos são cartões no formato
  decidido, cada um um link para o contest em nova aba.
- **AC-7**: cores por site iguais nas duas telas, com o LeetCode vermelho
  também nos filtros.

## A resolver no spec

- ADRs: token de cor do LeetCode e o campo de blocos no
  `DailySessionRecord`.
- Cor da tendência negativa e zero (o protótipo só mostra a positiva).

## Out of scope

- Os dados e a busca dos contests (T38).

## Files owned

- `src/ui/home/`, `src/ui/DailyScreen.tsx`, `src/storage/adaptive.ts`, a
  tela Contests, `src/ui/app.css`, `src/ui/theme.css`,
  `docs/architecture/Theme.md`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T88): …`
- [ ] tests — `test(T88): …`
- [ ] models — `feat(T88): …`
- [ ] behaviour — `feat(T88): …`
- [ ] quality — `chore(T88): …`
- [ ] docs — `docs(T88): …`

## Log

- 2026-12-04: nota criada no refinamento da tela inicial com o dono;
  protótipo aprovado e T83 absorvida.
