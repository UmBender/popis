---
id: T78
title: Telas - configuração, Revisar, Evolução e Referência legíveis
status: review
wave: 0
branch: task/T78-readable-screens
depends_on: [T74]
adrs: []
tags: [task, ui]
---

# T78 Telas - configuração, Revisar, Evolução e Referência legíveis

## Goal

M5 do plano (U6, U7, U8; R4): telas de configuração coerentes e Revisar, Evolução e Referência fáceis de ler.

Origem: [[T59 Telas - auditoria e proposta de reformulação]] e a proposta `docs/proposals/Reformulação das telas.md`.
Protótipos da direção B em `docs/proposals/telas/b/`.

## Spec

Nenhuma decisão nova de arquitetura: só componentes de UI e CSS (sem ADR).

- **AC-1** — As telas de configuração usam os mesmos componentes de campo,
  grupo de opções e botão Começar.
  - Novos componentes em `src/ui/common/Form.tsx` (CSS em
    `src/ui/common/Form.css`, importado pelo próprio arquivo, só tokens de
    `scale.css` para tamanho e espaço):
    - `Field({ label, children }: { label: string; children: ReactNode })`
      → `<label className="field"><span className="field-label">{label}</span>{children}</label>`.
    - `OptionGroup({ legend, children }: { legend: string; children: ReactNode })`
      → `<div role="group" aria-label={legend} className="option-group"><span className="option-group-legend">{legend}</span>{children}</div>`.
    - `StartButton({ label = "Começar", disabled, onClick }: { label?: string; disabled?: boolean; onClick?: () => void })`
      → `<div className="actions start-row">` com um `Button` (`common/Button.tsx`,
      `variant="primary"`, `className="primary start"`, `aria-label={label}`).
      Sem `onClick` o botão é `type="submit"` e mostra `{label} <kbd>Enter</kbd>`;
      com `onClick` é `type="button"`, mostra só `{label}` e chama `onClick` no clique.
  - `ConfigScreen.tsx` importa e usa `Field`, `OptionGroup` e `StartButton`
    (o `StartButton` é o último filho do `<form>`); `DailyScreen.tsx` usa
    `StartButton` com `label="Começar treino do dia"` e `onClick`. Nenhum dos
    dois contém mais `className="primary start"`. O `DailyScreen` continua sem
    montar `options`/`history` com bloco em andamento (`inRound`, T76).
  - *Testes:* `src/ui/coherence.test.tsx`, `describe("T78 AC-1: shared form components")`:
    (a) `Field` renderiza `label.field` com o texto e o filho, e o filho é
    achado por `getByLabelText`; (b) `OptionGroup` renderiza
    `getByRole("group", { name })` com a legenda; (c) `StartButton` sem
    `onClick` é `type="submit"`, nome "Começar", tem `<kbd>Enter</kbd>` e
    respeita `disabled`; com `onClick` é `type="button"`, sem `kbd`, e o clique
    chama `onClick` uma vez; (d) varredura de fonte: `ConfigScreen.tsx`
    importa `Field`, `OptionGroup` e `StartButton` de `./common/Form`,
    `DailyScreen.tsx` importa `StartButton`, e nenhum dos dois contém
    `className="primary start"`.
- **AC-2** — Revisar mostra o texto com o cursor marcado e a resposta
  esperada, sem crases cruas.
  - Novo componente `src/ui/VimReviewCard.tsx`:
    `VimReviewCard({ card, onMark }: { card: VimReviewCard (de storage/review); onMark?: (id: string, grade: 1 | 3) => void })`.
    Renderiza o conteúdo de um item (o `<li className="vim-review-card">` fica no `ConfigScreen`):
    - descrição `<p className="vim-review-label" data-testid="vim-review-label">`:
      `card.label` com cada trecho entre crases virando `<code>` (sem as
      crases); o `textContent` não tem "`";
    - texto `<pre className="vim-review-text" data-testid="vim-review-text">`
      com `card.lines` unidas por `\n`; o caractere em `card.start` fica em
      `<span className="vim-review-cursor" data-testid="vim-review-cursor">`
      e o caractere em `card.target` em
      `<span className="vim-review-target" data-testid="vim-review-target">`
      (se `start` igual a `target`, só o cursor); posição fora da linha
      (linha vazia ou coluna além do fim) vira um espaço `" "` dentro do span;
    - resposta `<kbd data-testid="vim-review-answer">{card.solution}</kbd>`
      precedida do texto "resposta:";
    - com `onMark`, os botões "Acertei" (`onMark(id, 3)`) e "Errei"
      (`onMark(id, 1)`) em `<span className="vim-review-actions">`.
  - `ConfigScreen.tsx` troca `<span>{card.label}</span>` e os botões por `<VimReviewCard>`.
  - Cores só por tokens (`--selection`, `--accent` etc. de `theme.css`).
  - *Testes:* `src/ui/ReviewScreen.test.tsx` (jsdom), renderizando
    `VimReviewCard` com cartões literais: cursor marca o caractere de `start`;
    alvo marca o de `target`; linha vazia dá cursor `" "`; resposta mostra a
    `solution`; descrição sem crase e com `<code>`; botões chamam `onMark`;
    sem `onMark` não há botões.
