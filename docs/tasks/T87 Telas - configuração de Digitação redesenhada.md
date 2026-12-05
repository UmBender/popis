---
id: T87
title: Telas - configuração de Digitação redesenhada
status: review
wave: 0
branch: task/T87-typing-config
depends_on: [T85, T86]
adrs: [ADR-T87-1]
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

## Spec

Decisões novas de arquitetura registradas em [[ADR-T87-1 Fluxo de duas páginas e barra de grupo na configuração]], seguindo o protótipo aprovado `docs/proposals/telas/b/configuracao-digitacao.html`.

- **AC-1** — Código, Texto e Pontos fracos usam os blocos, os controles e o centramento da T86.
  - Na página 1 (`phase === "config"`), `TextTypingScreen`, `TypingScreen` e `WeakTypingScreen` renderizam em `<form className="screen config ...">` (`max-width: 55rem`, `margin-inline: auto`):
    1. `<GroupTabs title="Digitação" ... />` (`data-panel="title"`);
    2. frase introdutória (`.typing-lead`);
    3. `<Card title="Configuração" className="config-card">` com as opções em `div[data-panel="options"]` usando `OptionGroup` (`role="group"`, sem `<fieldset>` fora de `[data-panel="reference"]`), `ChoiceCard`, `Segmented` e `Switch`, encerrado por `<StartButton />`;
    4. `<PerformanceBlock unit="WPM" subtitle="Rodadas com esta mesma configuração." ... />` em Texto (`testId="text-summary"`) e Código (`testId="typing-summary"`), com `PerformanceBlockProps.unit?: string` (padrão `"acertos"`; quando `"WPM"`, exibe `"WPM"`, `"WPM por semana"`, `aria-label="WPM nas últimas 30 rodadas"` e tooltip `DD/MM · N WPM`).
  - *Testes:*
    - `src/ui/common/PerformanceBlock.test.tsx`: unidade personalizada `"WPM"` nas métricas, na tendência (`WPM por semana`), no `aria-label` do SVG e no tooltip.
    - `src/ui/TypingScreen.test.tsx`, `src/ui/TextTypingScreen.test.tsx`, `src/ui/WeakTypingScreen.test.tsx`: estrutura centrada `.screen.config`, cartões **Configuração** e **Desempenho** / **Seus pontos fracos**, `ChoiceCard`, `Switch`, `Segmented` e `StartButton`.

- **AC-2** — Fluxo de duas páginas: configuração (com **Começar** no fim e **Desempenho** abaixo) e página só de digitação.
  - **Começar** ou `Enter` na página 1 (via envio do formulário, listener de janela fora de campos/controles ou `Shell.onStart` em `.screen.config button.start[type="submit"]:not(:disabled)` em `src/ui/App.tsx`) abre a página 2 (`phase === "round"`).
  - Na página 2: a barra de abas, a árvore do `Shell` (`onRunning(true)`) e os blocos de configuração/desempenho somem; o `<textarea>` recebe foco automático; a dica `"O tempo começa na primeira tecla"` aparece enquanto `!running && !finished`; o cronômetro só começa na primeira tecla digitada; ao concluir, `<Result>` aparece na própria página 2 com `Jogar de novo` (`Enter`) e `Configurar` (`Esc`).
  - `Esc` a qualquer momento da página 2 (antes da primeira tecla, durante a rodada ou na tela de resultado) ou clicar em `Configurar` restaura o estado pendente (ou reinicia se concluída) e volta à página 1 (`phase === "config"`, `onRunning(false)`).
  - *Testes:*
    - `src/ui/TypingScreen.test.tsx`, `src/ui/TextTypingScreen.test.tsx`, `src/ui/WeakTypingScreen.test.tsx`: abertura da página 2 por **Começar** e por `Enter`, foco na caixa, timer parado até a primeira tecla, resultado na página 2, `Jogar de novo` mantendo na página 2, e retorno à página 1 por `Esc` (antes, durante e no resultado) e por `Configurar`.
    - `src/ui/App.test.tsx`: abrir Texto/Código/Pontos fracos mostra **Configuração**, `Enter`/clique abre a área de digitação ocultando a árvore, e `Esc` volta à configuração.
    - `tests/e2e/typing.spec.ts` e `tests/e2e/text-typing.spec.ts`: fluxo completo configurar → digitar → resultado → `Esc` no navegador real.

