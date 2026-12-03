---
title: Reformulação das telas
task: "[[T59 Telas - auditoria e proposta de reformulação]]"
date: 2026-12-02
status: awaiting-verdicts
tags: [proposal]
---

# Reformulação das telas

O dono decide como reformular as telas do popis: o que muda na tela inicial,
na rodada, nas aulas, no menu e na identidade visual. O que o dono já aceitou
está em *Accepted requirements* e não entra em votação; o *Ranking* trata só
do que continua em aberto. O mapa das telas está em [[Telas]] e as capturas
em `docs/attachments/telas/2026-12-02/` (`npm run screenshots`). Os dois
protótipos de identidade estão em `docs/proposals/telas/a/` e
`docs/proposals/telas/b/`.

## Limits every idea is measured against

- **Cores:** só as da paleta Kanagawa Dragon de origem (ADR-0001). Token novo
  ou mudança de identidade exige um ADR que emende o ADR-0001, escrito na
  task de implementação aceita, não aqui.
- **Pureza:** tudo fora de `src/ui/` continua TypeScript puro. Esta
  reformulação mexe só em `src/ui/` e CSS; os arquivos grandes de fora vão
  para [[T60 Refatoração dos arquivos grandes]].
- **Atalhos atuais não mudam.** Sem busca global, paleta de comandos nem
  itens fixados ou recentes. A busca da Referência fica.
- **Testes não se enfraquecem.** Cada task entrega com a `main` verde; os
  testes de componente e e2e usam papel e texto, não classe CSS.
- **Celular:** o que funciona no toque hoje continua plenamente funcional,
  sem rolagem horizontal.
- **Orçamento de refatoração (antes):** `src/ui/app.css` com 3869 linhas e
  588 seletores de classe; 21 arquivos de `src/ui` com `setInterval`; quatro
  `LearnDrill` somando 1979 linhas. Cada task não pode aumentar esses
  números.

## How the ideas are scored

- **Value** 1–5 para a pessoa que treina.
- **Cost** = size (S 1, M 2, L 4) + risk para o objetivo do projeto (low 0,
  medium 1, high 2).
- **Score** = value ÷ cost.

## Diagnóstico

Cada problema aponta a tela, a captura e o comando que gerou o número. Os
comandos rodam na raiz do repositório, em 2026-12-02.

### D1 A abertura cai na configuração do último modo

- **Grupo** — home
- **Tela** — abertura do app (`inicio`), que mostra a configuração do último
  modo usado, sem orientar a pessoa
- **Captura** — [desktop](../attachments/telas/2026-12-02/inicio-menu-desktop.png)
  e [celular](../attachments/telas/2026-12-02/inicio-menu-mobile.png)
- **Medida** — `grep -n "firstItem" src/ui/App.tsx`: o item inicial vem de
  `firstItem(loadPrefs(store), settings.mode)`; não existe tela de entrada.
  Do app aberto ao treino rodando: escolher o item, ajustar e clicar em
  Começar, no mínimo 2 ações.

### D2 O Treino do dia e as recomendações ficam escondidos num item da árvore

- **Grupo** — home
- **Tela** — Treino do dia (`daily`)
- **Captura** — [desktop](../attachments/telas/2026-12-02/daily-menu-desktop.png)
- **Medida** — `wc -l src/ui/DailyScreen.tsx src/ui/Recommendations.tsx`:
  411 e 33 linhas. O plano do dia, o motivo de cada bloco e a sequência só
  aparecem depois de abrir a pasta Hoje; nada diz o que fazer a seguir.

### D3 Os contests moram numa pasta de um item só, longe da entrada

- **Grupo** — home
- **Tela** — Agenda (`contests`)
- **Captura** — [desktop](../attachments/telas/2026-12-02/contests-menu-desktop.png)
- **Medida** — `grep -n '"agenda"' src/ui/shell/sections.ts`: a pasta
  Agenda tem 1 item; para ver o próximo contest são 2 cliques (pasta e item).

### D4 A rodada mostra mais do que o necessário para responder

