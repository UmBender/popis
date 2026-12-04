---
id: T76
title: Telas - rodada limpa
status: review
wave: 0
branch: task/T76-clean-round
depends_on: [T74]
adrs: [ADR-T19-1, ADR-T74-1, ADR-T76-1]
tags: [task, ui]
---

# T76 Telas - rodada limpa

## Goal

M3 do plano (U5; R2): todos os treinos usam o mesmo layout de rodada, só com o necessário para responder.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

Decisão: [[ADR-T76-1 Rodada limpa com barra fixa e retorno efêmero]].
"Durante a rodada" = a tela chamou `onRunning(true)` e a barra de status
mostra `JOGANDO`. Telas de rodada (as que usam `RoundBar`): `GameScreen`
(todos os modos de cálculo), `TypingScreen`, `TextTypingScreen`,
`WeakTypingScreen`, `VimScreen`, `vim/EditDrill`, `WaScreen`, `StlScreen`,
`CompileScreen`, `IcpcScreen`, `gdb/CommandDrill`, `gdb/OutputDrill`,
`shell-drill/CommandDrill`, `regex/PracticeDrill`. O `DailyScreen` também
é tela de rodada: os blocos de cálculo usam o `GameScreen` por dentro, e o
bloco de digitação (`DailyTypingBlock`) avisa `onRunning(true)`.

- **AC-1** — Durante a rodada de toda tela de rodada ficam só questão,
  campo, opções de resposta, tempo, acertos e a dica de saída. Concretamente,
  com a rodada em `JOGANDO`:
  1. `[data-testid=shell-status] .status-hint` tem exatamente um item, com
     texto `Esc sair` (`:q sair` em `VimScreen` e `vim/EditDrill`);
  2. nenhum elemento visível com `data-panel="options"`, `"history"` ou
     `"reference"`;
  3. nenhum `ol[aria-label="Submissões"]`;
  4. os textos de `[data-testid=round-bar] .round-label` estão contidos em
     {`tempo`, `acertos`} e incluem `tempo`.
  *Testes:* `tests/e2e/coherence.spec.ts` →
  `round screens show only question, field, options, time, hits and the exit hint`
  (um laço sobre um item de cada tela de rodada, iniciado como no spec e2e
  do próprio módulo); `src/ui/keys.test.ts` →
  `round hints list only the exit key` e
  `vim round hints list only the exit command`.
- **AC-2** — O retorno de erro ou pulada aparece por `FLASH_MS` (1000 ms) e
  some; painéis, configurações, histórico e fila de veredictos não aparecem
  durante a rodada. *Testes:*
  - `src/ui/round/RoundFeedback.test.tsx` →
    `flash shows the message until FLASH_MS passes`,
    `flash restarts when a new message arrives`,
    `round feedback renders nothing without a message`
    (`useFlash` e `RoundFeedback`, relógio falso + `vi.advanceTimersByTime`);
  - `src/ui/GameScreen.test.tsx` →
    `game screen shows the skipped answer for FLASH_MS then hides it`,
    `game screen never shows the verdict queue during the round`,
    `game round bar shows only time and hits`;
  - `src/ui/TypingScreen.test.tsx` →
    `typing screen hides languages, pace and history while the round runs`,
    `typing screen shows the options again after Escape`,
    `typing round bar shows only time and hits`.
  - `tests/regressions/T76-daily-round-panels.test.ts` →
    `daily calculation block hides the block list, options and history`,
    `daily typing block hides the block list, options and history`.
    No `DailyScreen`, com um bloco de cálculo ou de digitação em andamento,
    a lista de blocos (`daily-blocks`, com "Abrir treino"), as opções e o
    histórico não aparecem; o título e a linha que diz o bloco ou o item em
    andamento ficam. O item 4 da AC-1 vale para os blocos de cálculo: o
    bloco de digitação não tem `RoundBar`.
