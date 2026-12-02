---
id: T70
title: Destaque de sintaxe nos códigos
status: review
wave: 0
branch: task/T70-syntax-highlight
depends_on: []
adrs: ["ADR-T70-1", "ADR-T70-2"]
tags: [task, ui]
---

# T70 Destaque de sintaxe nos códigos

## Goal

Todo bloco de código mostrado no app (Referência de C++ e Python, KACTL,
Digitação, GDB, Vim) ganha destaque de sintaxe, com as cores do tema
Kanagawa Dragon e sem mudar o texto copiado.

## Pedido do dono (2026-12-02)

- "Algum syntax highlight nos códigos."

## Fatos (2026-12-02)

- `src/ui/theme.css` tem só 10 tokens, e `--correct`, `--wrong` e
  `--warning` significam acerto, erro e aviso. Não há cor para palavra-chave,
  string, número nem comentário.
- Não existe tokenizador no repositório. O bundle tem 1,5 MB.
- Blocos de código em `src/ui`: `RefScreen`, `KactlScreen`, `TypingScreen`,
  `gdb/CodeView`, `vim/Preview`, `vim/EditDrill`, `vim/LearnDrill`,
  `StlScreen`, `CompileScreen`, `WaScreen`.

## Decisões do dono (2026-12-02)

- **Abordagem:** tokenizador próprio em TypeScript puro (fora de `src/ui/`),
  sem biblioteca. Vira ADR no passo de spec.
- **Linguagens:** C++, Python e bash/shell. Qualquer outra (Java, texto)
  fica em texto puro.
- **Telas:** todas, inclusive a Digitação.
- **Digitação:** a marca `mark-*` (acerto, erro, cursor) vence. O destaque
  só aparece onde não há marca, e o contrato dos spans não muda.
- **Cores:** tokens novos `--syn-*` em `theme.css`, com valores da paleta de
  origem, e nenhum dos tokens de acerto/erro/aviso. Vira ADR no passo de
  spec. Mapa:
  - keyword: magenta `#aa88ac`
  - tipo: ciano `#82b0ab`
  - função: bright green `#7bb57b`
  - string: bright blue `#75b8d3` (não repete o `--accent`; padrão
    delegado ao agente, o dono pode trocar)
  - número: indexed 16 `#c28f6f`
  - comentário: `--muted`
  - pré-processador: bright yellow `#ecc57e`
- **Detalhes técnicos (fechados com os padrões propostos):**
  1. `tokenize(lang, texto)` devolve tokens que, concatenados, dão o texto
     exato (teste de propriedade). Também funciona por linha para o GDB,
     com comentários e strings de várias linhas.
  2. Linguagem desconhecida fica em texto puro.
  3. O texto copiado e o `textContent` não mudam.
  4. Um teste confere o contraste mínimo (WCAG AA, 4,5:1) de cada `--syn-*`
     sobre `--surface`.
  5. Os testes de componente dos blocos existentes passam sem alteração.
  6. Uma task só, sem dividir.

## Spec

Decisões: [[ADR-T70-1 Tokenizador próprio para destaque de sintaxe]] e
[[ADR-T70-2 Tokens de cor para destaque de sintaxe]].

### Módulos, tipos e assinaturas

`src/highlight/tokenize.ts` (TypeScript puro, sem DOM):

```ts
export type HighlightLang = "cpp" | "python" | "bash";
export type TokenKind =
  | "plain" | "keyword" | "type" | "function"
  | "string" | "number" | "comment" | "preprocessor";
export type Token = { readonly kind: TokenKind; readonly text: string };

/** "cpp" | "c++" → cpp; "py" | "python" → python; "bash" | "sh" | "shell" → bash
 *  (sem diferença de maiúsculas); qualquer outro nome → null. */
export function toHighlightLang(name: string): HighlightLang | null;
/** Tokens maximais: concatenados dão `text`; nenhum vazio; vizinhos com
 *  classes diferentes. `lang === null` → um token plain (ou [] se text === ""). */
export function tokenize(lang: HighlightLang | null, text: string): Token[];
/** tokenize(lang, lines.join("\n")) cortado nas quebras: um Token[] por
 *  linha, sem o "\n", maximal dentro da linha; linha vazia → []. */
export function tokenizeLines(lang: HighlightLang | null, lines: readonly string[]): Token[][];
/** A classe de cada unidade UTF-16 de `text` (length === text.length). */
export function charKinds(lang: HighlightLang | null, text: string): TokenKind[];
/** charKinds por linha, com o estado de tokenizeLines (result[i].length === lines[i].length). */
export function charKindsByLine(lang: HighlightLang | null, lines: readonly string[]): TokenKind[][];
```

