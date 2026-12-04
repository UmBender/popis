---
id: T89
title: Contests - página redesenhada com filtros na lateral
status: todo
wave: 0
branch: task/T89-contests-page
depends_on: [T86, T88]
adrs: []
tags: [task, ui]
---

# T89 Contests - página redesenhada com filtros na lateral

## Goal

A tela Contests acompanha o visual novo da tela inicial: os contests são
cartões no mesmo formato, e os filtros por site passam para uma coluna
lateral, com os mesmos controles do resto do app.

## Pedido do dono (2026-12-04)

- Atualizar a página própria dos contests, dadas as mudanças estéticas
  projetadas para a tela inicial
  ([[T88 Telas - hierarquia da tela inicial]]).
- O bloco de filtros por site segue o padrão do resto do app, que muda na
  [[T87 Telas - configuração de Digitação redesenhada]]: sai o bloco com cara
  de caixa de texto markdown (`[x]`).
- Os filtros passam para a lateral.

## O que está hoje

`src/ui/ContestsScreen.tsx` e o trecho "Contest calendar" de
`src/ui/app.css`: tudo numa coluna de até 84ch; filtros em caixas `[x]`
numa linha acima da lista, junto com "atualizado há", "Baixar .ics" e os
avisos; cada contest é uma linha com borda, com etiqueta do site, nome,
horário, duração, contagem e os botões "Google Agenda" e ".ics".

## Decisões do dono (2026-12-04)

- Coluna de filtros à **direita** da lista no computador.
- A coluna tem os filtros, "Baixar .ics" logo abaixo e "atualizado há"
  no pé.
- Os avisos (dados velhos, site indisponível) ficam acima da lista.
- O cartão de contest inteiro é um link para o contest, em nova aba, com
  realce, como na tela inicial; "Google Agenda" e ".ics" ficam por cima e
  não abrem o contest.
- A lista tem um cartão por linha, em ordem de horário, mantendo o
  agrupamento por dia; os botões ficam à direita do cartão.
- Cada filtro é um cartão marcável com ✓, nome na cor do site e a
  contagem de contests do site na janela (em andamento + 14 dias).
- No celular os filtros ficam sempre abertos, em grade 2×2, acima da
  lista, seguidos de "Baixar .ics" e "atualizado há".
- O cartão de contest é um componente comum em `src/ui/common/`, usado
  pela tela inicial e pela Contests (duração e botões são extras desta).
- No computador a coluna de filtros fica fixa enquanto a lista rola.
- Depende da T86 (onde nasce o cartão marcável) e da T88, não mais da
  T87.
- O número dos filtros é explicado por um cabeçalho de colunas,
  "Site" à esquerda e "Nº de contests" à direita, sem frase explicativa; cada
  número fica numa pílula alinhada sob esse título.
- Protótipo aprovado: `docs/proposals/telas/b/contests.html` (a caixa no
  topo mostra os avisos). Nele, o nome longo do contest quebra linha (na
  tela inicial é cortado) e, no celular, os botões do cartão vão para
  baixo do texto. A árvore é ilustração; os dados são de exemplo.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: no computador, os filtros por site ficam numa coluna fixa à
  direita da lista; em 390 px vão para cima da lista, sem rolagem
  horizontal.
- **AC-2**: os filtros usam o cartão marcável da T86 (opção inteira
  clicável, caixa com ✓ visível também desmarcada, checkbox por baixo,
  acessível por Tab e Espaço), com a cor do site; nenhuma caixa `[x]`.
- **AC-3**: cada contest é um cartão no formato da tela inicial (faixa com a
  cor do site, site e quanto falta na primeira linha, nome, horário) e
  mantém a duração e os botões "Google Agenda" e ".ics"; o cartão inteiro
  é o link do contest.
- **AC-4**: continuam funcionando: "Acontecendo agora", o agrupamento por
  dia em 14 dias, a preferência de sites gravada, "atualizado há", "Baixar
  .ics", os avisos de dados velhos ou site indisponível e os estados sem
  dados (T38).
- **AC-5**: cada filtro mostra o número de contests do site (em andamento
  e nos próximos 14 dias) numa pílula, sob o cabeçalho "Site" / "Nº de
  contests".

## A resolver no spec

- Vira ADR no passo de spec o cartão de contest comum, se mudar a decisão
  da T78 sobre `common/`.

## Out of scope

- Os dados e a busca dos contests (T38).
- Mudanças no visual da tela inicial e o token de cor do LeetCode (T88);
  nela, só a troca para o cartão comum.
- Filtros novos além dos de site.

## Files owned

- `src/ui/ContestsScreen.tsx` e seus testes, `src/ui/common/`,
  `src/ui/home/` (só a troca para o cartão comum), `src/ui/app.css`,
  `docs/proposals/telas/`, `tests/`

## Subtasks (one commit each)

- [ ] spec — `docs(T89): …`
- [ ] tests — `test(T89): …`
- [ ] models — `feat(T89): …`
- [ ] behaviour — `feat(T89): …`
- [ ] quality — `chore(T89): …`
- [ ] docs — `docs(T89): …`

## Log

- 2026-12-04: nota criada a pedido do dono, depois do refinamento da T88.
- 2026-12-04: refinamento com o dono; protótipo aprovado.