- **AC-3** — A análise fica no resultado: `ResultsScreen` mostra a fila de
  veredictos `ol[aria-label="Submissões"]` da rodada (os mesmos
  `verdicts(log, corrections)` que a rodada mostrava). *Teste:*
  `src/ui/ResultsScreen.test.tsx` →
  `results screen shows the verdict queue of the round`.

### Contrato para a fase de implementação

- `src/ui/round/flash.ts`: `export const FLASH_MS = 1000;` e
  `export function useFlash<T>(value: T | undefined, clock: Clock, ms?: number): T | undefined`
  — devolve `value` desde que ele mudou (identidade) até `ms` depois, medido
  com `clock.now()`; agenda um `setTimeout(ms)` para re-renderizar e
  esconder. `undefined` entra e sai imediatamente.
- `src/ui/round/RoundFeedback.tsx`:
  `export function RoundFeedback(props: { readonly message: ReactNode | undefined; readonly clock: Clock; readonly testId?: string }): ReactNode`
  — renderiza `<p role="status" className="round-feedback" data-testid={testId ?? "round-feedback"}>`
  enquanto `useFlash` devolver a mensagem; senão `null`.
- `src/ui/shell/RoundBar.tsx`: `export type RoundLabel = "tempo" | "acertos";`
  e `RoundMetric.label: RoundLabel` (no passo de comportamento, quando os
  chamadores já usam só esses rótulos; nos modelos o tipo é só exportado).
  Telas de digitação usam `acertos` = teclas certas (`typing.correct`).
- `src/ui/keys.ts`: `ROUND_HINTS = [["Esc", "sair"]]`,
  `VIM_ROUND_HINTS = [[":q", "sair"]]`; `HELP_HINTS` (ajuda `?`) continua
  listando Ctrl+Enter e Ctrl+Shift+Enter.
- `GameScreen`: tira `Queue` e o `<p data-testid="skipped">` fixo; a pulada
  vira `<RoundFeedback testId="skipped" message={…"Pulada: <prompt> = <resposta>"} />`.
- `ResultsScreen`: recebe a fila (move `Queue` de `GameScreen` para
  `src/ui/round/Queue.tsx`, `export function Queue(props: { readonly marks: readonly Verdict[] }): ReactNode`)
  e a mostra a partir do `log` que já recebe; `corrections` entra como prop
  opcional `corrections?: number` (padrão 0) passada pelo `App`.
- `DailyScreen`: os painéis `options` e `history` só são montados sem bloco
  em andamento (nem de cálculo nem de digitação). Com isso não há como
  desligar o bloco de digitação durante ele; sai-se com Esc.
- Demais telas de rodada: os painéis `options`/`history`/`reference` e as
  métricas extras ficam condicionados a `!running`; o retorno de erro de
  cada uma passa a usar `RoundFeedback`. Material que a resposta exige
  (código, saída, arquivo, buffer, caret fantasma) fica.
- Testes existentes que esperavam a fila, a linha "Pulada" fixa, painéis
  durante a rodada ou as três dicas são adaptados no passo de testes, não na
  implementação.

## Out of scope

- Mudar regras de pontuação ou geradores.

## Files owned

- `src/ui/`
- `tests/e2e/coherence.spec.ts`
- `tests/e2e/vim.spec.ts` (só o reparo do Log, 2026-12-04)

## Subtasks (one commit each)