`src/highlight/words.ts`: `CPP_KEYWORDS`, `CPP_TYPES`, `PYTHON_KEYWORDS`,
`PYTHON_TYPES` e `BASH_KEYWORDS`, cada um `ReadonlySet<string>` com
exatamente as palavras da seção *Regras do tokenizador*.

`src/ui/Highlight.tsx`:

```ts
/** "" para plain; `syn-${kind}` para as outras classes. */
export function synClass(kind: TokenKind): string;
/** Cada token plain vira texto solto; os outros, <span className={synClass(kind)}>. */
export function Tokens({ tokens }: { readonly tokens: readonly Token[] }): ReactNode;
/** <Tokens tokens={tokenize(lang, text)} /> (com useMemo). */
export function Highlighted(props: { readonly lang: HighlightLang | null; readonly text: string }): ReactNode;
```

### Regras do tokenizador

Varredura da esquerda para a direita. Um identificador é
`[A-Za-z_][A-Za-z0-9_]*` e é classificado assim, nesta ordem: `keyword` se
está na lista de palavras-chave da linguagem; `type` se está na lista de
tipos; `function` se depois dele vêm zero ou mais espaços/tabs e um `(`
(na mesma linha); senão `plain`. Um número só começa num dígito fora de
identificador (os dígitos de `x1` são do identificador). Todo outro
caractere é `plain`. Strings: a barra invertida escapa o caractere seguinte,
exceto `\n`; a string termina na aspa de fechamento ou **antes** do `\n` (ou
no fim do texto) se não fechar.

**C++**, nesta prioridade em cada posição:

1. `#` como primeiro caractere não branco (espaço/tab) da linha →
   `preprocessor` até antes do `\n` (a linha toda, mesmo com `//` ou `/*`).
   O branco antes do `#` é `plain`. Um `#` em outro lugar é `plain`.
2. `//` → `comment` até antes do `\n`. `/*` → `comment` até `*/` inclusive,
   atravessando linhas; sem `*/`, até o fim do texto.
3. `"` ou `'` → `string` (regras acima).
4. Dígito → `number` com o regex
   `^(?:0[xX][0-9a-fA-F']+|0[bB][01']+|\d[\d']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[A-Za-z_]*`
   (o sufixo pega `LL`, `ull`, `f`).
5. Identificador.
- Palavras-chave: `alignas alignof break case catch class const constexpr
  const_cast continue decltype default delete do dynamic_cast else enum
  explicit extern false for friend goto if inline mutable namespace new
  noexcept nullptr operator private protected public register
  reinterpret_cast return sizeof static static_assert static_cast struct
  switch template this throw true try typedef typename union using virtual
  volatile while`.
- Tipos: `auto bool char char16_t char32_t double float int int8_t int16_t
  int32_t int64_t long short signed size_t uint8_t uint16_t uint32_t
  uint64_t unsigned void wchar_t __int128 string vector array deque list map
  set multimap multiset unordered_map unordered_set queue priority_queue
  stack pair tuple bitset ll ull ld vi pii`.

**Python**:

1. `#` → `comment` até antes do `\n`.
2. `"""` ou `'''` → `string` até o mesmo trio inclusive, atravessando
   linhas; sem fechamento, até o fim do texto.
3. `"` ou `'` → `string` de uma linha (regras acima).
4. Prefixo: um identificador inteiro de 1 ou 2 letras, todas de `rRbBuUfF`,
   seguido direto de aspa, faz parte da string (`f"{x}"`, `rb'\d'`). `fr = 1`
   e `abc"x"` não são prefixo.
5. Dígito → `number` com
   `^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)[jJ]?`.
6. Identificador.
- Palavras-chave: `False None True and as assert async await break class
  continue def del elif else except finally for from global if import in is
  lambda nonlocal not or pass raise return try while with yield`.
- Tipos: `bool bytearray bytes complex dict float frozenset int list object
  set str tuple`.

**bash**:

1. `#` no início do texto ou logo depois de espaço, tab ou `\n` →
   `comment` até antes do `\n` (`$#` não é comentário).
2. `'` → `string` sem escapes até a próxima `'`; `"` → `string` com
   escapes. As duas terminam antes do `\n` se não fecharem na linha.
3. Dígito → `number` com `^\d+`.
4. Identificador (sem tipos).
- Palavras-chave: `if then else elif fi case esac for select while until
  do done in function time break continue return exit local export
  readonly declare unset shift`.

### Telas

Regra geral: o `textContent` de todo bloco e o texto copiado não mudam; os
`data-testid`, `className` e atributos existentes não mudam; só entram
`<span className="syn-…">` em volta do texto com classe diferente de
`plain`.

| Tela | Bloco | Linguagem | Como |
|------|-------|-----------|------|
| `RefScreen` | `ref-signature`, `ref-example` (dentro do `<code>`) | `toHighlightLang(entry.lang)` (`"py"` → python) | `<Highlighted>` |
| `RefScreen` | `ref-input`, `ref-output` | — | sem mudança |
| `KactlScreen` | `kactl-code` | cpp | `<Highlighted>` |
| `KactlScreen` | `kactl-usage`, `kactl-notice` | — | sem mudança |
| `gdb/CodeView` | cada `.gdb-line-text` | cpp | `tokenizeLines("cpp", lines)` com `useMemo` + `<Tokens>`; calhas sem destaque |
| `StlScreen` | cada `.gdb-line-text` de `stl-code` | cpp | `tokenizeLines` + `<Tokens>` |
| `maratona/LineChoicePicker` (`CodeLinePicker`, usado por Compilação e Caça ao WA) | cada `.compile-line-text` | cpp | `tokenizeLines` + `<Tokens>` |
| `TypingScreen` | `typing-code` | `snippet.language` | ver abaixo |
| `vim/EditDrill` `Buffer` | `vim-code`, `vim-after` | a do trecho: `CORPUS.find((s) => s.id === target.snippetId)?.language ?? null` (`CORPUS` de `src/typing/corpus`) | prop `lang` |
| `vim/LearnDrill` | `learn-buffer`, `vim-code`, `vim-after` | cpp | prop `lang="cpp"` no `Buffer` |
| `vim/Preview` `ModalExample` | `.vim-example .vim-code` | cpp | mesma regra do `Buffer` |

**Digitação.** `TypingScreen` calcula uma vez por trecho
`charKinds(snippet.language, snippet.text)` codificado numa string de um
caractere por unidade (`plain " "`, `keyword "k"`, `type "t"`, `function
"f"`, `string "s"`, `number "n"`, `comment "c"`, `preprocessor "p"`) e
passa ao `Line` memoizado uma prop nova `kinds: string` (a fatia da linha,
como `marks`). No `Line`, o caractere recebe `synClass(kind)` na lista de
classes **só** se a marca é `pending` e ele não é o cursor (`i !== cursor`).
Acerto, erro e cursor ficam sem `syn-*`. `data-mark`, `mark-*`, `space`,
`ghost-cursor` e `cursor` não mudam.

**Vim.** `Buffer` ganha `readonly lang?: HighlightLang | null` (padrão
`null`, sem destaque). A classe vem de `charKindsByLine(lang, lines)`. Um
caractere `col < text.length` cuja lista de classes ficaria vazia (sem
cursor, sem marca, sem seleção) e cuja classe não é `plain` vira
`<span className={synClass(kind)}>`; os demais saem como hoje. O
`ModalExample` do `Preview` aplica a mesma regra ao seu buffer (o caractere
sob o cursor fica sem `syn-*`), sem trocar seu markup pelo do `Buffer`.

**CSS.** `theme.css` ganha os sete `--syn-*` de ADR-T70-2;
`docs/architecture/Theme.md` ganha as sete linhas na tabela *Tokens da
interface*; o fim de `app.css` ganha, depois de `.mark-pending`, uma regra
`.syn-<kind> { color: var(--syn-<kind>); }` para cada uma das sete classes.

### Critérios de aceitação