- **Grupo** — density
- **Tela** — rodada de Aritmética (`arithmetic`, jogo) e dos demais modos
- **Captura** — [desktop](../attachments/telas/2026-12-02/arithmetic-jogo-desktop.png)
  e [Vim](../attachments/telas/2026-12-02/vim-motion-jogo-desktop.png)
- **Medida** — `grep -n "Queue\|RoundBar\|skipped" src/ui/GameScreen.tsx`: a
  rodada tem barra de tempo e acertos, fila de veredictos e a linha
  "Pulada" que não some; a barra de status ainda lista as dicas de
  `ROUND_HINTS` (`grep -n "ROUND_HINTS" src/ui/keys.ts`). O dono quer só
  questão, campo, opções, tempo e acertos.

### D5 A Referência é apertada e sobrecarregada

- **Grupo** — density
- **Tela** — Referência: C++, Python e KACTL (`ref-cpp`, `ref-py`,
  `ref-kactl`)
- **Captura** — [desktop](../attachments/telas/2026-12-02/ref-cpp-menu-desktop.png)
- **Medida** — `grep -cE "^\s*\.ref-" src/ui/app.css`: 46 regras só da
  Referência, em `RefScreen.tsx` de 265 linhas; busca, filtros e verbete
  disputam a mesma largura.

### D6 Os seletores de configuração da Evolução e a lista de Revisar são ilegíveis

- **Grupo** — density
- **Tela** — Evolução (`progress`) e Revisar (`review`)
- **Captura** — [Evolução](../attachments/telas/2026-12-02/progress-menu-desktop.png)
  e [Revisar](../attachments/telas/2026-12-02/review-menu-desktop.png)
- **Medida** — `wc -l src/ui/progress/ProgressScreen.tsx`: 415 linhas. Na
  Evolução, o seletor mostra a chave crua da configuração
  (`words:en:200:time:60:false:false:false (78)`). Em Revisar, `formatVimCardLabel`
  (`grep -n "formatVimCardLabel" src/storage/review.ts`) devolve só
  "chegar ao `:` com 2 teclas": sem o texto, sem a posição do cursor, com as
  crases cruas, e a tela só oferece Acertei e Errei.

### D7 Cada tela usa a sua própria escala de tipografia, espaçamento e largura

- **Grupo** — consistency
- **Tela** — todas; mais visível ao alternar entre Cálculo, Vim e Maratona
- **Captura** — [Aritmética](../attachments/telas/2026-12-02/arithmetic-menu-desktop.png),
  [GDB](../attachments/telas/2026-12-02/gdb-commands-menu-desktop.png) e
  [STL](../attachments/telas/2026-12-02/stl-menu-desktop.png)
- **Medida** — `grep -ohE "font-size: *[^;]+" src/ui/app.css | sort -u | wc -l`:
  25 tamanhos de fonte distintos;
  `grep -ohE "(padding|margin|gap): *[^;]+" src/ui/app.css | sort -u | wc -l`:
  76 valores de espaçamento distintos;
  `grep -ohE "(max-width|min-width|width): *[0-9.]+(px|rem|ch|em)" src/ui/app.css | sort -u | wc -l`:
  18 larguras fixas distintas.

### D8 O CSS é quase todo de uma tela só e cresce a cada módulo

- **Grupo** — consistency
- **Tela** — Vim, GDB, Shell, Regex e Referência
- **Captura** — [Vim](../attachments/telas/2026-12-02/vim-edit-menu-desktop.png) e
  [Regex](../attachments/telas/2026-12-02/regex-practice-menu-desktop.png)
- **Medida** — `grep -cE "^\s*[.#][A-Za-z][^{]*\{" src/ui/app.css`: 588
  regras em 3869 linhas (`wc -l src/ui/app.css`);
  `grep -cE "^\s*\.vim-" src/ui/app.css`: 62 só do Vim;
  `grep -cE "^\s*\.(gdb|shell|regex)-" src/ui/app.css`: 99 de GDB, Shell e
  Regex. Mudar uma tela exige ler o componente e um trecho de um CSS único.

### D9 O timer e o laço de rodada são copiados em cada tela

- **Grupo** — consistency
- **Tela** — todas as rodadas
- **Captura** — [Texto](../attachments/telas/2026-12-02/text-jogo-desktop.png) e
  [Caça ao WA](../attachments/telas/2026-12-02/wa-hunt-jogo-desktop.png)
