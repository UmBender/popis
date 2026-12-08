---
id: ADR-T93-1
title: Link de desafio com payload v1, adaptadores por treino e checksum FNV-1a
status: accepted
kind: decision
date: 2026-12-08
task: T93
builds_on: []
amends: []
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T93-1 Link de desafio com payload v1, adaptadores por treino e checksum FNV-1a

## Context

A T93 deixa amigos jogarem a mesma rodada (mesmo treino, configuração e
seed) sem servidor. Tudo precisa caber num link, sobreviver a versões
diferentes do app e funcionar nos 19 treinos, cada um com o seu formato de
configuração e o seu gerador.

## Decision

- **Link:** `#challenge=<base64url>`, onde o base64url (sem `=`) codifica o
  JSON UTF-8 do objeto `Challenge` de `src/challenge/types.ts`:
  `{ v: 1, drill, config, seed, checksum, startAt?, author?, rival? }`.
  `v` desconhecido, treino fora dos 19, JSON inválido ou campo com tipo
  errado viram erro controlado (`version`, `drill`, `malformed`).
- **Configuração:** `config` é o JSON das configurações do treino no mesmo
  formato que o treino guarda no `localStorage` (para Cálculo, as
  configurações do modo mais `durationS`). O nível automático nunca é
  aplicado numa rodada de desafio. A configuração do desafio é só da
  rodada: nunca é gravada por cima da configuração salva.
- **Adaptadores por treino** (`src/challenge/drills.ts`): para cada um dos
  19 treinos, funções puras `defaultChallengeConfig`, `parseChallengeConfig`,
  `challengePrompts` (as primeiras questões geradas para
  `(config, seed)`), `challengeDurationMs` e `challengeConfigLabel`.
- **Checksum:** FNV-1a de 32 bits (sem sinal) sobre
  `challengePrompts(drill, config, seed, 5).join("\n")`. Divergência
  mostra aviso de versão diferente, mas deixa jogar.
- **Apelido:** até 24 caracteres; vazio vira *"Desafiante"*.
- **Placar resumido (`Score`):** `{ name, score, detail }`. `score` é o
  número de acertos nos 17 treinos cronometrados e o WPM líquido
  arredondado nas duas Digitações; `detail` é texto curto
  (`"<acertos>/<tentativas>"` ou `"<precisão>%"`).

## Alternatives considered

- **Código curto com servidor** — fora do escopo (sem servidor).
- **Checksum só de `(treino, config, seed)`** — não detecta gerador
  diferente entre versões, que é justamente o risco.
- **Hash criptográfico** — desnecessário; o checksum só detecta divergência
  acidental, e FNV-1a é curto e puro.

## Consequences

- Mudar o formato do payload exige `v: 2` e um ADR novo.
- Todo treino novo que entrar no desafio precisa de um adaptador.
- Mudar um gerador muda o checksum: links antigos mostram o aviso de versão.

## Rollback plan

Remover `src/challenge/`, `src/ui/challenge/`, o botão **Desafiar** e a
leitura do hash no `App`; links antigos passam a abrir o app normalmente.
