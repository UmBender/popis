---
id: T57
title: Memória - proposta de treinos
status: dropped
depends_on: [T55, T56]
branch: task/T57-memory-drills-proposal
adrs: []
tags: [task, research]
---

# T57 Memória - proposta de treinos

## Goal

Transformar as duas pesquisas ([[T55 Memória - pesquisa de técnicas de
memorização]] e [[T56 Memória - pesquisa de métodos de prática]]) numa
proposta para o dono decidir: `docs/proposals/Treinos de memória.md`,
feita a partir de `docs/templates/Proposal.md`, com ideias de treino
pontuadas por valor ÷ custo. Depois dos vereditos, as ideias aceitas
viram tasks de implementação (as próximas tasks livres), como aconteceu com
[[Datilografia para programação]].

## Spec

- **AC-1**: **A proposta segue o modelo.** O arquivo tem o frontmatter do
  modelo (`task: "[[T57 Memória - proposta de treinos]]"`,
  `status: awaiting-verdicts`) e as seções *Limits every idea is measured
  against*, *How the ideas are scored*, *Ranking*, *Recommended short
  list*, *Decisions for the owner* e *Ideas*. *Teste:*
  `tests/research-notes.test.ts` ("memory drills proposal follows the
  proposal template").
- **AC-2**: **Cada ideia parte da pesquisa.** Toda ideia `### M<n>` cita
  pelo menos uma técnica da T55 e um método da T56 por wikilink de seção
  (`[[Memorização - técnicas#…]]`, `[[Memorização - prática#…]]`).
  *Teste:* `tests/research-notes.test.ts` ("every memory drill idea links
  a technique and a practice method").
- **AC-3**: **Cada ideia respeita a premissa do popis**: questão gerada
  por código com seed, corrigida automaticamente, contra o relógio, sem
  banco fixo; ou diz explicitamente por que precisa de dados fixos (ex.:
  lista de palavras, rostos) e de onde eles viriam com licença
  compatível. *Verificação:* revisão do dono.
- **AC-4**: **Cobertura mínima de ideias.** Pelo menos uma ideia para
  cada grupo:
  - memória de sequência genérica (dígitos, cartas, binários);
  - pares associados;
  - conteúdo de CP (constantes como `998244353`, potências de 2,
    primos, limites de complexidade, invariantes de algoritmos);
  - ensino de uma técnica (ex.: aprender o sistema major ou montar um
    palácio, no estilo do Aprender do Vim);
  - integração com o que existe (FSRS, Treino do dia, painel de
    evolução).
  *Teste:* `tests/research-notes.test.ts` ("memory drills proposal
  covers every required group").
- **AC-5**: **Decisões para o dono.** A seção lista o que a pontuação
  não resolve: nome e lugar no menu, se o treino de técnica pura (sem
  conteúdo de CP) entra no app, e como lidar com rostos e imagens sem
  quebrar o tema Kanagawa Dragon (ADR-0001). *Verificação:* revisão do
  dono.

## Out of scope

- Implementar qualquer ideia.
- Criar as notas das tasks de implementação: isso acontece depois dos
  vereditos, num commit `docs:` na `main`.

## Files owned

- `docs/proposals/Treinos de memória.md`
- casos novos em `tests/research-notes.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T57): specify memory drills proposal`
- [ ] tests — `test(T57): check structure of memory drills proposal`
- [ ] models — pulado: a task não tem tipos nem código de produção.
- [ ] behaviour — `docs(T57): propose memory drills`
- [ ] quality — `chore(T57): pass check`
- [ ] docs — `docs(T57): record memory drills proposal log`

## Log

- 2026-11-27: task criada, `todo` até T55 e T56 estarem `done`.
- 2026-11-28 — `dropped` (decisão do dono). Sem transferência clara, um
  treino de memória não se justifica no app. Em programação competitiva,
  praticar questões do tópico é um caminho mais direto que decorar código,
  e treinar a lembrança de ideias de questões antigas está fora do escopo
  de uma página sem backend.