- **AC-1 — C++.** O tokenizador segue as regras de C++.
  `src/highlight/tokenize.test.ts` → `describe("tokenize cpp")`:
  `tokenize cpp marks types, function calls and punctuation`,
  `tokenize cpp gives keywords priority over function calls`,
  `tokenize cpp marks a call with spaces before the parenthesis as a function`,
  `tokenize cpp marks a directive as preprocessor only at the line start`,
  `tokenize cpp marks line and block comments, unterminated ones to the end`,
  `tokenize cpp marks strings and chars with escapes, cut at the end of the line`,
  `tokenize cpp marks decimal, float, hex and separated numbers with suffixes`,
  `tokenize cpp keeps digits inside identifiers plain`,
  `tokenize cpp leaves library names plain`,
  `tokenize cpp marks every listed keyword and type`.
- **AC-2 — Python.** `describe("tokenize python")`:
  `tokenize python marks def, function names and builtin types`,
  `tokenize python marks hash comments to the end of the line`,
  `tokenize python marks prefixed strings only when the prefix is a whole word`,
  `tokenize python marks triple-quoted strings across lines, unterminated ones to the end`,
  `tokenize python cuts an unterminated single-quoted string at the end of the line`,
  `tokenize python marks numbers with underscores, hex, exponents and j`,
  `tokenize python marks every listed keyword and type`.
- **AC-3 — bash.** `describe("tokenize bash")`:
  `tokenize bash marks a hash as comment only at a word start`,
  `tokenize bash marks loop keywords, numbers and double-quoted strings`,
  `tokenize bash marks a function definition`,
  `tokenize bash reads single-quoted strings without escapes`,
  `tokenize bash keeps words with digits and options plain`,
  `tokenize bash cuts an unterminated string at the end of the line`,
  `tokenize bash marks every listed keyword`.
- **AC-4 — Linguagem desconhecida.** `describe("tokenize languages")`:
  `toHighlightLang maps known names and returns null for the others`,
  `tokenize without a language returns the text as one plain token`,
  `tokenize of an empty text returns no tokens`.
- **AC-5 — Concatenação e linhas.** `describe("tokenizeLines")` no mesmo
  arquivo: `tokenizeLines carries a block comment into the next line`,
  `tokenizeLines carries a python triple-quoted string into the next line`,
  `tokenizeLines returns an empty list for an empty line`,
  `charKinds gives one kind per UTF-16 unit`,
  `charKindsByLine gives one kind list per line`; e
  `src/highlight/tokenize.prop.test.ts` → `describe("tokenize properties")`:
  `tokens concatenate to the exact text in every language`,
  `tokens are never empty and neighbours never share a kind`,
  `tokenizeLines equals tokenize of the joined lines cut at the newlines`,
  `charKinds and charKindsByLine expand the tokens`,
  `tokenize without a language marks every character plain`.
- **AC-6 — Tokens de cor.** Os sete `--syn-*` existem em `theme.css` e no
  Theme com os valores de ADR-T70-2, cada um com contraste ≥ 4,5:1 sobre
  `--surface`, nenhum igual a `--accent`, `--correct`, `--wrong` ou
  `--warning`. `tests/syntax-theme.test.ts` → `describe("syntax theme")`:
  `theme declares the seven syntax tokens with the palette values`,
  `every syntax token reaches 4.5:1 contrast on the surface`,
  `no syntax token reuses the accent or a verdict colour`; e o existente
  `tests/colors.test.ts` → `theme.css declares exactly the tokens of the Theme note`.
- **AC-7 — Componentes.** `src/ui/Highlight.test.tsx` →
  `describe("Highlight components")`:
  `Highlighted keeps the exact text and wraps only non-plain tokens`,
  `Highlighted without a language renders bare text`,
  `Tokens renders the given tokens in order`,
  `synClass names the class of each kind and none for plain`.
- **AC-8 — Blocos por linha (GDB, STL, Compilação, WA).** O estado de
  comentário atravessa as linhas; as calhas ficam sem destaque.
  `describe("Highlight line views")`:
  `CodeView highlights each gdb line with comments carried across lines`,
  `CodeLinePicker highlights the C++ of each line button`,
  `StlScreen highlights the shown C++ lines`.
