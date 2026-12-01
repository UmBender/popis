---
id: T33
title: Digitação - bloco no Treino do dia
status: review
depends_on: [T30, T31]
branch: task/T33-typing-daily-block
adrs: ["ADR-T33-1"]
tags: [task]
---

# T33 Digitação - bloco no Treino do dia

## Goal

O Treino do dia (T24) ganha um **bloco curto de digitação**, de 5 min
por padrão, que alterna:
- pontos fracos (T30);
- rajada e código gerado (T31).

É o método com a melhor evidência da proposta: sessões curtas e
espaçadas, com prática intercalada. Ideia D5 de
[[Datilografia para programação]].

## Base em pesquisa

- Baddeley e Longman (1978): 1 h por dia superou 2 h por dia depois das
  mesmas 60 h, mesmo com quem treinava menos *sentindo* que progredia
  mais devagar.
- Shea e Morgan (1979): treinar intercalado é mais lento na hora e
  retém mais depois.

## Spec

Decisões em [[ADR-T33-1 Bloco de digitação do Treino do dia]]: montagem
pura com rodízio de tipos, um só motor (o de código), botão de início
próprio, nada gravado além da configuração.

- **AC-1**: **Montagem do bloco** em `src/stats/daily-typing.ts`, pura e
  por seed:
  - a duração vai de 3 a 15 min, com 5 por padrão. Valores fora da faixa
    são arredondados e limitados, e um valor não finito vira 5;
  - o bloco tem 4 itens por minuto. O item `i` usa `deriveSeed(seed, i)`;
  - os tipos giram em rodízio (`weak`, `burst`, `code`), a partir de um
    deslocamento sorteado pela seed. Assim, o mesmo tipo nunca vem duas
    vezes seguidas;
  - sem alvos de pontos fracos, o tipo `weak` é pulado;
  - há um resumo por tipo e um texto por linha do resumo.

  Testes:
  - `src/stats/daily-typing.test.ts`:
    - `describe("daily typing block (T33 AC-1)")`, com todos os seus `it`;
    - `describe("daily typing summary (T33 AC-2)")`;
  - `src/stats/daily-typing.prop.test.ts`:
    `describe("daily typing block properties (T33 AC-1)")`.
- **AC-2**: **Tela.** O bloco aparece no Treino do dia e tem um timer
  total.
  - Ele passa de um item ao outro sem voltar ao menu.
  - Termina no fim do tempo ou quando os itens acabam, e mostra um resumo
    por tipo.
  - Esc cancela o bloco sem resumo.

  Testes: `src/ui/DailyTypingBlock.test.tsx`,
  `describe("daily typing block screen (T33 AC-2)")`.
- **AC-3**: **Texto honesto:** uma linha explica que sessões curtas
  parecem render menos e rendem mais, sem citar número nem prometer
  resultado (método 10 de [[Métricas e evolução]]). O texto fica em
  `DAILY_TYPING_NOTE`.

  Testes:
  - `src/stats/daily-typing.test.ts`: `it("note explains short sessions
    without numbers or promises")`;
  - `src/ui/DailyTypingBlock.test.tsx`: `it("daily screen shows the
    honest note")`.
- **AC-4**: **Configuração:** a duração e a opção de ligar ou desligar
  o bloco ficam junto das outras opções do Treino do dia, em
  `popis.adaptive.v1`, no campo `dailyTyping`. O padrão é ligado e
  5 min.

  Testes:
  - `src/storage/adaptive.test.ts`: `describe("daily typing settings
    (T33 AC-4)")`;
  - `src/ui/DailyTypingBlock.test.tsx`: `describe("daily typing options
    (T33 AC-4)")`.

### Contrato para a implementação (passos 4–7)

**`src/stats/daily-typing.ts`** (novo). Importa `createRng` e
`deriveSeed` de `../core/rng`, `Language` de `../typing/corpus`,
`generateBurst` e `generateCodeSnippet` de `../typing/codegen`,
`generateWeakLines` de `../typing/weak-text` e `WeakTarget` de `./weak`.

