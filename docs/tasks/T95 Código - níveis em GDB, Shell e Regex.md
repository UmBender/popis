---
id: T95
title: Código - níveis em GDB, Shell e Regex
status: todo
wave: 0
branch: task/T95-code-drill-levels
depends_on: [T92, T90, T94]
adrs: []
tags: [task]
---

# T95 Código - níveis em GDB, Shell e Regex

## Goal

Decidir como as opções de nível do Vim chegam aos outros treinos do grupo
Código, e que tasks as constroem.

## Pedido do dono (2026-12-04)

- Uma task para discutir a construção, nas outras partes do grupo Código,
  das opções propostas para o Vim.

## Ponto de partida

| Treino | Hoje, depois de T90, T92 e T94 |
|--------|--------------------------------|
| GDB Comandos | tipos marcáveis, sem níveis |
| GDB Saída | níveis 1–3 em lista, tipos marcáveis, Todos; sem nível automático |
| Shell Comandos | tipos marcáveis, sem níveis |
| Regex Prática | tipos marcáveis, sem níveis |

As opções do Vim: níveis cumulativos no lugar da lista de tipos (T92),
seletor segmentado com explicação no hover e no foco (T90, AC-9), nível
automático com meta de acerto, "Praticar" numa lição com treino focado,
resultados por nível e o botão **Todos** (T92, T94).

## A refinar antes do spec

- Quais treinos ganham níveis, e se a Digitação entra.
- Os níveis de cada um: quantos, que tipos ficam em cada um e se seguem a
  ordem das lições.
- Quais opções do Vim valem para cada treino.
- Se os níveis substituem a lista de tipos, como na Edição (T92).
- No GDB Saída, como ficam os 3 níveis e os 9 tipos atuais.
- O que acontece com a configuração e o histórico já salvos.
- O que **Todos** sorteia em cada treino que ganhar níveis.
- Uma task só ou uma por treino.

## Out of scope

- Implementação antes do refinamento.
- STL e o resto do grupo Maratona.

## Log

- 2026-12-04: nota criada depois do refinamento da T94; falta refinar.