- **Medida** — `grep -rlE "setInterval" src/ui`: 21 arquivos com seu próprio
  laço de intervalo. `grep -rl "RoundBar" src/ui`: 14 arquivos de tela usam a barra
  comum (16 resultados, menos o próprio `RoundBar.tsx` e um teste), mas cada
  um monta o timer por conta própria. Os testes de cada tela
  repetem o relógio falso (`vi.useFakeTimers()`).

### D10 O menu tem 12 pastas e 33 itens, com rótulos repetidos

- **Grupo** — navigation
- **Tela** — árvore do menu em todas as telas
- **Captura** — [desktop](../attachments/telas/2026-12-02/inicio-menu-desktop.png)
  e [celular](../attachments/telas/2026-12-02/inicio-menu-mobile.png)
- **Medida** — `grep -cE "^    \"[a-z]+\",$|^  \[\"(hoje|agenda)\"" src/ui/shell/sections.ts`:
  12 pastas, mais os 33 itens do mapa [[Telas]]. Rótulos repetidos (Aprender, Comandos) precisam de
  `ariaLabel` (`grep -n "ariaLabel" src/ui/shell/sections.ts`). Profundidade
  de 2 níveis (pasta, item); de um item ao treino rodando são 1 clique e
  Começar. Importa menos que o resto: o teclado vale durante a prática.

### D11 Nas aulas não há ordem clara entre explicação, exemplo e prática

- **Grupo** — lessons
- **Tela** — Aprender do Vim (`vim-learn`), GDB, Shell e Regex
- **Captura** — [Vim](../attachments/telas/2026-12-02/vim-learn-menu-desktop.png),
  [GDB](../attachments/telas/2026-12-02/gdb-learn-menu-desktop.png),
  [Shell](../attachments/telas/2026-12-02/shell-learn-menu-desktop.png) e
  [Regex](../attachments/telas/2026-12-02/regex-learn-menu-desktop.png)
- **Medida** — `grep -n "STEP_MS" src/ui/vim/LearnDrill.tsx`: o exemplo
  avança uma tecla a cada 600 ms, sozinho, ao abrir (ADR-T16-1);
  `grep -nE "\.focus\(\)" src/ui/vim/LearnDrill.tsx`: 3 chamadas que dão o
  foco ao exercício enquanto a pessoa ainda lê; as três partes aparecem
  juntas na mesma tela, sem indicação do que ler ou fazer primeiro.

### D12 Os quatro `LearnDrill` são cópias da mesma ideia

- **Grupo** — lessons
- **Tela** — as quatro telas Aprender
- **Captura** — [Vim](../attachments/telas/2026-12-02/vim-learn-menu-desktop.png) e
  [GDB](../attachments/telas/2026-12-02/gdb-learn-menu-desktop.png)
- **Medida** — `wc -l src/ui/vim/LearnDrill.tsx src/ui/gdb/LearnDrill.tsx src/ui/shell-drill/LearnDrill.tsx src/ui/regex/LearnDrill.tsx`:
  560 + 464 + 435 + 520 = 1979 linhas, cada uma com lista de lições, estado
  da etapa, timer e foco próprios. Ler uma aula inteira custa um arquivo de
  400 a 560 linhas mais o trecho do CSS; mudar o fluxo exige mexer em quatro
  lugares.

### D13 A tendência e a constância não têm um lugar único

- **Grupo** — home
- **Tela** — Evolução (`progress`) e Treino do dia (`daily`)
- **Captura** — [Evolução](../attachments/telas/2026-12-02/progress-menu-desktop.png)
- **Medida** — `grep -rliE "streak|sequência|dias seguidos|constância|semana" src/ui src/storage`:
  só `DailyScreen.tsx`, `progress/ProgressScreen.tsx` e um teste citam
  sequência ou semana; não há resumo de constância nem tendência na entrada.
  Comparar a semana com a anterior de forma justa exige comparar tentativas
  na mesma configuração e no mesmo nível, o que o resumo precisa respeitar
  (a Evolução já agrupa por configuração).

## Accepted requirements