```ts
export const DAILY_TYPING_MIN_MINUTES = 3;
export const DAILY_TYPING_MAX_MINUTES = 15;
export const DAILY_TYPING_DEFAULT_MINUTES = 5;
export const DAILY_TYPING_ITEMS_PER_MINUTE = 4;
export const DAILY_TYPING_WEAK_LINES = 2;
export type DailyTypingKind = "weak" | "burst" | "code";
export const DAILY_TYPING_KINDS: readonly DailyTypingKind[] = ["weak", "burst", "code"];
export const DAILY_TYPING_KIND_LABELS: Readonly<Record<DailyTypingKind, string>> =
  { weak: "Pontos fracos", burst: "Rajada", code: "Código gerado" };
export const DAILY_TYPING_NOTE =
  "Sessões curtas e espaçadas parecem render menos na hora, mas fixam mais com o tempo.";

export type DailyTypingInput = {
  readonly seed: number;
  readonly minutes: number;
  readonly languages: readonly Language[];
  readonly weakTargets: readonly WeakTarget[];
};
export type DailyTypingItem = {
  readonly index: number;
  readonly kind: DailyTypingKind;
  readonly seed: number;          // deriveSeed(input.seed, index)
  readonly id: string;
  readonly text: string;
  readonly ngram: string | null;  // só em `weak`
};
export type DailyTypingPlan = {
  readonly minutes: number;       // já limitado
  readonly durationMs: number;    // minutes * 60_000
  readonly items: readonly DailyTypingItem[];
};
export type DailyTypingItemResult = {
  readonly kind: DailyTypingKind;
  readonly typeableChars: number; // typeableLength(item.text)
  readonly keystrokes: number;
  readonly correct: number;
  readonly timeMs: number;        // finishedAt - startedAt do item
};
export type DailyTypingKindSummary = {
  readonly kind: DailyTypingKind;
  readonly items: number;
  readonly wpm: number;
  readonly accuracy: number;
};

export function clampDailyTypingMinutes(value: number): number;
export function buildDailyTypingBlock(input: DailyTypingInput): DailyTypingPlan;
export function summarizeDailyTyping(results: readonly DailyTypingItemResult[]): DailyTypingKindSummary[];
export function formatDailyTypingRow(summary: DailyTypingKindSummary): string;
export function formatDailyTypingClock(remainingMs: number): string;
```

- `clampDailyTypingMinutes`: não finito → 5. Senão, `Math.round` e limita
  a [3, 15].
- `buildDailyTypingBlock`:
  - lança `RangeError` se `languages` estiver vazio;
  - `minutes = clampDailyTypingMinutes(input.minutes)`, e são
    `minutes * 4` itens;
  - `kinds` é `DAILY_TYPING_KINDS` sem `weak` quando `weakTargets` está
    vazio;
  - `offset = createRng(input.seed).int(0, kinds.length - 1)`, e o item `i`
    tem `kind = kinds[(offset + i) % kinds.length]`;
  - `seed_i = deriveSeed(input.seed, i)`.
  - Cada tipo:
    - `weak` (o k-ésimo item `weak`, contando de 0): o alvo é
      `weakTargets[k % weakTargets.length]`, com
      `ngram = alvo.ngram`, `text = generateWeakLines(ngram, seed_i, 2).join("\n")`
      e `id = weak:<ngram>:<seed_i>`;
    - `burst`: `generateBurst(seed_i, languages)`, com o `id` e o `text`
      dele e `ngram: null`;
    - `code`: `generateCodeSnippet(seed_i, languages)`, com o `id` e o
      `text` dele e `ngram: null`.
- `summarizeDailyTyping`: uma linha por tipo que tem resultado, na ordem
  de `DAILY_TYPING_KINDS`.
  - `items` é a contagem.
  - `wpm = Σ typeableChars / 5 / (Σ timeMs / 60_000)`, ou 0 quando
    `Σ timeMs` é 0.
  - `accuracy = Σ correct / Σ keystrokes`, ou 0 quando `Σ keystrokes`
    é 0.
- `formatDailyTypingRow`: o texto é
  `` `${label}: ${items} ${items === 1 ? "item" : "itens"} · ${Math.round(wpm)} WPM · ${Math.round(accuracy * 100)}% de acerto` ``.
- `formatDailyTypingClock`:
  - `s = Math.ceil(Math.max(0, ms) / 1000)`;
  - o texto é `` `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}` ``.

**`src/storage/adaptive.ts`**:

```ts
export type DailyTypingSettings = { readonly enabled: boolean; readonly minutes: number };
// AdaptiveSettings ganha: readonly dailyTyping: DailyTypingSettings;
// DEFAULT_ADAPTIVE_SETTINGS.dailyTyping = { enabled: true, minutes: DAILY_TYPING_DEFAULT_MINUTES }
```

O parse funciona assim:
- `dailyTyping` que não é objeto vira o padrão;
- `enabled` só é `false` quando o valor guardado é exatamente `false`;
- `minutes` só é aceito como inteiro em [3, 15]. Fora disso, vira 5.

**`src/ui/DailyTypingBlock.tsx`** (novo):

```ts
export type DailyTypingBlockProps = {
  readonly clock: Clock;
  readonly newSeed: () => number;
  readonly minutes: number;
  readonly languages: readonly Language[];
  readonly weakTargets: readonly WeakTarget[];
  readonly onRunning?: (running: boolean) => void;
};
export function DailyTypingBlock(props: DailyTypingBlockProps): ReactNode;
```

