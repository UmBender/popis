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
- Os quatro incômodos entram (a prioridade foi definida depois, nas
  respostas do grill):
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
- Respostas do grill:
  - Sucesso principal: **começar a treinar rápido**. A tela inicial unifica
    os próximos contests (fáceis de ver), um resumo/análise e um caminho
    curto para a próxima tarefa de treino.
  - Incômodo forte: informação demais na tela durante os treinos.
  - Navegação é o incômodo menos relevante: o teclado importa durante a
    prática, não no menu.
  - Coerência visual importa, sobretudo nos menus de configuração e nas
    aulas.
  - Aulas confusas: explicação, simulação rápida demais e prática, sem
    fluxo claro nem indicação do que ler ou fazer primeiro. No Vim, o
    exemplo toca sozinho ao abrir (600 ms por tecla) e o exercício toma o
    foco ao montar.
  - **Durante a rodada**, em todos os módulos, fica só o necessário para
    responder: questão, campo, opções, tempo e acertos. O retorno de erro
    ou pulada aparece por pouco tempo. Somem painéis, configurações,
    histórico e fila de veredictos; a análise vai para o resultado. A
    única dica visível é Esc para sair.
  - Entrega: a T59 continua **auditoria + proposta**. Tela de rodada, tela
    inicial e coerência de aulas e configurações são **requisitos já
    aceitos**: a proposta define como atendê-los, com protótipos. Notas e
    vereditos ficam só para o que está em aberto.
  - **Refatoração** para manutenibilidade e economia de tokens, restrita a
    `src/ui/` e CSS, junto com a reformulação. A auditoria mede o antes.
  - Criar uma **task separada** para refatorar os arquivos grandes fora
    desse recorte: [[T60 Refatoração dos arquivos grandes]].
  - **Próximo treino** na tela inicial: o próximo bloco do Treino do dia,
    com o treino, o motivo em uma linha e a duração; Enter começa. Com o
    plano do dia concluído, sugere continuar o último treino usado.
  - **Resumo** na tela inicial: constância (dias com treino nos últimos
    7), até 3 habilidades mais fracas e a tendência contra a semana
    anterior; o detalhe fica na Evolução (a auditoria confere que dados
    permitem comparar a tendência de forma justa). **Contests:** os que
    estão acontecendo e os **5 próximos**, com data, hora e quanto falta,
    mais um link para a Agenda.
  - **Aulas** (Vim, GDB, Shell, Regex), um fluxo só em três etapas:
    **Entender → Ver → Praticar**. Só a etapa atual aparece, com um
    indicador. Em *Ver* nada toca sozinho: o exemplo avança passo a passo
    por tecla, mostrando o que foi digitado e o que mudou, com reprodução
    automática opcional. *Praticar* só recebe o foco quando a pessoa chega
    nela. Dá para voltar e pular; aula concluída pode abrir na prática.
    (Muda o autoplay do ADR-T16-1: ADR novo na task de implementação.)
  - **Navegação** reduzida: a proposta trata só de como chegar à tela
    inicial e voltar a ela, e se vale reagrupar as pastas. Busca global,
    paleta de comandos, atalhos novos e itens fixados ou recentes ficam
    fora do escopo; os atalhos atuais não mudam. A **busca da Referência**
    (C++ e Python) é mantida.
  - **Direções visuais** prototipadas: **A**, terminal refinado (escala
    única de tipografia e espaçamento, componentes iguais), e **B**,
    interface limpa (sem elementos de terminal, mais respiro, um cartão
    por vez, monoespaçada só em código e comandos). O dono escolhe depois
    de ver as duas lado a lado; começa pela A. Cada uma com as cinco telas
    da AC-6.
  - **Celular:** desktop primeiro. Tudo o que se aplica ao toque (como
    Aritmética, Álgebra e Estimativa) continua **plenamente funcional**,
    sem rolagem horizontal. A tela inicial ganha protótipo próprio para
    tela estreita.
  - **Quando a tela inicial aparece:** sempre ao abrir ou recarregar o
    app (links diretos para a Referência continuam valendo). Critério de
    sucesso: **do app recém-aberto ao treino rodando, um único Enter**.
  - **Casos concretos para o diagnóstico**, apontados pelo dono com
    capturas:
    1. **Revisar:** a lista "Comandos de Vim vencidos" é incompreensível
       ("chegar ao `:` com 2 teclas"). O rótulo (`formatVimCardLabel`) não
       mostra o texto nem a posição do cursor, as crases aparecem cruas e
       a tela só oferece "Acertei"/"Errei".
    2. **Evolução:** os seletores de configuração são ilegíveis
       (`words:en:200:time:60:false:false:false (78)`).
    3. **Referência:** tudo parece apertado e sobrecarregado.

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
  Para cada um dos quatro incômodos e para as aulas, problemas concretos
  com a tela e a captura que os mostram. Inclui números tirados do
  código, com o comando que os gerou:
  - tamanhos de fonte, espaçamentos e larguras distintos em `app.css`;
  - regras de CSS usadas por uma tela só;
  - profundidade e número de cliques do menu até cada treino;
  - o que o app mostra ao abrir hoje e o que fica escondido;
  - o que continua na tela durante a rodada, em cada módulo;
  - para a refatoração de `src/ui/` e CSS: tamanho dos arquivos,
    duplicação (ex.: laços de timer e os quatro `LearnDrill`) e quantos
    arquivos e linhas é preciso ler para mudar uma tela.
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
  resolve. Onde há um requisito já aceito (AC-9), as ideias do grupo
  tratam só do que continua em aberto; não repõem o requisito em votação:
  - **tela inicial**: o que a pessoa vê ao abrir (Treino do dia,
    recomendações, sequência, último treino);
  - **navegação**: como chegar à tela inicial e voltar a ela, e o
    agrupamento das pastas;
  - **hierarquia e densidade**: um layout de treino comum (área de
    questão, timer, placar) e o que sai ou recolhe;
  - **sistema de design**: escala de tipografia e espaçamento, componentes
    comuns (botão, cartão, tabela, faixa de aviso), e o plano para
    migrar as telas sem quebrar os testes;
  - **aulas**: o fluxo Entender → Ver → Praticar num componente comum;
  - **identidade visual**: as direções A e B, comparadas.
  - *Teste:* `tests/ui-proposal.test.ts` ("screens redesign proposal
    covers every required group", "every redesign idea cites a diagnosed
    problem").
- **AC-6**: **Protótipos das direções visuais.** Cada direção da AC-5 tem
  um protótipo estático (HTML + CSS, sem build) em
  `docs/proposals/telas/<direção>/`, com a tela inicial, o menu, uma
  tela de treino (ex.: Aritmética), uma tela de aula e uma de
  configuração de treino; a tela inicial também em largura de celular.
  Os protótipos usam só cores da paleta de origem do ADR-0001; um token novo aparece marcado como "precisa de
  ADR". *Verificação:* revisão do dono, com as capturas lado a lado na
  proposta.
- **AC-7**: **Plano de migração.** A *Recommended short list* ordena as
  ideias em tasks pequenas, cada uma entregável sozinha com a `main`
  verde, e diz quais testes de componente e e2e cada uma deve tocar
  (seletores por papel e texto em vez de classe CSS, para a reformulação
  não exigir reescrever testes). *Verificação:* revisão do dono.
- **AC-8**: **Decisões para o dono.** A seção lista o que a pontuação não
  resolve: direção A ou B, a fonte, o agrupamento das pastas, quais
  tokens novos aceitar e a ordem das tasks. *Verificação:* revisão do dono.
- **AC-9**: **Requisitos já aceitos.** A proposta ganha a seção
  *Accepted requirements*, fora do ranking e sem veredito: tela inicial
  (quando aparece, um Enter, próximo treino, resumo, 5 contests), rodada
  limpa, aulas em três etapas, coerência das telas de configuração,
  celular e refatoração de `src/ui/` e CSS. Cada um diz como será
  atendido, em que task do plano da AC-7 entra e qual teste vai provar
  na implementação.
  - *Teste:* `tests/ui-proposal.test.ts` ("screens redesign proposal
    plans every accepted requirement").

## Out of scope

- Mudar qualquer tela, CSS ou componente de `src/ui/`.
- Busca global, paleta de comandos, atalhos novos e itens fixados ou
  recentes. A busca da Referência continua existindo.
- Escrever ADRs de identidade visual: eles nascem nas tasks de
  implementação aceitas.
- Criar as notas das tasks de implementação: isso acontece depois dos
  vereditos, num commit `docs:` na `main`.
- Refatorar os arquivos grandes fora de `src/ui/`:
  [[T60 Refatoração dos arquivos grandes]].
- O teto estimado implausível
  ([[T61 Evolução - teto estimado implausível]]), os verbetes e links da
  Referência ([[T62 Referência - ampliação de C++ e Python]]) e o KACTL
  ([[T63 Referência - KACTL]]).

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
- 2026-11-28: spec reaberto num grill com o dono (ver *Respostas do
  grill*). Antes, foram avaliadas duas fontes externas: `taste-skill`
  (voltada a landing pages, sorteia paleta e registra hook `Stop`; não
  instalar) e `awesome-design-md` (sem código; só referência de formato).
  A pesquisa de sites semelhantes teve evidência fraca (muitas páginas
  não carregaram). Ideias a considerar, não verificadas: início em um
  Enter e questões mais lentas com atalho para treiná-las (QuantVault,
  Zetamac), Aprender/Praticar/Testar (ShortcutFoo), progresso resumido
  por módulo (USACO Guide).
