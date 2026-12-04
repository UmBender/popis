---
id: T97
title: Referência - reestruturação da documentação
status: todo
wave: 0
branch: task/T97-reference-restructure
depends_on: [T72]
adrs: []
tags: [task]
---

# T97 Referência - reestruturação da documentação

## Goal

Decidir como a documentação de C++, Python e KACTL é organizada, explicada e
desenhada, e que tasks fazem o retrabalho.

## Pedido do dono (2026-12-04)

- Uma reestruturação maior da Referência, a discutir depois da T72.
- Dar peso ou "níveis" às partes da documentação, da linguagem e do KACTL,
  pode ser enganoso (*misleading*).
- Explicação mais completa e visual.
- Proposta gráfica nova: as páginas estão feias; falta consistência entre
  os blocos, inclusive no "como utilizar".
- Provavelmente atualiza parte do que a T72 faz.

## Em aberto (o dono decide no refinamento)

- Organização: uma página educacional por tópico, ou um sistema de filtros
  por "tópicos" ou "ferramentas" avançadas.

## A refinar antes do spec

- O que "explicação visual" cobre (diagramas, passo a passo, saída anotada)
  e para quais verbetes.
- O modelo do verbete e o que muda nos campos da T62 e da T72.
- O que vale para o KACTL, cujo código é importado (ADR-T63-1, ADR-T71-1).
- A proposta gráfica, com protótipo a aprovar.
- Os ids e os links `#<lang>/<id>` existentes.
- Divisão em tasks.

## Out of scope

- Implementação antes do refinamento.

## Log

- 2026-12-04: nota criada a pedido do dono; falta refinar.
