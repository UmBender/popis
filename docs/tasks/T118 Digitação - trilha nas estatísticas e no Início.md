---
id: T118
title: Digitação - trilha nas estatísticas e no Início
status: todo
wave: 0
branch: task/T118-typing-path-stats
depends_on: [T117]
adrs: []
tags: [task]
---

# T118 Digitação - trilha nas estatísticas e no Início

## Goal

A trilha deixa de ser uma ilha: cada tecla das lições entra nos dados que o
resto do app já usa, e o Início passa a sugerir o próximo passo da trilha.

## Decisões do dono (2026-12-09)

Tomadas no `grill` da [[T116 Digitação - trilha de aprendizado]].

- **Registro por tecla:** cada tecla das lições entra no `keytrace`
  (T22). O painel de evolução (T23) e o treino de pontos fracos (T30)
  passam a usar o que foi errado na trilha.
- **Início:** fechar uma unidade gera o próximo passo sugerido no
  Início (`src/ui/home/next.ts`).
- **Erro na trilha:** o cursor não avança no erro, então a tecla errada
  é registrada como tentativa errada sem entrar no texto. O spec precisa
  dizer como isso aparece no `keytrace` (hoje ele guarda só as teclas
  que inserem caractere).

## Spec

_A escrever no passo de spec. Verificar antes o formato atual do
`keytrace` e os testes de pureza e de tamanho do armazenamento
(`npm run test:stress`)._

## Out of scope

- A tela da trilha (T117) e o núcleo (T116).
- Unidade de acentos (T119).
- Mudar o formato dos treinos Texto e Código.

## Files owned

- `src/stats/keytrace.ts` e testes (a confirmar no spec).
- `src/ui/home/next.ts` e testes.
- `src/storage/` se o progresso da trilha entrar no armazenamento.

## Subtasks (one commit each)

- [ ] spec — `docs(T118): …`
- [ ] tests — `test(T118): …`
- [ ] models — `feat(T118): …`
- [ ] behaviour — `feat(T118): …`
- [ ] quality — `chore(T118): …`
- [ ] docs — `docs(T118): …`

## Log

- 2026-12-09: nota criada depois do `grill` da T116; spec por escrever.
