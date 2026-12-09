---
id: T119
title: Digitação - acentos e teclas mortas
status: todo
wave: 0
branch: task/T119-typing-accents
depends_on: [T117]
adrs: []
tags: [task]
---

# T119 Digitação - acentos e teclas mortas

## Goal

Uma unidade de acentos em português na trilha de digitação, só para o
layout ABNT2: `ç`, `´`, `~`, `^` e crase. A tecla de acento não produz
caractere sozinha (tecla morta), então o motor de lição da
[[T116 Digitação - trilha de aprendizado]] precisa tratá-la.

## Decisões do dono (2026-12-09)

- **Acentos:** a trilha ganha a unidade de acentos, contra a recomendação
  de ficar fora da v1. O custo (teclas mortas no motor) está aceito.
- **Layout:** a unidade só existe no ABNT2. No US ela some, a trilha segue
  e o texto fica sem acento. Sem US-Internacional.
- Os treinos de texto continuam com a opção de acentos do T12.

## Protótipo

O estado "Acentos" de `docs/proposals/telas/b/trilha-digitacao.html`
mostra a unidade: o teclado destaca a tecla morta, e sob o cursor
aparece "´ depois a". Troque para o layout US na barra do protótipo e a
unidade some da lista.

## Spec

_A escrever no passo de spec. Pontos que o spec precisa responder:_

- _Como o navegador entrega a tecla morta (`KeyboardEvent.key === "Dead"`
  e a composição) e como o motor decide que a sequência acento + letra
  estava certa._
- _Como a precisão conta o par acento + letra: uma tecla ou duas._
- _Que ADR registra o tratamento de teclas mortas (ADR-T119-n)._

## Out of scope

- US-Internacional e outros layouts.
- Acentos nos treinos que não são da trilha.
- Celular.

## Files owned

- `src/typing/` (motor de lição e mapa do ABNT2, a confirmar no spec).
- `src/ui/` só no que a unidade de acentos exigir da tela da T117.

## Subtasks (one commit each)

- [ ] spec — `docs(T119): …`
- [ ] tests — `test(T119): …`
- [ ] models — `feat(T119): …`
- [ ] behaviour — `feat(T119): …`
- [ ] quality — `chore(T119): …`
- [ ] docs — `docs(T119): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