- [x] spec — `docs(T76): specify clean round acceptance criteria`
- [x] tests — `test(T76): add failing tests for the clean round`
- [x] models — `feat(T76): add clean round models`
- [x] behaviour — `feat(T76): implement the clean round`
- [x] quality — `chore(T76): drop unnecessary type assertions in RoundFeedback test`
- [x] docs — `docs(T76): record the clean round in the task log`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-03 — UNATTENDED CHOICE: retorno efêmero de 1 s (`FLASH_MS`) com o relógio injetado, como recomenda o plano (ADR-T76-1).
- 2026-12-03 — UNATTENDED CHOICE: no Vim a dica única é `:q sair`, porque Esc é tecla do editor e não sai (ADR-T76-1).
- 2026-12-03 — UNATTENDED CHOICE: telas de digitação mostram `acertos` = teclas certas; WPM, erros e ritmo-alvo ficam no resultado (ADR-T76-1).
- 2026-12-03 — UNATTENDED CHOICE: a fila de veredictos vai para o `ResultsScreen` (AC-3), como "a análise fica no resultado".
- 2026-12-03 — Batch, fase spec: passo 2 feito (spec + ADR-T76-1). Falta: passo 3 (testes acima + adaptar os existentes), passo 4 (modelos do contrato).
- 2026-12-03 — Batch, fase spec: passo 3 feito. Novos: `src/ui/keys.test.ts`, `src/ui/round/RoundFeedback.test.tsx`, `src/ui/GameScreen.test.tsx`, `src/ui/ResultsScreen.test.tsx`, bloco `clean typing round (T76)` em `src/ui/TypingScreen.test.tsx` e o laço e2e em `tests/e2e/coherence.spec.ts` (inicia cada item com Começar, se houver, ou digitando `x`). Testes existentes adaptados: `src/ui/shell/Shell.test.tsx` (`the submissions queue stays out of the round and shows in the results`). Os testes de `skipped` em `App.test.tsx`, `coherence.test.tsx` e e2e olham logo após pular, dentro de `FLASH_MS`, e ficam como estão. Falta: passo 4 (modelos: `round/flash.ts`, `round/RoundFeedback.tsx`, `round/Queue.tsx`, `RoundLabel`, prop `corrections?` no `ResultsScreen`).
- 2026-12-04 — Batch, fase spec: passo 4 feito. Modelos: `src/ui/round/flash.ts` (`FLASH_MS = 1000` real; `useFlash` lança `todo`), `src/ui/round/RoundFeedback.tsx` e `src/ui/round/Queue.tsx` (lançam `todo`), `RoundLabel` exportado em `src/ui/shell/RoundBar.tsx` (ainda sem tipar `RoundMetric.label`), prop opcional `corrections?` no `ResultsScreen` (ainda sem uso). Typecheck verde; os testes novos falham só por asserção, `todo` ou elemento ausente. Para o passo de qualidade: o `eslint` aponta `no-unnecessary-type-assertion` em `src/ui/round/RoundFeedback.test.tsx` (linhas 32, 45, 58, o `as string | undefined` das `initialProps`); remover o `as` com `eslint --fix` não muda nenhuma asserção. Falta: passos 5–7 (fase impl).
- 2026-12-04 — TEST REPAIR: `src/ui/WeakTypingScreen.test.tsx` › `highlights the focused n-gram`, clicava na caixa "Ritmo-alvo" com a rodada em andamento; a AC-1 tira o painel de opções durante a rodada (`WeakTypingScreen` é tela de rodada). O teste passa a afirmar que a caixa não existe durante a rodada, sai com Esc, alterna o ritmo-alvo e confere que o fantasma não aparece (uma asserção a mais, nenhuma removida).
- 2026-12-04 — TEST REPAIR: `src/ui/coherence.test.tsx` (`status line and help use the shared keys table without loose hints`: a linha de status da rodada não lista mais `Ctrl+Enter`/`Ctrl+Shift+Enter`, `toContain` → `not.toContain`, AC-1 item 1; `every training screen renders time or progress and score in RoundBar`: os rótulos `alvos` e `edições` viram `acertos`, AC-1 item 4).
- 2026-12-04 — TEST REPAIR: `src/ui/CompileScreen.test.tsx`, `src/ui/IcpcScreen.test.tsx`, `src/ui/RegexScreen.test.tsx`: os testes mexiam em opções (`Duração`, `Tipo`) ou na referência (`aprender`) com a rodada em andamento; a AC-1 tira esses painéis da rodada. Passam a afirmar que o controle não existe durante a rodada e, onde o teste precisa dele, saem com Esc antes (nenhuma asserção removida).
- 2026-12-04 — TEST REPAIR: `tests/e2e/coherence.spec.ts` › `round screens show only question, field, options, time, hits and the exit hint`: o laço não conseguia iniciar duas telas (Pontos fracos sem dados mostra "sem dados"; Ler o erro e Caça ao WA só começam ao escolher linha e causa). Agora semeia eventos de n-gramas antes de abrir Pontos fracos (como `tests/e2e/weak-spots.ts`) e inicia os dois itens de código como os specs `compile.spec.ts` e `wa.spec.ts`. As asserções não mudam.
- 2026-12-04 — TEST REPAIR: `tests/e2e/vim.spec.ts` › `T21: optimal preview guides…` (arquivo acrescentado a *Files owned*): o teste escolhia "Prévia do ótimo" com a rodada em andamento, mas a AC-1 tira o painel de opções da rodada. Agora afirma que a caixa não existe durante a rodada, sai com `:q` + Enter, escolhe `off` e segue; as demais asserções ficam.
- 2026-12-04 — Batch, fase impl: passos 5–7 feitos. `npm run check` e `npm run coverage` verdes (5713 testes). Desvio: `RoundMetric.label` continua `string` (só `RoundLabel` é exportado): as telas ainda usam rótulos extras (`alvo`, `bloco`, `foco`) fora da rodada, e estreitar o tipo quebraria o typecheck; durante a rodada só `tempo` e `acertos` aparecem (AC-1, item 4, provado pelo teste e2e). `todo` dos modelos removidos. Checagem manual para o dono: a aparência da rodada limpa nas telas.
- 2026-12-04 — TEST REPAIR: `tests/e2e/coherence.spec.ts` › `round screens show only question, field, options, time, hits and the exit hint`, flaky: Regex Prática abre às vezes num item `ler` (seed aleatória), que não tem campo e só começa ao marcar uma linha, e digitar `x` não o iniciava. O laço agora tenta de novo até `JOGANDO` (marca a primeira linha `regex-line` ou digita `x`) e o teste ganha `test.setTimeout(120_000)` (catorze telas num teste). Asserções iguais; `npm run test:e2e` verde (82 testes).
- 2026-12-04 — spec corrigido na revisão: a lista de telas de rodada não
  citava o `DailyScreen`, que usa o `GameScreen` por dentro; na rodada do
  Treino do dia a lista de blocos (com "Abrir treino") ficava acima do
  cronômetro, e no bloco de digitação também. AC-2 e contrato atualizados.