- **Parado.** Mostra o botão `Começar bloco de digitação` e, se houver, o
  último resumo.
- **Começar.**
  - `plan = buildDailyTypingBlock({ seed: newSeed(), minutes, languages, weakTargets })`;
  - `startedAt = clock.now()`;
  - `onRunning(true)`.
- **Rodando.**
  - `<p data-testid="daily-typing-timer">` mostra
    `formatDailyTypingClock(durationMs - (now - startedAt))`, com
    `setInterval` de 100 ms que lê `clock.now()`.
  - `<p data-testid="daily-typing-progress">` mostra
    `` `Item ${index + 1}: ${DAILY_TYPING_KIND_LABELS[kind]}` ``.
  - Há uma `textarea` com `aria-label="Digitação do bloco"` e `autoFocus`.
    - `onChange` passa `value.replaceAll("\r", "")` a `typeText`, e um
      `"\n"` no valor vale Enter. Depois, zera o valor.
    - Enter chama `pressEnter`, e Backspace chama `backspace`. Os dois e
      Tab chamam `preventDefault`.
    - Esc cancela: volta ao estado parado, sem resumo, e chama
      `onRunning(false)`.
  - `<pre className="typing-code" data-testid="daily-typing-item" data-kind={kind} data-item-id={id}>`
    tem um `<span data-mark={mark} className={"mark-" + mark}>` por
    caractere de `marks(state)`. O `textContent` é igual a `item.text`.
- **Item concluído** (`isFinished`):
  - guarda o `DailyTypingItemResult`, com `timeMs` vindo de
    `typingStats(state).timeMs` e `keystrokes`/`correct` do estado;
  - passa ao próximo item, ou encerra quando não há próximo.
- **Fim.** Quando o tick vê `clock.now() - startedAt >= durationMs`, ou
  quando os itens acabam:
  - o item em andamento é descartado;
  - `onRunning(false)`;
  - aparece `<div data-testid="daily-typing-summary">` com
    `<li data-testid="daily-typing-summary-row" data-kind={kind}>` e o
    texto `formatDailyTypingRow(...)` de cada linha. Sem linhas, aparece
    o texto `Nenhum item concluído.`.

**`src/ui/DailyScreen.tsx`**:
- **Opções.** No painel `data-panel="options"`, depois de "Meta de
  acerto", entra um `<div className="options-row" role="group" aria-label="Bloco de digitação">` com:
  - um checkbox rotulado `Bloco de digitação`, que corresponde a
    `dailyTyping.enabled`;
  - um `<select aria-label="Duração da digitação">` com as opções 3…15
    (`value` igual a `String(n)`, texto `` `${n} min` ``);
  - `<p className="muted" data-testid="daily-typing-note">{DAILY_TYPING_NOTE}</p>`,
    que aparece sempre.

  As mudanças passam por `updateAdaptive({ dailyTyping: {...} })`.
