---
id: ADR-T142-1
title: Verbete com quando não usar e contrato de entrada e saída
status: accepted
kind: decision
date: 2026-12-19
task: T142
builds_on: [ADR-T62-1]
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T142-1 Verbete com quando não usar e contrato de entrada e saída

## Context

A [[Heurística para notas da Referência]] observou que os verbetes deixam de
fora pré-condições, comportamento nas bordas e quando **não** usar o recurso.
O dono decidiu (2026-12-19) testar a heurística num piloto de 4 verbetes antes
de mexer no modelo de todos: "quando não usar" vira campo próprio, o contrato
de entrada e saída fica em texto livre com checklist, e as armadilhas seguem o
formato *sintoma → causa → como evitar* sem mudar de tipo.

## Decision

- `Entry` e `KactlEntryNote` ganham dois campos opcionais de texto:
  - `whenNot`: quando não usar e a alternativa direta;
  - `io`: o contrato de entrada e saída, em texto livre, com uma linha para cada
    item do checklist: `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`.
- Na tela, `Quando não usar` vem logo depois de `Quando usar`, e
  `Entrada e saída` vem depois de `Complexidade` e antes da explicação visual,
  com as quebras de linha preservadas. Isso segue a ordem dos blocos da
  heurística sem reordenar os blocos que já existem.
- `pitfalls` continua `string[]`. No piloto, cada armadilha é escrita como
  `sintoma → causa → como evitar`.
- A rubrica por arquétipo vale, por enquanto, só para os 4 verbetes do piloto
  (`src/ref/heuristic.test.ts`).

## Alternatives considered

- **Contrato estruturado (`entrada`, `pré-condições`, `saída`, `bordas`,
  `efeitos` como subcampos)**: só se o piloto provar que o texto livre não basta.
- **"Quando não usar" dentro de `when`**: some no meio do parágrafo, que é
  justamente o problema observado.
- **Tipo novo para `pitfalls`**: mudaria os ~287 verbetes antes de saber se o
  formato ajuda.

## Consequences

- Os dois campos são opcionais. Os verbetes de fora do piloto não mudam até a
  auditoria por lotes.
- Os campos não têm estrutura, então o checklist do `io` é conferido por teste
  só nos verbetes do piloto e, nos demais, em revisão editorial.
- O piloto pode concluir que algum bloco sobra. Nesse caso, um ADR novo remove
  ou muda o campo.

## Rollback plan

Apagar `whenNot` e `io` dos 4 verbetes, dos tipos e das duas telas, e apagar
`src/ref/heuristic.test.ts`, com um ADR `kind: rollback` que reverte este.