- **AC-3** — Opções de Texto agrupadas por assunto (Conteúdo, Duração, Ritmo) com textos revistos; opções de Código e Pontos fracos revistas.
  - Em `TextTypingScreen`:
    - Lead: `"Digite palavras ou frases o mais rápido e certo que puder."`
    - Grade `.typing-pairs` (2 colunas em desktop, 1 em `<= 700px`):
      - Grupo **Conteúdo** (`OptionGroup`): `Segmented` **Tipo** (`Palavras` | `Frase`), `Segmented` **Idioma** (`Português` | `Inglês`), `Segmented` **Vocabulário** (`200 mais comuns` | `1000 mais comuns`), `ChoiceCard` **Pontuação** (`casa, sim.`), **Números** (`dia 42`), **Acentos opcionais** (`voce = você`). Quando `Tipo` é `"Frase"`, `Vocabulário`, `Pontuação`, `Números` e o grupo **Duração** ficam ocultos.
      - Coluna direita `.typing-col`: grupo **Duração** (`Segmented` **Terminar por** `Tempo` | `Quantidade`; **Tempo** `15 s` | `30 s` | `1 min` | `2 min` ou **Palavras** `10` | `25` | `50` | `100`) e grupo **Ritmo** (`Switch` **Ritmo-alvo** + `Segmented` **Meta** `70%`..`95%` com explicação para palavras).
  - Em `TypingScreen`:
    - Lead: `"Digite trechos de código de verdade."`
    - Grupos **Linguagens (pelo menos uma)** (`ChoiceCard` `C++` `for (int i…`, `Python` `for x in…`), **Repetição** (`ChoiceCard` `Rajada` `mesmo trecho 5×`), **Ritmo** (`Switch` **Ritmo-alvo** + `Segmented` **Meta** `70%`..`95%` com explicação para linhas).
  - Em `WeakTypingScreen`:
    - Lead: `"Blocos de 30 s focados nos pares de letras mais lentos e nas teclas com mais erro."`
    - Grupo **Ritmo** (`Switch` **Ritmo-alvo** + `Segmented` **Meta** `70%`..`95%`).
  - *Testes:*
    - `src/ui/TextTypingScreen.test.tsx`: grupos `Conteúdo`, `Duração`, `Ritmo`, textos das opções e ocultação de `Vocabulário`/`Pontuação`/`Números`/`Duração` no modo `Frase`.
    - `src/ui/TypingScreen.test.tsx`: grupos `Linguagens (pelo menos uma)`, `Repetição` (`Rajada` / `mesmo trecho 5×`), `Ritmo`.

- **AC-4** — Pontos fracos mostra, no lugar do Desempenho, o bloco **Seus pontos fracos** (fila, tempos e já formados), sem salvar nada novo.
  - Em `WeakTypingScreen`, abaixo de **Configuração**, `<Card title="Seus pontos fracos" className="perf-card">` exibe:
    - Quando há alvos (`current !== null`): subtítulo `"Escolhidos dos últimos 14 dias. O tempo é o intervalo típico entre as duas teclas."`, fila `data-testid="weak-queue"` com cada n-grama e tempo típico (`formatMs(t.beforeMedianMs)`), e linha `data-testid="weak-graduated"` com `"Já formados: "` seguido dos n-gramas já graduados na sessão (ou `"nenhum ainda"` quando vazio). Nenhuma nova chave de armazenamento é criada.
    - Quando não há dados suficientes (`current === null`): explicação `data-testid="weak-empty"` com o botão `"Ir para Texto"`, e `<StartButton disabled />`.
  - *Testes:*
    - `src/ui/WeakTypingScreen.test.tsx`: exibe o bloco **Seus pontos fracos** no lugar de **Desempenho**, fila com tempos, lista `Já formados:` após graduar um bloco e voltar com `Esc`, estado vazio com `Começar` desabilitado e botão `Ir para Texto`, e ausência de chaves extras no `store`.