- **Área.**
  - Quando `active === null`, as ações do cálculo (o botão "Começar
    treino do dia" e `daily-done`) só aparecem se o bloco de digitação
    não estiver rodando. O estado `typingRunning` vem do `onRunning` do
    bloco, que também repassa ao `onRunning` da tela.
  - Abaixo das ações vem
    `<DailyTypingBlock … minutes={adaptive.dailyTyping.minutes} languages={loadTypingLanguages(store)} weakTargets={selectWeakSpots(events, now).targets} />`,
    só se `adaptive.dailyTyping.enabled`.

Sem CSS novo: o bloco reusa `typing-input`, `typing-code` e `mark-*`.
Nenhum teste e2e novo: o fluxo é coberto pelos testes de componente.
`npm run test:e2e` roda no passo 6.

## Out of scope

- Mudar o algoritmo do Treino do dia ou o FSRS.
- Gravar resultados ou eventos do bloco (ADR-T33-1).
- Encadear o bloco no "Começar treino do dia" (ADR-T33-1).

## Files owned

- `src/stats/daily-typing.ts` (novo), `src/stats/daily-typing.test.ts`
  (novo), `src/stats/daily-typing.prop.test.ts` (novo)
- `src/storage/adaptive.ts`, `src/storage/adaptive.test.ts`
- `src/ui/DailyScreen.tsx`, `src/ui/DailyTypingBlock.tsx` (novo),
  `src/ui/DailyTypingBlock.test.tsx` (novo)
- `vite.config.ts` (só para subir limiares de cobertura no passo 6)
- `src/storage/daily.ts` estava na lista original, mas não muda: ele
  guarda as linhas diárias de estatística, não o Treino do dia.

## Subtasks

- [x] Spec e ADR-T33-1
- [x] Testes vermelhos (AC-1 a AC-4)
- [x] Modelos: tipos e assinaturas de `daily-typing.ts`,
  `DailyTypingSettings` e `DailyTypingBlockProps`
- [x] Comportamento: montagem, resumo, configuração e tela
- [x] Qualidade: `npm run check`, `npm run coverage`, `npm run test:e2e`
  e `npm run test:fuzz`
- [x] Docs: *Log* e status `review`

## Log

- 2026-11-28 — A T32 virou `dropped`: o bloco ficou sem os cartões do De
  memória, e a task passou para `ready`.
- 2026-12-01 — Spec (batch, fase 1). UNATTENDED CHOICE: o bloco tem um
  botão próprio e não é encadeado no "Começar treino do dia". Encadear
  mudaria o fluxo do teste da T24 (`Adaptive.test.tsx`, que espera
  `daily-done` logo após os blocos de cálculo) e misturaria digitação no
  experimento `dailySessions`.
- 2026-12-01 — UNATTENDED CHOICE: o bloco não grava resultados nem
  eventos; o resumo é só de tela (ADR-T33-1). Os três tipos usam o motor
  de código; os pontos fracos viram duas linhas de texto.
- 2026-12-01 — UNATTENDED CHOICE: texto do AC-3 em `DAILY_TYPING_NOTE`.
  A redação é uma verificação manual do dono.
- 2026-12-01 — BLOCKED (batch): o teste `weak spots from the typing
  history join the rotation` (`src/ui/DailyTypingBlock.test.tsx`) falha na
  pré-condição (linha 298), antes de renderizar a tela. A causa está nos
  dados do teste:
  - `textEvent(word, iv, i)` usa `k` também como `extra.i`;
  - `selectWeakSpots` lê `iv[offset + k]`, com `offset` 1 quando
    `extra.i !== 0`;
  - com `iv` de um elemento, só o evento `i = 0` dá uma amostra de `qu`. O
    mínimo são 5 (`MIN_BIGRAM_COUNT`) e `bad` é vazio, então não há alvos.

  Passar exigiria mudar `src/stats/weak.ts` (T30), fora da task, e a fase 2
  não muda testes. Correção recomendada, em commit `test(T33)` próprio: na
  linha 294, trocar `textEvent("qu", [400 + k * 10], k)` por
  `textEvent("qu", [200, 400 + k * 10], k)`, o que dá 6 amostras. A
  correção ainda não foi rodada.

  Estado: os passos 1–4 estão commitados. O comportamento (passo 5) está no
  stash `batch-T33-2026-12-01` (`daily-typing.ts`, `adaptive.ts`,
  `DailyTypingBlock.tsx` e `DailyScreen.tsx`). Com ele, `npx vitest run`
  deu 4903 de 4904 testes (só esse falha), `npm run test:e2e` deu 71 de 71,
  e `tsc`, `eslint` e `prettier --check` passaram. Build, coverage e fuzz
  não rodaram.
- 2026-12-01 — Notas do passo 5, no stash, para revisão: a `textarea`
  também trata `compositionend` (teclas mortas), como a `TypingScreen`.
  Desligar o bloco durante a execução avisa `onRunning(false)`, para as
  ações do cálculo voltarem. Seguindo o contrato, os `span` só têm a classe
  `mark-*`, sem `space`; por isso um espaço errado não ganha o fundo de
  `.mark-wrong.space`.
- 2026-12-01 — Desbloqueio: o blocker acima foi resolvido fora da sessão do
  batch. O commit `cf27777` corrigiu o dado do teste, como recomendado, e
  o `bb2f855` trouxe o comportamento (passo 5). Esta sessão retomou daí.
- 2026-12-01 — Passo 6: a cobertura de `src/ui/**` ficou em 99,76% de
  linhas, abaixo do limiar de 100%. Cinco testes novos, em commit próprio
  (`test(T33)`), cobrem Enter, Tab, `compositionend`, texto durante a
  composição, o clique no item e desligar o bloco durante a execução. Os
  testes commitados não mudaram. Um `v8 ignore next` marca a guarda de
  `null` de `apply`, que só dispara com uma tecla no mesmo tick depois do
  fim do bloco. Nenhum limiar subiu: os de `src/ui/**` já estão em 100%.
- 2026-12-01 — Resultados finais: `npm run check` verde (4910 testes e
  build), `npm run coverage` sem `ERROR`, `npm run test:e2e` 71 de 71,
  `npm run test:fuzz` 307 de 307. Nenhum e2e novo, como o spec previa.
- 2026-12-01 — Verificações manuais do dono: um bloco completo no app; a
  redação de `DAILY_TYPING_NOTE`; o espaço errado sem fundo (classe
  `space` fora do contrato).
