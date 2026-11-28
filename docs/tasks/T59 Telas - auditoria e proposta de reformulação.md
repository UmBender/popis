---
id: T59
title: Telas - auditoria e proposta de reformulação
status: ready
depends_on: []
branch: task/T59-screens-redesign-proposal
adrs: []
tags: [task, research, ui]
---

# T59 Telas - auditoria e proposta de reformulação

## Goal

O popis cresceu tela a tela: hoje são 13 pastas e mais de 30 itens no menu
(`src/ui/shell/sections.ts`), e o `src/ui/app.css` passa de 3.700 linhas.
Cada módulo (Vim, GDB, Shell, Regex, Maratona, Digitação…) chegou com
layout, espaçamento e componentes próprios. Esta task **não muda o app**.
Ela levanta como as telas estão, aponta os problemas e escreve uma
proposta para o dono decidir: `docs/proposals/Reformulação das telas.md`,
feita a partir de `docs/templates/Proposal.md`, com ideias pontuadas por
valor ÷ custo. Depois dos vereditos, as ideias aceitas viram tasks de
implementação (as próximas tasks livres), como aconteceu com
[[Datilografia para programação]].

## Decisões do dono (2026-11-28)

- Formato: auditoria + proposta primeiro, implementação depois.
- Os quatro incômodos entram, sem prioridade entre eles:
  1. **Tela inicial e painel**: a entrada (Treino do dia, Evolução,
     recomendações) não orienta a pessoa;
  2. **Densidade e hierarquia**: telas poluídas, sem foco claro no
     treino em si;
  3. **Inconsistência visual**: cada tela parece de uma época diferente;
  4. **Navegação e menu**: muitas pastas e itens, difícil achar as coisas.
- A **identidade visual pode mudar**: tipografia, estilo geral e tokens
  novos. As cores continuam saindo da paleta Kanagawa Dragon de origem
  (ADR-0001). Um token novo ou uma mudança de identidade exige um ADR novo
  que emende o ADR-0001, escrito só na task de implementação aceita.

## Spec

- **AC-1**: **Mapa das telas** em `docs/architecture/Telas.md`, uma nota
  viva que continua útil depois da reformulação:
  - uma linha por item do menu (todo `ItemId` de `SECTIONS`), com a
    pasta, o componente, os estados da tela (menu, jogo, resultado,
    Aprender…), se funciona no toque e um link para a captura;
  - os componentes comuns que já existem (ADR-T18-1, ADR-T19-1) e quais
    telas os usam ou os reimplementam.
  - *Teste:* `tests/ui-proposal.test.ts` ("screens map lists every menu
    item"). O teste lê `SECTIONS` para que um item novo no menu obrigue a
    atualizar o mapa.
- **AC-2**: **Capturas reproduzíveis.** `scripts/screenshots.mjs`
  (Playwright, sem dependência nova) abre o build local e captura cada
  item do menu e seus estados principais, em desktop (1440×900) e celular
  (390×844), em `docs/attachments/telas/<data>/`. O mesmo script serve
  depois para comparar antes e depois de cada task de implementação.
  `npm run screenshots` roda o script.
  - *Verificação:* o dono roda o comando e confere as capturas. O script
    fica fora do `check`.
- **AC-3**: **Auditoria medida**, numa seção *Diagnóstico* da proposta.
  Para cada um dos quatro incômodos, problemas concretos com a tela e a
  captura que os mostram. Inclui números tirados do código, com o
  comando que os gerou:
  - tamanhos de fonte, espaçamentos e larguras distintos em `app.css`;
  - regras de CSS usadas por uma tela só;
  - profundidade e número de cliques do menu até cada treino;
  - o que a tela inicial mostra hoje e o que fica escondido.
  - *Verificação:* revisão do dono.
- **AC-4**: **A proposta segue o modelo.** O arquivo tem o frontmatter do
  modelo (`task: "[[T59 Telas - auditoria e proposta de reformulação]]"`,
  `status: awaiting-verdicts`) e as seções *Limits every idea is
  measured against*, *How the ideas are scored*, *Ranking*, *Recommended
  short list*, *Decisions for the owner* e *Ideas*, além de *Diagnóstico*.
  *Teste:* `tests/ui-proposal.test.ts` ("screens redesign proposal
  follows the proposal template").
- **AC-5**: **Cobertura mínima de ideias.** Pelo menos uma ideia `### U<n>`
  para cada grupo, e cada ideia cita o problema do *Diagnóstico* que
  resolve:
  - **tela inicial**: o que a pessoa vê ao abrir (Treino do dia,
    recomendações, sequência, último treino);
  - **navegação**: reagrupar as pastas, busca ou paleta de comandos por
    teclado, atalhos, itens recentes ou fixados;
  - **hierarquia e densidade**: um layout de treino comum (área de
    questão, timer, placar) e o que sai ou recolhe;
  - **sistema de design**: escala de tipografia e espaçamento, componentes
    comuns (botão, cartão, tabela, faixa de aviso), e o plano para
    migrar as telas sem quebrar os testes;
  - **identidade visual**: pelo menos duas direções, comparadas.
  - *Teste:* `tests/ui-proposal.test.ts` ("screens redesign proposal
    covers every required group", "every redesign idea cites a diagnosed
    problem").
- **AC-6**: **Protótipos das direções visuais.** Cada direção da AC-5 tem
  um protótipo estático (HTML + CSS, sem build) em
  `docs/proposals/telas/<direção>/`, com a tela inicial, o menu e uma
  tela de treino (ex.: Aritmética). Os protótipos usam só cores da paleta
  de origem do ADR-0001; um token novo aparece marcado como "precisa de
  ADR". *Verificação:* revisão do dono, com as capturas lado a lado na
  proposta.
- **AC-7**: **Plano de migração.** A *Recommended short list* ordena as
  ideias em tasks pequenas, cada uma entregável sozinha com a `main`
  verde, e diz quais testes de componente e e2e cada uma deve tocar
  (seletores por papel e texto em vez de classe CSS, para a reformulação
  não exigir reescrever testes). *Verificação:* revisão do dono.
- **AC-8**: **Decisões para o dono.** A seção lista o que a pontuação não
  resolve: manter ou não o estilo de terminal, a fonte, menu lateral ou
  outra navegação, prioridade do celular, quais tokens novos aceitar e a
  ordem das tasks. *Verificação:* revisão do dono.

## Out of scope

- Mudar qualquer tela, CSS ou componente de `src/ui/`.
- Escrever ADRs de identidade visual: eles nascem nas tasks de
  implementação aceitas.
- Criar as notas das tasks de implementação: isso acontece depois dos
  vereditos, num commit `docs:` na `main`.

## Files owned

- `docs/architecture/Telas.md`
- `docs/proposals/Reformulação das telas.md`
- `docs/proposals/telas/` (protótipos)
- `docs/attachments/telas/` (capturas)
- `scripts/screenshots.mjs` e o script `screenshots` no `package.json`
- `tests/ui-proposal.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T59): specify screens audit and redesign proposal`
- [ ] tests — `test(T59): check screens map and redesign proposal`
- [ ] models — pulado: a task não tem tipos nem código de produção.
- [ ] behaviour — `feat(T59): add screenshot script` e
      `docs(T59): audit screens and propose redesign`
- [ ] quality — `chore(T59): pass check`
- [ ] docs — `docs(T59): record screens redesign proposal log`

## Log

- 2026-11-28: task criada a pedido do dono, que respondeu ao formato,
  aos incômodos e aos limites (ver *Decisões do dono*). Sem dependências:
  fica `ready`.
