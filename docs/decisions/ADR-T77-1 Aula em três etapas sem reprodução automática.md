---
id: ADR-T77-1
title: Aula em três etapas sem reprodução automática
status: accepted
kind: decision
date: 2026-12-04
task: T77
builds_on: [ADR-T74-1]
amends: [ADR-T16-1]
supersedes: []
reverts: []
superseded_by:
reverted_by:
tags: [adr]
---

# ADR-T77-1 Aula em três etapas sem reprodução automática

## Context

As aulas de Vim, GDB, Shell e Regex mostram tudo de uma vez: explicação,
exemplo animado e exercício. O exemplo começa a tocar sozinho (ADR-T16-1:
uma tecla a cada 600 ms no Vim; 1200 ms no GDB e no Shell; 1400 ms no
Regex), e o exercício pega o foco assim que a aula abre. A auditoria da
T59 (U12, U13; R3) pediu um fluxo comum, Entender → Ver → Praticar, em que
a pessoa controla o ritmo.

## Decision

- **Três etapas, uma por vez.** A aula mostra só a etapa atual:
  *Entender* (explicação e lista de comandos/tokens), *Ver* (o exemplo) e
  *Praticar* (o exercício guiado). Um indicador diz
  `Etapa k de 3 · <nome>`. Botões `Etapa anterior`, `Próxima etapa` e
  `Pular para Praticar` navegam. O componente é comum às quatro aulas
  (`src/ui/learn/LessonSteps.tsx`).
- **Onde a aula abre.** Aula nova abre em *Entender*; aula já concluída
  abre em *Praticar*. Trocar de aula volta ao começo da nova.
- **Nada toca sozinho (muda o ADR-T16-1).** *Ver* começa parado no quadro
  inicial. `Próximo passo` e `Passo anterior` andam um quadro (uma tecla
  no Vim, um comando no GDB e no Shell, um passo no Regex), com
  `Passo i de n`. `Tocar` liga a reprodução automática, no ritmo de antes;
  `Pausar` para; `Recomeçar` volta ao quadro inicial e toca, como antes,
  porque é um pedido explícito da pessoa.
- **O que mudou.** No Vim, *Ver* diz a última tecla (`Você digitou …`) e o
  que ela mudou, calculado comparando dois quadros: texto, depois modo,
  depois cursor, senão `Nada mudou.` Não há texto novo por aula.
- **Foco.** O exercício só é montado em *Praticar*, então só recebe o foco
  quando a pessoa chega nela.
- **Sem atalhos novos.** A navegação é por botões; nenhuma tecla nova
  entra no app, para não colidir com os atalhos que já existem.

## Alternatives considered

- **Manter tudo numa página e só tirar o autoplay** — resolve o ritmo, mas
  não o excesso de informação na tela, que era o problema da auditoria.
- **Texto de "o que mudou" escrito em cada aula** — exigiria reescrever o
  conteúdo das aulas, fora do escopo da T77.
- **Setas para andar no exemplo** — as setas já movem o cursor nos
  exercícios de Vim e nos campos; os botões bastam.

## Consequences

- Os testes de componente e e2e das aulas precisam chegar à etapa certa
  antes de olhar o exemplo ou o exercício, e apertar `Tocar` antes de
  avançar o relógio.
- Os ritmos do ADR-T16-1 e dos outros modos continuam valendo, só para a
  reprodução que a pessoa liga.

## Rollback plan

Reverter os commits da T77 e marcar este ADR como `reverted` com um ADR
`kind: rollback`; o ADR-T16-1 volta a valer como estava.