- **AC-3** — O seletor da Evolução mostra texto legível, nunca a chave crua.
  - Hoje o rótulo da Digitação: Texto é o `textConfigKey` cru
    (`words:pt:200:time:30:false:false:false`). Nova função pura em
    `src/ui/format.ts`: `readableConfigLabel(label: string): string`. Se
    `label` tem 8 partes separadas por `:` começando por `words`
    (`source:language:listSize:mode:size:punctuation:numbers:lenientAccents`)
    ou 3 partes começando por `quote` (`source:language:lenientAccents`),
    devolve `textConfigLabel` (de `src/typing/text.ts`) das configurações
    reconstruídas; qualquer outro texto volta igual: língua fora de `pt`/`en`,
    `listSize` fora de `200`/`1000`, `mode` fora de `time`/`words`, `size` que
    não seja inteiro positivo, booleano que não seja `true`/`false`.
  - `ProgressScreen.tsx` mostra `${readableConfigLabel(cfg.label)} (${n})` no botão.
  - *Testes:* `src/ui/format.test.ts` (`describe("T78 AC-3: readableConfigLabel")`):
    `words:pt:200:time:30:false:false:false` → `palavras · português · 200 · 30 s`;
    `words:en:1000:words:25:true:true:true` → `palavras · inglês · 1000 · 25 palavras · pontuação · números · acentos opcionais`;
    `quote:pt:false` → `frase · português`; `Nível 2 · 30 s` e `words:xx:1` voltam iguais.
    E2E `tests/e2e/progress.spec.ts`: novo teste com dois resultados em
    `popis.text-typing` (`TEXT_TYPING_KEY`, array de `TextResult` de `src/storage/text-typing.ts`)
    de configurações diferentes; o grupo "Configurações de Digitação: Texto"
    mostra `palavras · português` e nenhum botão contém `:false`.
- **AC-4** — A Referência separa lista e verbete com respiro, e a busca continua.
  - CSS em `src/ui/app.css`: `.ref-body` `gap: var(--space-5)`;
    `.ref-sections` ganha `padding-right: var(--space-4)` e
    `border-right: 1px solid var(--selection)`; `.ref-entries`
    `gap: var(--space-5)`; `.ref-entry` `gap: var(--space-2)` e
    `padding: var(--space-3) var(--space-4)`.
  - *Testes:* `src/ui/RefScreen.test.tsx`, `describe("T78 AC-4: readable layout")`:
    (a) varredura do bloco de cada seletor em `app.css` com essas declarações;
    (b) render: digitar na busca filtra os verbetes e a `nav` "Seções"
    continua presente ao lado de `ref-entries`.

### Existing tests

- `src/ui/Adaptive.test.tsx:118` espera `"chegar ao \`(\` com 2 teclas"` em
  `vim-review-cards`; a AC-2 tira as crases, então passa a esperar
  `"chegar ao ( com 2 teclas"` (mesma asserção, texto da AC). Ajustado no
  commit de testes.
- `src/ui/coherence.test.tsx` (T74) fixa a lista `COMMON_COMPONENTS` dos
  CSS de `src/ui/common/`; a AC-1 cria `Form.css`, então `"Form"` entra na
  lista (o CSS do `Form` segue a mesma regra de tokens de escala).
- Testes que procuram o botão por nome "Começar" / "Começar treino do dia"
  continuam valendo (`aria-label` igual).

## Out of scope

- Verbetes novos da Referência.

## Files owned

- `src/ui/` (inclui `src/ui/common/Form.tsx`, `Form.css`, `VimReviewCard.tsx`, `ReviewScreen.test.tsx`)
- `tests/e2e/progress.spec.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T78): …`
- [x] tests — `test(T78): …`
- [x] models — `feat(T78): …`
- [x] behaviour — `feat(T78): …`
- [x] quality — `chore(T78): …`
- [x] docs — `docs(T78): …`

## Log

- 2026-12-03: nota criada a pedido do dono, a partir do plano da T59.
- 2026-12-04 — revisão após integrar T75 e T76 na `main`: no `DailyScreen`
  os painéis `options` e `history` só existem sem bloco em andamento
  (`inRound`); a AC-1 não pode desfazer isso
  (`tests/regressions/T76-daily-round-panels.test.ts`). Teste em
  `tests/regressions/` precisa ser `.test.ts`.
- 2026-12-04 — spec (batch, fase 1): AC-1 a AC-4 detalhadas com componentes,
  assinaturas e testes. UNATTENDED CHOICE: cartão do Revisar com texto, cursor
  e alvo marcados e a resposta em `kbd` (padrão do plano); rótulos legíveis em
  `src/ui/format.ts`.
- 2026-12-04 — TEST REPAIR: `COMMON_COMPONENTS` em `coherence.test.tsx`
  ganha `"Form"`; a AC-1 pede `src/ui/common/Form.css` e o teste da T74
  exigia exatamente quatro CSS. Nenhuma asserção removida.
- 2026-12-04 — models (batch, fase 1): `Field`, `OptionGroup`, `StartButton`
  (`common/Form.tsx` + `Form.css`), `VimReviewCard` e `readableConfigLabel`
  com corpos `todo`. Próximo: comportamento (passo 5).
- 2026-12-04 — comportamento e qualidade (batch, fase 2): `Field`,
  `OptionGroup`, `StartButton`, `VimReviewCard`, `readableConfigLabel` e o CSS
  da Referência implementados; `ConfigScreen`, `DailyScreen` e
  `ProgressScreen` passam a usá-los. Nenhum `todo` restante. `npm run check`,
  `npm run coverage` e o e2e `progress.spec.ts` verdes. Nenhum desvio do spec.
- Manual checks: ver as telas de configuração, Revisar, Evolução e Referência
  no navegador (aparência, respiro entre lista e verbete).