Já aceitos pelo dono: fora do ranking e sem veredito. Cada um diz como será
atendido, em que task do plano entra e qual teste vai prová-lo.

### R1 Tela inicial

- **Como** — A tela inicial aparece sempre ao abrir ou recarregar o app (links
  diretos para a Referência continuam valendo). Mostra o próximo bloco do
  Treino do dia (treino, motivo em uma linha e duração) e Enter começa: do app
  recém-aberto ao treino rodando, um único Enter. Com o plano do dia concluído,
  sugere continuar o último treino usado. Resume a constância (dias com treino
  nos últimos 7), até 3 habilidades mais fracas e a tendência contra a semana
  anterior, com o detalhe na Evolução. Lista os contests que estão acontecendo
  e os 5 próximos, com data, hora e quanto falta, mais um link para a Agenda.
  No computador, a tela inicial cabe inteira na janela, em colunas e sem
  rolagem (conferido nos protótipos a partir de 1280×720).
- **Task** — M2
- **Teste** — `src/ui/App.test.tsx` (abrir mostra a tela inicial e Enter
  começa o bloco) e `tests/e2e/identity.spec.ts` (do app aberto ao treino com
  um Enter).

### R2 Rodada limpa

- **Como** — Em todos os módulos, durante a rodada ficam só a questão, o campo,
  as opções, o tempo e os acertos. O retorno de erro ou pulada aparece por
  pouco tempo. Somem painéis, configurações, histórico e fila de veredictos; a
  análise vai para o resultado. A única dica visível é Esc para sair.
- **Task** — M3
- **Teste** — `src/ui/TypingScreen.test.tsx` (sem fila nem histórico durante
  a rodada) e `tests/e2e/coherence.spec.ts` (os mesmos elementos em todos os
  módulos).

### R3 Aulas em três etapas

- **Como** — As aulas de Vim, GDB, Shell e Regex seguem um fluxo só em três
  etapas: Entender, Ver e Praticar. Só a etapa atual aparece, com um
  indicador. Em Ver nada toca sozinho: o exemplo avança passo a passo por
  tecla, mostrando o que foi digitado e o que mudou, com reprodução
  automática opcional. Praticar só recebe o foco quando a pessoa chega nela.
  Dá para voltar e pular; aula concluída pode abrir na prática. Muda o
  autoplay do ADR-T16-1: ADR novo na task de implementação.
- **Task** — M4
- **Teste** — `src/ui/VimScreenLearn.test.tsx` e
  `src/ui/GdbScreenLearn.test.tsx` (nada toca sozinho; o foco só vai ao
  exercício em Praticar).

### R4 Telas de configuração coerentes

- **Como** — As telas de configuração (modos de questão, Digitação, Evolução)
  usam os mesmos componentes comuns de campo, grupo de opções e botão
  Começar, na mesma ordem e no mesmo espaçamento; os seletores mostram
  nomes legíveis, nunca a chave crua.
- **Task** — M5
- **Teste** — `src/ui/coherence.test.tsx` e `tests/e2e/progress.spec.ts`
  (o seletor da Evolução mostra texto legível).

### R5 Celular

- **Como** — Desktop primeiro. O que se aplica ao toque (Aritmética, Álgebra,
  Estimativa e demais itens com `touch`) continua plenamente funcional, sem
  rolagem horizontal, e a tela inicial tem layout próprio para tela estreita.
- **Task** — M2 e M7
- **Teste** — `tests/e2e/mobile.spec.ts` (sem rolagem horizontal nas telas
  de toque e tela inicial em 390 px).

### R6 Refatoração de src/ui e CSS

- **Como** — Refatoração restrita a `src/ui/` e CSS, junto com a reformulação:
  um hook de timer comum, um componente de aula comum, componentes comuns de
  tela e CSS por componente, sem aumentar o orçamento medido em *Limits*.
  Cada task só entrega com os testes existentes passando e sem renomear
  seletores de teste.
- **Task** — M1
- **Teste** — `tests/colors.test.ts` e `src/ui/coherence.test.tsx` (mesmas
  garantias antes e depois; o tamanho de `app.css` só cai).

## Ranking

O dono preenche *Verdict* com `accepted`, `later` ou `rejected`.

