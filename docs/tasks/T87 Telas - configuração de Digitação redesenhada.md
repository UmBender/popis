---
id: T87
title: Telas - configuração de Digitação redesenhada
status: todo
wave: 0
branch: task/T87-typing-config
depends_on: [T85, T86]
adrs: []
tags: [task]
---

# T87 Telas - configuração de Digitação redesenhada

## Goal

Digitação (Código, Texto, Pontos fracos) passa à estrutura e aos
controles da T86, com uma página para configurar e outra só para digitar.

## Pedido do dono (2026-12-04)

- Os problemas das telas de Cálculo valem também para as de Código,
  principalmente Digitação.

## O que está hoje

Em Digitação → Texto: seletores pequenos de larguras diferentes, quatro
caixas `[x]` espalhadas em uma linha, "Meta no ritmo" com explicação solta
ao lado, e o treino, o histórico e a configuração empilhados sem
separação.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: Código, Texto e Pontos fracos usam os blocos, os controles e o
  centramento da T86.
- **AC-2**: cada treino tem a página de configuração (**Configuração**, com
  Começar no fim, e **Desempenho** abaixo) e a página só de digitação.
  Começar ou Enter abre a segunda; o tempo começa na primeira tecla; o
  resultado aparece depois; Esc volta à configuração.
- **AC-3**: as opções de Texto ficam agrupadas por assunto (conteúdo,
  duração, ritmo), com textos revistos.
- **AC-4**: Pontos fracos mostra, no lugar do Desempenho, o bloco **Seus
  pontos fracos** (fila, tempos e já formados). Nada novo é salvo.
- **AC-5**: nenhuma caixa em estilo `[x]` nas três telas; sem rolagem
  horizontal em 390 px.
- **AC-6**: as três telas de configuração mostram o título **Digitação** e a
  barra unida Texto | Código | Pontos fracos, que troca de tela com um
  clique e por teclado.

## A resolver no spec

- Seguir o protótipo aprovado,
  `docs/proposals/telas/b/configuracao-digitacao.html`.
- O fluxo de duas páginas vira ADR no passo de spec (a T90 o reaproveita).

## Decisões do dono (2026-12-04)

- Digitação vira duas páginas, como em Cálculo: configuração e uma só com a
  área de digitação.
- Pontos fracos: bloco **Seus pontos fracos** no lugar do Desempenho.
- Protótipo aprovado:
  `docs/proposals/telas/b/configuracao-digitacao.html`.
- As três telas têm no topo o nome do grupo, **Digitação**, em destaque, e
  abaixo as opções Texto, Código e Pontos fracos unidas numa barra só, com
  a atual preenchida e cara de clicável. A barra some na página de
  digitação.
- A task foi dividida: Vim, GDB, Shell, Regex, Aprender e as caixas `[x]`
  restantes foram para a T90.

## Out of scope

- Vim, GDB, Shell, Regex e as demais telas (T90).
- O desenho da rodada e do resultado (T85) e o que cada treino sorteia ou
  como pontua.

## Files owned

- `src/ui/TypingScreen.tsx`, `src/ui/TextTypingScreen.tsx`,
  `src/ui/WeakTypingScreen.tsx`, `src/ui/App.tsx`, `src/ui/common/`,
  `src/ui/app.css`, `docs/proposals/telas/`, `tests/`
- A barra de abas pode pedir mudança em `src/ui/shell/`.

## Subtasks (one commit each)

- [ ] spec — `docs(T87): …`
- [ ] tests — `test(T87): …`
- [ ] models — `feat(T87): …`
- [ ] behaviour — `feat(T87): …`
- [ ] quality — `chore(T87): …`
- [ ] docs — `docs(T87): …`

## Log

- 2026-12-04: nota criada a pedido do dono.
- 2026-12-04: refinada com o dono e dividida; ver T90.
