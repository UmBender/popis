---
id: T93
title: Desafio - mesma seed entre amigos
status: todo
wave: 0
branch: task/T93-shared-challenge
depends_on: [T90, T92, T94]
adrs: []
tags: [task]
---

# T93 Desafio - mesma seed entre amigos

## Goal

Amigos fazem a mesma rodada com a mesma configuração e a mesma seed, ao
vivo (com horário marcado) ou de forma assíncrona, e comparam o placar —
sem servidor.

## Pedido do dono (2026-12-04)

- Uma opção que gere as atividades de forma homogênea, para competir, sem
  ênfase nos pontos fracos de cada um nem viés de nível.

## Decisões do dono (2026-12-04 e grill 2026-12-06)

- **Três modos no mesmo link (`#challenge=<payload>`):**
  1. **Ao vivo com horário marcado (`startAt`):** sala de espera com
     contagem regressiva usando o relógio local, sem revelar a 1ª questão;
     a rodada começa automaticamente no horário. Quem cria pode copiar o
     link e entrar direto na sala de espera.
  2. **Sem horário:** abre a tela de desafio pronto para começar, com a
     mesma configuração e seed.
  3. **Assíncrono com placar:** criado na tela de resultado após jogar,
     levando o placar de quem desafiou; o placar do rival fica oculto até
     quem abriu o link terminar.