| # | Idea | Value | Size | Risk | Cost | Score | Verdict |
|---|------|-------|------|------|------|-------|---------|
| 1 | U1 Faixa de sequência e último treino na abertura | 4 | S | low | 1 | 4.00 | pending |
| 2 | U2 Recomendações com o motivo em uma linha | 3 | S | low | 1 | 3.00 | pending |
| 3 | U3 A marca leva à tela inicial | 3 | S | low | 1 | 3.00 | pending |
| 4 | U4 Reagrupar as pastas do menu | 2 | M | medium | 3 | 0.67 | pending |
| 5 | U5 Layout de rodada comum | 5 | L | medium | 5 | 1.00 | pending |
| 6 | U6 Revisar com cartão legível | 4 | M | low | 2 | 2.00 | pending |
| 7 | U7 Referência com respiro | 3 | M | low | 2 | 1.50 | pending |
| 8 | U8 Evolução com seletor legível | 3 | S | low | 1 | 3.00 | pending |
| 9 | U9 Escala única de tipografia e espaçamento | 4 | M | medium | 3 | 1.33 | pending |
| 10 | U10 Componentes comuns de interface | 4 | L | medium | 5 | 0.80 | pending |
| 11 | U11 Hook de timer comum | 3 | M | low | 2 | 1.50 | pending |
| 12 | U12 Componente de aula comum | 4 | L | medium | 5 | 0.80 | pending |
| 13 | U13 Exemplo passo a passo com o que mudou | 3 | M | low | 2 | 1.50 | pending |
| 14 | U14 Escolher a identidade: direção A ou direção B | 4 | L | high | 6 | 0.67 | pending |
| 15 | U15 Fonte de texto e de código | 2 | S | low | 1 | 2.00 | pending |

## Recommended short list

Tasks pequenas, cada uma entregável sozinha com a `main` verde. A ordem
sugerida é a da tabela; M1 vem primeiro porque as outras usam o que ela cria.
Os testes usam papel e texto (`getByRole`, `getByText`), não classe CSS, para
a reformulação não exigir reescrever testes.

| Task | Ideias | Requisitos | Testes |
|------|--------|------------|--------|
| M1 Base: tokens, componentes e hook de timer | U9, U10, U11 | R6 | `tests/colors.test.ts`, `src/ui/coherence.test.tsx` |
| M2 Tela inicial | U1, U2, U3 | R1, R5 | `src/ui/App.test.tsx`, `tests/e2e/identity.spec.ts`, `tests/e2e/mobile.spec.ts` |
| M3 Rodada limpa | U5 | R2 | `src/ui/TypingScreen.test.tsx`, `tests/e2e/coherence.spec.ts` |
| M4 Aulas em três etapas | U12, U13 | R3 | `src/ui/VimScreenLearn.test.tsx`, `src/ui/GdbScreenLearn.test.tsx`, `src/ui/ShellScreenLearn.test.tsx`, `src/ui/RegexScreenLearn.test.tsx` |
| M5 Configuração, Revisar, Evolução e Referência legíveis | U6, U7, U8 | R4 | `src/ui/coherence.test.tsx`, `src/ui/RefScreen.test.tsx`, `tests/e2e/progress.spec.ts` |
| M6 Navegação e pastas | U4 | — | `src/ui/shell/sections.test.ts`, `src/ui/shell/Shell.test.tsx` |
| M7 Identidade visual | U14, U15 | R5 | `tests/colors.test.ts`, `tests/e2e/mobile.spec.ts` |

## Decisions for the owner

Perguntas que a pontuação não resolve:

**Decidido em 2026-12-03:** o dono escolheu a **direção B**, depois de ver
os protótipos ajustados (item 1). Também decidiu: **menos pastas, mantendo os grupos de tópicos** (item 3;
protótipo em `docs/proposals/telas/b/menu.html`, com Hoje, Cálculo,
Código, Maratona, Referência e Agenda); a **ordem** sugerida,
M1 a M7 (item 5); e a tendência comparada só na mesma configuração e nível
(item 6). Escolheu ainda a **fonte**: Inter na interface e
Hack no código (item 2), e aceitou as cores de sintaxe, com três **tokens**
novos: `--code-keyword`, `--code-type` e `--code-number` (item 4;
`docs/proposals/telas/b/codigo.html`), a registrar em ADR na implementação.