- 2026-12-04 — TEST REPAIR: `src/ui/DailyTypingBlock.test.tsx` ›
  `turning the block off while it runs brings the calculation start back`,
  desligava o bloco de digitação com ele em andamento; a correção tira as
  opções da rodada. O teste passa a afirmar que a caixa não existe durante
  o bloco, sai com Esc e desliga (uma asserção a mais, nenhuma removida).
- 2026-12-04 — bug achado na revisão: na rodada do Treino do dia (bloco de
  cálculo ou de digitação) a lista de blocos, com "Abrir treino", as opções
  e o histórico continuavam na tela. Causa: o spec não citava o
  `DailyScreen`, que mostra a rodada dentro do próprio painel. Correção:
  `options` e `history` só são montados sem bloco em andamento; saiu o
  caminho que desligava o bloco de digitação durante ele. Regressão:
  `tests/regressions/T76-daily-round-panels.test.ts`
  (`regression T76 daily-round-panels`).
- 2026-12-04 — checagem visual em 1280×720 das 14 telas de rodada e dos
  dois blocos do Treino do dia. Ficam para o dono decidir (não corrigidos):
  título e descrição do painel aparecem em quase toda rodada (não na de
  cálculo); o botão `Voltar` aparece na maioria; `Edição` mostra os
  registradores; o bloco de digitação do Treino do dia não tem `RoundBar`
  nem acertos; no bloco de cálculo do Treino do dia o painel rola por
  causa do espaço vazio abaixo da rodada.
