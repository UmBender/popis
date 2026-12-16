---
id: T141
title: Aprender - progresso e resultado padrão em Vim, GDB, Shell e Regex
status: review
branch: task/T141-learn-lesson-result
depends_on: [T140]
adrs: [ADR-T141-1]
tags: [task]
---

# T141 Aprender - progresso e resultado padrão em Vim, GDB, Shell e Regex

## Goal

Ao praticar uma lição de Vim, GDB, Shell ou Regex, a pessoa vê o progresso na
`RoundBar` e, ao terminar, um cartão de resultado como o da Digitação, com
**Próxima lição**, **Refazer**, `Enter` e `Esc`.

## Spec

O modelo é o `ResultView` e os atalhos de `src/ui/TypingLearnScreen.tsx`.

- **AC-1** — **Barra:** em Praticar, `RoundBar` mostra `exercício` (`k/3`) e `erros`
  (tentativas erradas na lição, somando os exercícios). No Vim, que não tem
  tentativa errada, o segundo valor é `teclas` (digitadas no exercício atual).
  *Teste:* `src/ui/learn/learn-screens.test.tsx` (`T141 AC-1 …`).
- **AC-2** — **Resultado:** ao concluir, `LessonResult`
  (`src/ui/learn/LessonResult.tsx` e `.css`) substitui o exercício: título
  `Lição concluída` em `--correct` e `<dl className="pairs">` com `Exercícios`
  (quantos foram feitos, 2 ou 3, porque acertar de primeira pula um) e `Erros`
  (no Vim, `Teclas`, somando os exercícios feitos). `data-testid="learn-done"`
  continua, agora no cartão. No GDB, a saída do último comando executado continua
  visível abaixo do cartão (T121).
  *Testes:* `src/ui/learn/LessonResult.test.tsx`, `src/ui/*ScreenLearn*.test.tsx`.
- **AC-3** — **Ações do resultado:** **Próxima lição** (primário: a próxima não
  concluída na ordem do currículo), **Refazer** (volta ao exercício 1 com os
  contadores zerados), **Treinar** (quando a lição tem treino) e **Voltar à
  trilha**. Sem próxima lição, aparece `Trilha completa` e nenhum botão primário
  de avanço.
  *Testes:* `src/ui/learn/LessonResult.test.tsx`, `src/ui/learn/learn-screens.test.tsx`.