1. **Direção A ou direção B.** Veja os protótipos lado a lado (`inicio.html`,
   `menu.html`, `treino.html`, `aula.html`, `configuracao.html` e
   `inicio-celular.html` em cada pasta). A é a mais barata e a mais próxima do
   app de hoje; B muda mais, tem mais respiro e pede mais testes de layout.
2. **A fonte.** Manter a monoespaçada em tudo (A) ou usar uma fonte de texto
   para a interface e a monoespaçada só em código e comandos (B). Uma fonte
   nova não pode vir de CDN; o ADR da task diz de onde ela vem.
3. **O agrupamento das pastas.** Manter as 12 pastas ou reunir em menos (por
   exemplo: Treino do dia, Cálculo, Código e ferramentas, Maratona, Referência
   e Agenda). Os atalhos numéricos atuais não mudam.
4. **Quais tokens novos aceitar.** A proposta usa só cores da paleta de
   origem; os protótipos marcam como "precisa de ADR" qualquer token novo
   (por exemplo, um segundo nível de superfície). Cada token vira um ADR que
   emenda o ADR-0001.
5. **A ordem das tasks.** Sugestão: M1, M2, M3, M4, M5, M6, M7. Alternativa:
   começar por M2 e M3, que entregam o valor visível mais cedo, e deixar M1
   crescer junto, ao custo de refazer algumas telas.
6. **Estimativa justa da tendência** (R1): comparar só as tentativas da mesma
   configuração e do mesmo nível, ou mostrar a tendência geral de acertos por
   minuto. Recomendação: a primeira.

## Ideas

### U1 Faixa de sequência e último treino na abertura

- **Group** — home
- **Value** — 4. A pessoa vê a constância e o último treino ao abrir, sem
  procurar na Evolução.
- **Problem** — D1, D13: a abertura não orienta e a constância fica na Evolução.
- **Size** — S: uma faixa de leitura na tela inicial de M2, com dados que o
  `store` já tem.
- **Risk** — low: só lê dados existentes.

### U2 Recomendações com o motivo em uma linha

- **Group** — home
- **Value** — 3. Cada recomendação diz por que aparece, em uma linha.
- **Problem** — D2: o plano do dia e o motivo ficam escondidos.
- **Size** — S: `Recommendations.tsx` tem 33 linhas; muda o texto e o lugar.
- **Risk** — low.

### U3 A marca leva à tela inicial

- **Group** — navigation
- **Value** — 3. Um jeito óbvio de voltar à tela inicial de qualquer item.
- **Problem** — D3, D10: sem tela de entrada, não há para onde voltar.
- **Size** — S: a marca (`Brand`) vira controle com nome acessível "Início";
  nenhum atalho muda.
- **Risk** — low.

### U4 Reagrupar as pastas do menu

- **Group** — navigation
- **Value** — 2. Menos pastas ajudam a achar as coisas, mas o dono disse que
  a navegação é o incômodo menos relevante.
- **Problem** — D10: 12 pastas e 33 itens, com rótulos repetidos.
- **Size** — M: muda `TABLE` em `sections.ts` e os testes que citam pastas.
- **Risk** — medium: os atalhos numéricos seguem a ordem dos itens e não
  podem mudar.

### U5 Layout de rodada comum

- **Group** — density
- **Value** — 5. Todo treino ganha a mesma área de questão, o mesmo timer e o
  mesmo placar, sem painéis em volta.
- **Problem** — D4, D9: a rodada tem elementos além do necessário e cada
  tela monta a sua.
- **Size** — L: um componente de rodada que as 14 telas com `RoundBar`
  passam a usar; o retorno de erro efêmero e a análise no resultado.
- **Risk** — medium: mexe em todos os módulos; entrega por módulo.

### U6 Revisar com cartão legível

- **Group** — density
- **Value** — 4. A pessoa entende o que revisar: texto com o cursor marcado e
  a resposta esperada.