- **AC-9 — Referência e KACTL.** Assinatura, exemplo e código destacados com
  o `textContent` igual ao dado; entrada, saída, uso e aviso de licença sem
  destaque; o texto copiado continua o do dado. `describe("Highlight reference")`:
  `RefScreen highlights the signature and example of a C++ entry`,
  `RefScreen highlights a Python example as python`,
  `RefScreen keeps input and output plain`,
  `KactlScreen highlights the code and keeps usage and notice plain`; e os
  existentes `RefScreen.test.tsx` (`writeText` com `entry.example`) e
  `KactlScreen.test.tsx` (`writeText` com `FLOYD.code`).
- **AC-10 — Digitação: a marca vence.** `describe("Highlight typing")`:
  `TypingScreen highlights only pending characters away from the cursor`,
  `TypingScreen removes the highlight from typed and wrong characters`.
- **AC-11 — Vim: a marca vence.** `describe("Highlight vim")`:
  `Buffer highlights unmarked characters and lets the cursor, marks and selection win`,
  `Buffer without a language renders no syntax class`,
  `VimScreen edit highlights both buffers in the snippet language`,
  `VimScreen learn highlights the example and the exercise as C++`,
  `LessonModal highlights the example as C++ with the cursor winning`.
- **AC-12 — Cores no app de verdade.** `tests/e2e/highlight.spec.ts`:
  `T70: the C++ reference paints keywords, types and numbers with the syntax tokens`,
  `T70: pending code in Typing takes the colour of its syntax token`.
- **AC-13 — Testes existentes intactos.** Nenhum arquivo de teste
  existente muda (`git diff main --stat` só mostra arquivos de teste
  novos), e `npm run check` passa.

## Out of scope

- Outras linguagens além de C++, Python e bash.
- Mudar o contrato dos spans `mark-*` da Digitação.
- Trocar o tema ou os tokens de interface existentes.
- Blocos fora da lista de *Fatos*: o treino de movimentos do Vim
  (`VimScreen`), o bloco do Treino do dia (`DailyTypingBlock`) e o
  terminal do Shell (`shell-drill/TerminalView`). Ver *Log*.

## Files owned

- `src/highlight/tokenize.ts`, `src/highlight/words.ts` (novos)
- `src/highlight/tokenize.test.ts`, `src/highlight/tokenize.prop.test.ts` (novos)
- `src/ui/Highlight.tsx`, `src/ui/Highlight.test.tsx` (novos)
- `src/ui/theme.css` (tokens `--syn-*`)
- `src/ui/app.css` (regras `.syn-*`; acrescentado no spec, ver *Log*)
- `docs/architecture/Theme.md` (linhas `--syn-*`; acrescentado no spec)
- `tests/syntax-theme.test.ts`, `tests/e2e/highlight.spec.ts` (novos)
- `src/ui/RefScreen.tsx`, `src/ui/KactlScreen.tsx`, `src/ui/TypingScreen.tsx`,
  `src/ui/gdb/CodeView.tsx`, `src/ui/vim/Preview.tsx`,
  `src/ui/vim/EditDrill.tsx`, `src/ui/vim/LearnDrill.tsx`,
  `src/ui/StlScreen.tsx`
- `src/ui/maratona/LineChoicePicker.tsx` (desenha o código da Compilação e
  do WA; acrescentado no spec). `CompileScreen.tsx` e `WaScreen.tsx` não
  precisam mudar.
- `vite.config.ts` (limiar de cobertura de `src/highlight/**`; acrescentado
  no spec)

## Subtasks (one commit each)

- [x] spec — `docs(T70): specify syntax highlight`
- [x] tests — `test(T70): add failing tests for syntax highlight`
- [x] models — `feat(T70): add highlight types and signatures`
- [x] behaviour — `feat(T70): implement the tokenizer and wire the blocks`
- [x] quality — `chore(T70): pass lint, format and coverage ratchet`
- [x] docs — `docs(T70): record syntax highlight log`

## Log