- **Atraso no horário marcado:** se alguém abrir o link depois de
  `startAt`, o app mostra aviso de atraso (*"Começou há Xs"* / *"já
  encerrou"*) e deixa jogar com o tempo cheio, registrando o atraso
  (ex.: `+14s`) na tela de resultado e no resumo copiável.
- **Comparação e compartilhamento no resultado:**
  - botão **Copiar resultado** (texto compacto para chat com treino,
    configuração, placar e atraso se houver);
  - botão **Desafiar com meu placar** (gera `#challenge=...` com o placar
    embutido);
  - apelido opcional (vazio vira *"Desafiante"*); quando havia placar do
    rival no link, o resultado mostra a comparação lado a lado.
- **Escopo (19 treinos):** os 17 treinos cronometrados (7 de Cálculo, Vim
  Movimento/Edição, GDB Comandos/Saída, Shell Comandos, Regex Prática,
  Ler o erro, Caça ao WA, STL, Placar) mais **Digitação Código** e
  **Digitação Texto**. Ficam fora aulas (`*-learn`), Guia, Diário,
  Revisar, Pontos fracos (`typing-weak`), Referência e Contests. Nível
  automático sempre desligado; opção **Todos** (T92/T94) suportada.
- **Onde criar e abrir:** botão **Desafiar** na configuração de cada um
  dos 19 treinos (painel inline com escolha de início — agora, `+2 min`,
  `+5 min` ou horário `HH:MM` — e apelido opcional) e botão **Desafiar
  com meu placar** na tela de resultado. Sem tela separada de colar
  código; o hash é limpo da barra de endereço ao abrir (como na T58).
- **Histórico, configuração e rejogar:** a rodada de desafio entra
  normalmente no histórico, pontos fracos, Diário e revisão (como na
  T94). A configuração do desafio é temporária e não sobrescreve a
  configuração salva do usuário no `localStorage`. **Jogar de novo** gera
  uma seed nova normal e sai do modo desafio.
- **Compatibilidade entre versões:** payload com versão de formato
  (`v: 1`) e checksum automático das primeiras questões geradas. Link
  inválido/corrompido mostra aviso e abre o app normalmente; checksum
  divergente mostra aviso de versão diferente (sugerindo recarregar), mas
  ainda permite jogar.
- **Protótipo aprovado pelo dono (2026-12-06):**
  `docs/proposals/telas/b/desafio-digitacao.html`.

## Spec (rascunho; o passo de spec nomeia os testes)

- **AC-1**: **Codec do desafio** (`src/challenge/codec.ts`): codifica e
  decodifica `#challenge=<base64url>` com versão `v: 1`, id do treino
  (entre os 19 suportados), configuração do treino (com nível automático
  desligado), `seed`, `checksum` das primeiras questões geradas, e campos
  opcionais `startAt` (epoch ms), `author` (apelido, até 24 caracteres) e
  `rival` (placar resumido). Payload inválido ou versão desconhecida
  retorna erro controlado sem quebrar o app.
- **AC-2**: **Checksum determinístico** (`src/challenge/checksum.ts`):
  calcula um hash de 32 bits a partir das primeiras questões geradas para
  `(treino, config, seed)` em todos os 19 treinos. A mesma versão do app
  produz sempre o mesmo checksum; uma divergência é sinalizada na
  abertura do desafio com aviso de versão diferente, ainda permitindo
  jogar.
- **AC-3**: **Criação na configuração:** cada um dos 19 treinos tem um
  botão **Desafiar** ao lado de **Começar** que abre o painel inline para
  escolher início (Agora, `+2 min`, `+5 min` ou `HH:MM`), apelido
  opcional, copiar o link `#challenge=...` e entrar direto na sala de
  espera (ou começar imediatamente).
- **AC-4**: **Sala de espera (horário marcado):** abrir um link com
  `startAt` futuro mostra treino, configuração, autor e contagem
  regressiva pelo relógio injetado (`clock.wallTime()`), sem revelar a
  primeira questão; ao zerar, a rodada inicia automaticamente.
- **AC-5**: **Atraso e abertura sem horário:** abrir com `startAt` já
  passado mostra aviso de atraso e deixa jogar com tempo cheio,
  registrando o atraso (`+Xs`) no resultado e no texto copiável. Abrir
  sem `startAt` mostra a tela de desafio pronto (com placar do rival
  oculto, se houver) até a pessoa iniciar.
- **AC-6**: **Resultado, comparação e compartilhamento:** ao terminar um
  desafio, a tela de resultado mostra:
  - comparação lado a lado quando o link trazia `rival`;
  - botão **Copiar resultado** (texto compacto para chat);
  - botão **Desafiar com meu placar** (link com o placar atual);
  - **Jogar de novo** sai do modo desafio e gera seed nova normal.
- **AC-7**: **Isolamento da configuração e registro no histórico:** a
  rodada de desafio grava normalmente eventos, histórico, revisão e
  pontos fracos, mas não sobrescreve a configuração salva do usuário para
  aquele treino.
- **AC-8**: **Cobertura dos 19 treinos e link inválido:** abrir
  `#challenge=...` com payload corrompido mostra aviso e abre o app
  normalmente; o hash é limpo da barra de endereço após lido. Com a mesma
  seed e config, dois perfis diferentes recebem exatamente a mesma
  sequência de questões nos 19 treinos.

## Out of scope

- Servidor, ranking global ou sincronização de relógio via NTP.
- Aulas (`*-learn`), Guia, Diário, Revisar, Pontos fracos
  (`typing-weak`), Referência e Contests.
- Tela dedicada para colar código curto fora da URL.

## Files owned

- `src/challenge/` (novo: `types.ts`, `codec.ts`, `checksum.ts`,
  `summary.ts` e testes unitários + de propriedade)
- `src/ui/challenge/` (novo: painel de criação, sala de espera/abertura,
  comparação de resultado e testes de componente)
- `src/ui/App.tsx`, `src/ui/ConfigScreen.tsx`, `src/ui/ResultScreen.tsx`
  e as telas dos 19 treinos (botão **Desafiar**, props de desafio e ações
  no resultado)
- `tests/e2e/challenge.spec.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T93): …` (inclui ADR-T93-1 sobre formato do link e checksum)
- [ ] tests — `test(T93): …`
- [ ] models — `feat(T93): …`
- [ ] behaviour — `feat(T93): …`
- [ ] quality — `chore(T93): …` (`npm run check`, coverage e e2e)
- [ ] docs — `docs(T93): …`

## Log

- 2026-12-04: nota criada no refinamento da T90; falta refinar.
- 2026-12-06: refinada em `/grill-me` com o dono; decisões, spec em
  rascunho e protótipo aprovado (`docs/proposals/telas/b/desafio-digitacao.html`)
  registrados.
