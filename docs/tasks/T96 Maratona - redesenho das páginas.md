---
id: T96
title: Maratona - redesenho das páginas
status: todo
wave: 0
branch: task/T96-contest-prep-pages
depends_on: [T85, T90, T91, T94]
adrs: []
tags: [task]
---

# T96 Maratona - redesenho das páginas

## Goal

Decidir como as páginas do grupo Maratona seguem o padrão novo das telas, e
que tasks as constroem.

## Pedido do dono (2026-12-04)

- Tasks para discutir o redesenho das páginas de Maratona, que nenhuma task
  aberta cobre.

## Ponto de partida

| Página | O que as tasks abertas já mudam |
|--------|---------------------------------|
| Ler o erro | rodada e resultado centrados (T85); cartões nos grupos de erro (T91) |
| Caça ao WA | rodada e resultado centrados (T85); cartões nas classes de bug (T91) |
| STL | rodada e resultado centrados (T85); opção Todos (T94) |
| Placar | rodada e resultado centrados (T85); interruptor em "CE conta penalidade" (T91) |
| Guia | quadradinho com ✓ nos itens (T91) |

## A refinar antes do spec

- Para cada página: se ganha configuração separada da rodada, com os blocos
  e controles da T87 e da T90.
- Título do grupo e barra unindo as páginas de Maratona.
- Se Ler o erro, Caça ao WA e STL ganham o seletor de nível, e o que muda no
  Todos do STL.
- O desenho do Placar e do Guia, que não são treinos do mesmo formato.
- Se há protótipo a aprovar antes.
- Uma task só ou uma por página.

## Out of scope

- Implementação antes do refinamento.
- Contests (T89) e Referência (T97).

## Log

- 2026-12-04: nota criada a pedido do dono; falta refinar.