- **Problem** — D6: o rótulo de `formatVimCardLabel` não diz nada.
- **Size** — M: o rótulo ganha o trecho e a posição, sem as crases cruas;
  `src/storage/review.ts` fica fora do recorte, então o formato novo é
  montado em `src/ui/` a partir dos dados do cartão.
- **Risk** — low.

### U7 Referência com respiro

- **Group** — density
- **Value** — 3. A leitura do verbete deixa de competir com a busca.
- **Problem** — D5: a Referência é apertada.
- **Size** — M: lista e verbete em colunas com respiro e escala de leitura;
  a busca fica.
- **Risk** — low.

### U8 Evolução com seletor legível

- **Group** — density
- **Value** — 3. O seletor mostra "Palavras, inglês, 200 palavras, 60 s".
- **Problem** — D6: o seletor mostra a chave crua da configuração.
- **Size** — S: formata o rótulo; a chave continua a mesma.
- **Risk** — low.

### U9 Escala única de tipografia e espaçamento

- **Group** — design-system
- **Value** — 4. As telas deixam de parecer de épocas diferentes.
- **Problem** — D7, D8: 25 tamanhos de fonte e 76 espaçamentos distintos.
- **Size** — M: uma escala de poucos degraus em variáveis CSS e a troca
  gradual por tela, medida pelos comandos do *Diagnóstico*.
- **Risk** — medium: uma escala nova pode exigir tokens e ADR.

### U10 Componentes comuns de interface

- **Group** — design-system
- **Value** — 4. Botão, cartão, tabela e faixa de aviso iguais em todas as
  telas, e CSS por componente.
- **Problem** — D8, D7: 588 regras de classe, quase todas de uma tela só.
- **Size** — L: quatro componentes e a migração por tela, uma tela por
  commit, com seletores de teste por papel e texto.
- **Risk** — medium: cada migração roda os testes da tela antes e depois.

### U11 Hook de timer comum

- **Group** — design-system
- **Value** — 3. Menos código para ler e testar; o timer se comporta igual.
- **Problem** — D9: 21 arquivos com seu próprio `setInterval`.
- **Size** — M: um hook com relógio injetado; migração por tela.
- **Risk** — low: o relógio falso dos testes continua valendo.

### U12 Componente de aula comum

- **Group** — lessons
- **Value** — 4. As quatro aulas passam a ter o mesmo fluxo, o mesmo
  indicador e o mesmo lugar de cada etapa.
- **Problem** — D11, D12: aulas sem ordem e quatro cópias do mesmo código.
- **Size** — L: um `LessonFlow` (Entender, Ver, Praticar) com a etapa atual,
  o indicador e a navegação; cada família entra com seu conteúdo.
- **Risk** — medium: o Vim é o maior e o único com exemplo animado.

### U13 Exemplo passo a passo com o que mudou

- **Group** — lessons
- **Value** — 3. Em Ver, cada tecla mostra o que foi digitada e o que mudou.
- **Problem** — D11: o exemplo toca sozinho a 600 ms por tecla.
- **Size** — M: avanço por tecla, trecho do buffer antes e depois,
  reprodução automática opcional.
- **Risk** — low: muda o autoplay do ADR-T16-1 com um ADR novo.

### U14 Escolher a identidade: direção A ou direção B

- **Group** — identity
- **Value** — 4. Define a cara do app: direção A, terminal refinado (escala
  única de tipografia e espaçamento, componentes iguais), ou direção B,
  interface limpa (sem elementos de terminal, mais respiro, um cartão por
  vez, monoespaçada só em código e comandos).
- **Problem** — D7, D1: a falta de identidade única e de uma entrada clara.
- **Size** — L: aplicar a direção escolhida em CSS e componentes depois de
  M1 a M5.
- **Risk** — high: a direção B muda mais; a A é incremental. Um ADR emenda o
  ADR-0001 se houver token novo.

### U15 Fonte de texto e de código

- **Group** — identity
- **Value** — 2. Na direção A, uma só fonte monoespaçada; na direção B, uma
  fonte de texto para a interface e a monoespaçada só em código.
- **Problem** — D7: tamanhos e estilos de texto sem regra.
- **Size** — S: a fonte entra por CSS, empacotada com o app, sem CDN.
- **Risk** — low.