- 2026-12-02 — Spec escrito na execução em lote (fase 1 de 2). ADRs
  ADR-T70-1 (tokenizador) e ADR-T70-2 (tokens `--syn-*` e regra "a marca
  vence").
- 2026-12-02 — *Files owned* ampliado: `app.css` (as regras `.syn-*`
  precisam de um lugar e `theme.css` só guarda valores),
  `docs/architecture/Theme.md` (`tests/colors.test.ts` exige a tabela em
  sincronia com `theme.css`), `maratona/LineChoicePicker.tsx` (é ele quem
  desenha o código da Compilação e do WA) e `vite.config.ts` (limiar da
  pasta nova).
- 2026-12-02 — As linhas `--syn-*` do Theme entram no commit de testes,
  não no de spec: elas são o dado esperado de `tests/colors.test.ts`, que
  fica vermelho até `theme.css` ganhar os tokens no passo de comportamento.
- 2026-12-02 — UNATTENDED CHOICE: na Digitação, "sem marca" é o caractere
  `pending` fora do cursor; acerto, erro e cursor ficam sem destaque. O
  texto ainda não digitado fica colorido, com a opacidade atual.
- 2026-12-02 — UNATTENDED CHOICE: no Vim, cursor, seleção, alvo e
  diferenças vencem o destaque, como na Digitação. A linguagem do treino de
  edição vem do trecho do corpus; as lições do currículo (Aprender e
  modal) são C++, como os exemplos delas.
- 2026-12-02 — UNATTENDED CHOICE: `kactl-usage` (texto misto de prosa e
  código), `kactl-notice`, `ref-input` e `ref-output` ficam sem destaque.
- 2026-12-02 — UNATTENDED CHOICE: o bash entra no tokenizador, mas nenhuma
  tela da lista de *Fatos* mostra bash; o terminal do Shell, o treino de
  movimentos do Vim e o `DailyTypingBlock` ficam fora (não estão em
  *Fatos* nem em *Files owned*). Se o dono quiser, é uma task de
  seguimento pequena: os componentes `Highlighted`, `Tokens` e a prop
  `lang` do `Buffer` já servem.
- 2026-12-02 — UNATTENDED CHOICE: as listas de palavras-chave e tipos e as
  regras léxicas da seção *Regras do tokenizador* são as propostas do
  agente; o dono pode ajustar as listas sem mudar a arquitetura.
- 2026-12-02 — Testes (passo 3): `src/highlight/tokenize.test.ts`,
  `src/highlight/tokenize.prop.test.ts`, `src/ui/Highlight.test.tsx`,
  `tests/syntax-theme.test.ts` e `tests/e2e/highlight.spec.ts`, mais as
  linhas `--syn-*` do Theme. Vermelhos pelo motivo certo: `Cannot find
  module './tokenize'` / `../highlight/tokenize` e `--syn-keyword: expected
  undefined to be defined`; `tests/colors.test.ts` falha porque o Theme já
  lista os tokens que `theme.css` ainda não tem.
- 2026-12-02 — Validação do spec: uma implementação descartável (não
  commitada) passou em todos os testes novos, no `npx vitest run` inteiro
  (275 arquivos, 5493 testes, nenhum teste existente alterado), no
  `tsc --noEmit` e nos dois testes e2e novos no Chromium. Ela ficou no
  stash `batch-T70-2026-12-02 throwaway validation` (o agente não tinha
  permissão de apagar arquivos); serve só de referência e pode ser
  descartada pelo dono.
- 2026-12-02 — Implementação (fase 2 de 2, outra sessão): tokenizador novo
  em `src/highlight/` escrito do zero (o stash foi só consulta), componentes
  `Highlighted`/`Tokens`/`synClass`, tokens `--syn-*` e regras `.syn-*`, e as
  telas da tabela *Telas* ligadas. Nenhum teste existente ou do spec foi
  alterado. Sem desvio do spec. Dois detalhes de implementação: na
  Digitação o `Line` recebe `kinds` (um caractere por unidade) e só aplica
  `syn-*` ao caractere `pending` fora do cursor; no `Buffer` do Vim o
  `lang` do treino de edição vem de `CORPUS` pelo `snippetId`, e o
  `LearnDrill` passa `lang="cpp"` aos três buffers (exemplo, exercício e
  `vim-after`).
- 2026-12-02 — Qualidade: o `prettier` reformatou `tokenize.ts` e
  `Preview.tsx`. Cobertura de `src/highlight/**`: 98,46% de statements,
  92,62% de branches, 100% de funções e 99,06% de linhas; limiar novo no
  `vite.config.ts` (lines 99, statements 98, functions 100, branches 92).
- 2026-12-02 — Portões: `npm run check` verde (275 arquivos, 5493 testes),
  `npm run coverage` verde, `npm run test:e2e` verde (78 testes, incluindo
  os dois de `highlight.spec.ts`). `npm run test:fuzz` verde (49 arquivos,
  327 testes, 20000 casos).