- **AC-5** — Nenhuma caixa em estilo `[x]` nas três telas; sem rolagem horizontal em 390 px.
  - Nenhum `<input type="checkbox">` nas três telas fica fora de `.choice-card` ou `.switch`; nenhum `<fieldset>` é usado fora de referências.
  - `src/ui/app.css` e `src/ui/common/GroupTabs.css` usam layout responsivo (`<= 700px` em 1 coluna, botões quebráveis/alinhados sem estourar 390 px).
  - *Testes:*
    - `src/ui/TypingScreen.test.tsx`, `src/ui/TextTypingScreen.test.tsx`, `src/ui/WeakTypingScreen.test.tsx`: todo checkbox na configuração pertence a `.choice-card` ou `.switch`.
    - `tests/e2e/mobile.spec.ts`: Texto, Código e Pontos fracos têm `scrollWidth <= clientWidth` em 390×844 na configuração, rodada e resultado, com alvos de toque válidos.

- **AC-6** — Título **Digitação** e barra unida **Texto | Código | Pontos fracos** com troca por clique e teclado.
  - `GroupTabs` (`src/ui/common/GroupTabs.tsx` e `src/ui/common/GroupTabs.css`) renderiza `<h1>Digitação</h1>` e `<nav className="group-tabs" aria-label="Digitação">` com os botões `Texto`, `Código` e `Pontos fracos` (`aria-pressed="true"` no ativo).
  - Clique, `Enter`/`Espaço` e setas (`ArrowLeft`, `ArrowRight`, `Home`, `End`) trocam de tela via `onSelectTab` em `src/ui/App.tsx`, mantendo o foco na aba ativa após a troca.
  - *Testes:*
    - `src/ui/common/GroupTabs.test.tsx`: clique, `Enter`/`Espaço`, setas `ArrowLeft`/`ArrowRight`/`Home`/`End`, `aria-pressed` e foco na aba ativa.
    - `src/ui/App.test.tsx`: troca entre Texto, Código e Pontos fracos pela barra de abas com clique e setas do teclado; a barra some ao entrar na página 2.

### Existing tests

Conforme a política do `.batch/plan.md` (*Existing tests*), os seguintes testes existentes são adaptados no passo `tests` porque dependem do fluxo de página única, do `<h1>` por subitem, ou dos seletores/textos substituídos pelas ACs:

- `src/ui/TypingScreen.test.tsx`, `src/ui/TextTypingScreen.test.tsx`, `src/ui/WeakTypingScreen.test.tsx`: adaptar abertura da página 2 (`Começar`), novos papéis (`radio` em `Segmented`, `Rajada`, `Meta`), asserções de `PerformanceBlock` (`WPM`, `Melhor`, `Média das últimas 10`), `h1` `"Digitação"` + aba ativa, ocultação das opções de palavra em `Frase`, e retorno via `Esc`/`Configurar` no lugar de `Voltar`.
- `src/ui/App.test.tsx`, `src/ui/TrainingLog.test.tsx`, `src/ui/Highlight.test.tsx`: clicar em `Começar` antes de digitar em Código/Texto e testar retorno por `Esc` em `App.test.tsx`.
- `src/ui/shell/Shell.test.tsx`: clicar em `Começar` ao testar `Texto` ocultando a árvore durante a rodada.
- `src/ui/coherence.test.tsx`: incluir `"GroupTabs"` em `COMMON_COMPONENTS`; em `T19 AC-1`/`AC-3`/`AC-4`/`edge cases`, clicar em `Começar` para abrir a rodada de Código/Texto; em `T19 AC-2`, verificar `<h1>Digitação</h1>` com a aba ativa (`aria-pressed="true"`) correspondente a `Código`, `Texto` e `Pontos fracos` (conforme `ADR-T87-1`).
- `tests/e2e/typing.spec.ts`, `tests/e2e/text-typing.spec.ts`, `tests/e2e/weak-spots.ts`, `tests/e2e/centered-screens.spec.ts`, `tests/e2e/coherence.spec.ts`, `tests/e2e/highlight.spec.ts`, `tests/e2e/identity.spec.ts`, `tests/e2e/profile-link.spec.ts`, `tests/e2e/mobile.spec.ts`, `tests/e2e/regression-T12-word-box-clip.spec.ts`: adaptar navegação da página 1 (`Segmented` / `Rajada` / `Começar`), métricas do `PerformanceBlock` e `h1` `"Digitação"` com aba ativa (mantendo intactas todas as asserções de regressão e comportamento central).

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
  `src/ui/WeakTypingScreen.tsx`, `src/ui/App.tsx`, `src/ui/common/`
  (`GroupTabs.tsx`, `GroupTabs.css`, `GroupTabs.test.tsx`,
  `PerformanceBlock.tsx`, `PerformanceBlock.test.tsx`), `src/ui/app.css`,
  `docs/decisions/`, `docs/proposals/telas/`, `vite.config.ts` (limiares de
  cobertura), `tests/` (`src/ui/`, `tests/e2e/`)