- **AC-4** — **`Enter`:** no resultado, fora de controles, faz **Próxima lição**. O
  `Enter` que enviou a última resposta não pode avançar sozinho: o atalho ignora
  o mesmo evento (`defaultPrevented`) e teclas repetidas (`event.repeat`).
  *Testes:* `src/ui/learn/LessonResult.test.tsx` (`useLessonResultEnter`), `src/ui/learn/learn-screens.test.tsx` ("the Enter that ends the lesson
  does not open the next one").
- **AC-5** — **`Esc`:** volta à trilha em Entender, Ver, Praticar e no resultado.
  **Exceção:** no Praticar do Vim, `Esc` é tecla do editor e continua indo para o
  exercício; lá se sai por `:q` ou pelo botão.
  *Teste:* `src/ui/learn/learn-screens.test.tsx`.
- **AC-6** — **Lição já concluída:** continua abrindo em Praticar, com o aviso
  `Esta lição já foi concluída.` e **Treinar**.
  *Testes:* `src/ui/*ScreenLearn.test.tsx`.
- **AC-7** — **Registro:** um ADR `ADR-T141-1` emenda o ADR-T77-1 (*Sem atalhos
  novos*): a lição ganha `Enter` no resultado e `Esc`, com a exceção do Vim.
- **AC-8** — **Navegador:** os specs `vim`, `gdb`, `shell-drill`, `regex`,
  `mobile`, `coherence` e `typing-learn` de `tests/e2e/` passam, adaptados só onde
  esta nota muda a tela. Sem rolagem horizontal em 390 px.

### Testes existentes a adaptar

Ao concluir, o exercício some e dá lugar ao cartão. Os testes que refaziam o
exercício depois do fim usam **Refazer**; os que digitavam depois do fim conferem
que nada muda no resultado.

Adaptar é trocar o seletor ou o texto que mudou aqui; a verificação de
comportamento continua a mesma. Nenhum caso é apagado nem afrouxado.

## Out of scope

- Reprovação, metas de tempo ou de precisão nesses módulos.
- Gravar erros ou teclas no histórico.
- Conteúdo dos currículos e regras dos exercícios. O dono quer estender as
  lições no futuro, em tasks próprias.
- Trancar unidades: nos quatro módulos toda lição continua aberta.
- Tela de Aprender da Digitação, que é o modelo.

## Files owned

- `src/ui/learn/LessonResult*`, `src/ui/learn/learn-screens.test.tsx`
- `docs/decisions/ADR-T141-1 *.md`
- `src/ui/vim/LearnDrill.tsx`, `src/ui/gdb/LearnDrill.tsx`,
  `src/ui/shell-drill/LearnDrill.tsx`, `src/ui/regex/LearnDrill.tsx`
- `src/ui/*ScreenLearn*.test.tsx` (menos `TypingLearnScreen*`), `src/ui/App*.test.tsx`,
  `src/ui/Adaptive.test.tsx`, `src/ui/coherence.test.tsx`, os specs de
  `tests/e2e/` citados no último AC
- `src/ui/app.css`, `src/ui/common/Card.css` (remover estilos que ficarem sem uso)

### Contrato (modelos)

`src/ui/learn/LessonResult.tsx` exporta:

- `LessonResult({ exercises, errors, errorLabel?, onNext, onRetry, onPractice?, onBack, children? })`.
  `errorLabel` é `"Erros"` (padrão) ou `"Teclas"` (Vim). `onNext === null` mostra
  `Trilha completa`. `onPractice` ausente esconde **Treinar**. Habilita o
  `Enter` (hook interno `useLessonResultEnter(onNext)`).
- `useLessonResultEnter(onNext: (() => void) | null): void`: `keydown` em `window`;
  chama `onNext` com `Enter` sem `ctrl/meta/alt`, sem `defaultPrevented`, sem
  `repeat` e fora de campos e controles.
- `useLessonEscape(onBack: () => void): void`: `keydown` `Escape` em `window`
  chama `onBack` se o evento não tem `defaultPrevented`. Os quatro `LessonView`
  o usam.

Cada `LearnDrill.tsx` passa `onNext` (a próxima lição não concluída, ou `null`)
ao exercício. UNATTENDED CHOICE: a próxima lição é a primeira não concluída do
currículo, exceto a atual, e abre em Entender.

## Subtasks (one commit each)

- [x] spec — `docs(T141): …`
- [x] tests — `test(T141): …`
- [x] models — `feat(T141): …`
- [x] behaviour — `feat(T141): …`
- [x] quality — `chore(T141): …`
- [x] docs — `docs(T141): …`

## Log

- 2026-12-16 — task criada. Depende da T140, que mexe nos mesmos arquivos.
- 2026-12-16 — spec, tests e modelos (fase 1): ADR-T141-1 emenda o ADR-T77-1; `LessonResult` e os hooks com assinaturas.
- 2026-12-16 — comportamento. `LessonResult` (cartão `learn-done`, `Próxima lição` primário, `Refazer`, `Treinar` só se há treino, `Voltar à trilha`, `Trilha completa` sem próxima) substitui o exercício nos quatro `LearnDrill.tsx`; `RoundBar` com `exercício k/3` e `erros` (`teclas` no Vim). No GDB a saída do último comando fica abaixo do cartão. UNATTENDED CHOICE: `useLessonResultEnter` e `useLessonEscape` escutam em captura (`window`), como o `Enter` da trilha, senão o `Shell.tsx` consome `Enter`/`Esc` antes; os dois chamam `preventDefault`. A exceção do Vim é o campo do exercício, marcado com `data-lesson-editor`: o `Esc` vindo dele é ignorado. UNATTENDED CHOICE (fora de *Files owned*): `LessonFrame` ganhou o contexto `LessonFrameBack`; o cartão o usa para esconder o `Voltar à trilha` do topo, porque os testes buscam um único botão com esse nome.
- 2026-12-16 — TEST REPAIR: `learn-screens.test.tsx` ("Esc in Entender, Ver and on the result returns to the track"), o teste abria a segunda lição sem `cleanup()` e cada rádio casava duas vezes; `cleanup()` acrescentado, nenhuma asserção removida (AC-5).
- 2026-12-16 — TEST ADAPT: `VimScreenLearn.test.tsx` ("keys after the exercise is done change nothing") agora confere que o cartão mantém os números e o exercício sumiu (nota, *Testes existentes a adaptar*).
- 2026-12-16 — qualidade. `npm run check` verde; Playwright `vim gdb shell-drill regex` (31) e `mobile coherence typing-learn` passam sem mudança. Nenhum estilo ficou sem uso (`.vim-better` ainda serve ao aviso `learn-was-done`).
- Manual checks: ver o cartão de resultado e a barra nos quatro módulos, em 390 px e em desktop.
- 2026-12-16 — revisão antes da integração. Três bugs da própria feature, corrigidos nesta branch com teste de regressão vermelho antes:
  - `Esc` com o menu do celular aberto saía da lição e deixava o menu aberto. Causa: `useLessonEscape` escuta em captura, antes do `Shell.tsx`. Agora, com o menu aberto, o `Esc` é dele. Teste: `tests/regressions/T141-lesson-esc-open-menu.test.tsx`.
  - No Praticar do Vim, `Esc` com o foco fora do campo saía da lição. Causa: só o `Esc` vindo do campo era ignorado. Agora ele devolve o foco ao campo. Teste: `tests/regressions/T141-vim-esc-outside-field.test.tsx`.
  - Linhas de botões e etapas coladas, sem espaço. Causa: `.actions` e `.lesson-steps` sem margem na lição. Teste: `tests/e2e/regression-T141-lesson-buttons-touching.spec.ts`.