- A barra de abas pode pedir mudança em `src/ui/shell/` (se necessário).

## Subtasks (one commit each)

- [x] spec — `docs(T87): specify typing configuration acceptance criteria`
- [x] tests — `test(T87): add failing tests for typing configuration` (e `test(T87): repair coherence, progress and typing selectors`)
- [x] models — `feat(T87): add group tabs, unit and typing screen models`
- [x] behaviour — `feat(T87): implement two-page typing config and group tabs`
- [x] quality — `chore(T87): pass lint, format and coverage ratchet`
- [x] docs — `docs(T87): record typing configuration log and mark review`

## Log

- 2026-12-04: nota criada a pedido do dono.
- 2026-12-04: refinada com o dono e dividida; ver T90.
- 2026-12-05 — spec: AC-1 a AC-6 detalhadas a partir do protótipo `configuracao-digitacao.html`; registrado `ADR-T87-1`; listados os testes novos e existentes a adaptar. UNATTENDED CHOICE: `GroupTabs` nasce em `src/ui/common/GroupTabs.tsx` (como `PerformanceBlock` na T86) usando apenas tokens de `scale.css` e `theme.css` e entra em `COMMON_COMPONENTS` em `src/ui/coherence.test.tsx`; os quadros de assunto usam `div[role="group"]` (`OptionGroup`) em vez de `<fieldset>` para preservar T19 AC-6; e `Já formados:` exibe `"nenhum ainda"` quando `round.graduated` está vazio para manter o indicador visível sem persistência nova.
- 2026-12-05 — TEST REPAIR: `src/ui/coherence.test.tsx` (`T19 AC-4`), faltava pressionar `Escape` após o resultado de `Texto` para voltar à página 1 e reexibir a árvore antes de abrir `Movimento`, conforme AC-2 (página 2 mantém a árvore oculta até `Esc`/`Configurar`).
- 2026-12-05 — TEST REPAIR: `src/ui/progress/ProgressScreen.test.tsx` (`RoundHistory AC-5`), `Código` e `Texto` agora usam `PerformanceBlock` com botão `"Ver Evolução →"` no lugar de `"Evolução"`, conforme AC-1.
- 2026-12-05 — TEST REPAIR: `tests/e2e/text-typing.spec.ts` e `tests/e2e/mobile.spec.ts`, seletor de quantidade `"10"` no `Segmented` `Palavras` precisava de `exact: true` para não casar com `"100"`, conforme AC-3.
- 2026-12-05 — TEST REPAIR: `tests/e2e/coherence.spec.ts` (`round screens show only ...`), nas telas de Digitação a dica de saída já aparece na página 2 antes da primeira tecla, então é preciso digitar `"x"` após clicar em `Começar` para iniciar a rodada e ocultar `alvo`/`bloco`/`foco` da `RoundBar`, conforme AC-2.
- 2026-12-05: implementados `GroupTabs` (`src/ui/common/GroupTabs.tsx`, `GroupTabs.css`), a extensão `unit` em `PerformanceBlock` (`src/ui/common/PerformanceBlock.tsx`), o fluxo centrado em duas páginas (`phase: "config" | "round"`) com troca de abas em `App.tsx`, os quadros de configuração em `TextTypingScreen.tsx`, `TypingScreen.tsx` e `WeakTypingScreen.tsx` (incluindo o bloco **Seus pontos fracos** sem nova persistência, `src/ui/app.css` responsivo e ajuste de `z-index` em `.switch input[type="checkbox"]` em `src/ui/common/Form.css`). `npm run check`, `npm run coverage` e `npm run test:e2e` (103 testes) verdes.
- Manual checks: configure → type → result → Esc in the three screens (`Texto`, `Código`, `Pontos fracos`).
