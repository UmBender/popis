---
id: T149
title: Biblioteca - strings
status: review
branch: task/T149-library-strings
depends_on: [T146]
adrs: []
tags: [task]
---

# T149 Biblioteca - strings

## Goal

Entram os 4 verbetes de strings do núcleo.

## Spec

- **AC-1** — **Verbetes:** o grupo `strings` tem, nesta ordem, os 4 verbetes
  abaixo. KMP e função Z vêm de `~/.config/nvim/lib/strings/`; hashing e trie
  são escritos no popis (a lib do Neovim não tem nenhum dos dois).

  | `id` | Verbete | `origin` | Arquétipo | O template (`<id>.cpp`) define |
  |------|---------|----------|-----------|--------------------------------|
  | `kmp` | KMP (função de prefixo) | `strings/kmp.cpp` | `algorithm` | `prefixFunction`, `kmpMatches` |
  | `z-function` | função Z | `strings/z-function.cpp` | `algorithm` | `zFunction`, `zMatches` |
  | `string-hashing` | hashing de string | `popis` | `structure` | `StringHash`, `lcpLength` |
  | `trie` | trie | `popis` | `structure` | `Trie` |

  Cada template compila sozinho (com o preâmbulo que o oráculo já usa).
  Interfaces dos dois escritos no popis:

  ```cpp
  struct StringHash {                     // módulo 2^61 - 1, base sorteada uma vez por execução
      explicit StringHash(const string &s);
      int size() const;
      unsigned long long get(int l, int r) const;  // hash de s[l, r); vazio dá 0
  };
  // maior prefixo comum de a[i..] e b[j..]; 0 <= i <= a.size()
  int lcpLength(const StringHash &a, int i, const StringHash &b, int j);

  template <int ALPHA = 26, char FIRST = 'a'> struct Trie {
      void insert(const string &s);
      bool erase(const string &s);                // tira uma cópia; false se não há
      int count(const string &s) const;           // cópias de s
      int countPrefix(const string &p) const;     // palavras que começam com p
  };
  ```

  Hashes de instâncias diferentes são comparáveis (a base é a mesma), e um
  byte qualquer (inclusive `\0`) conta. Na trie, as letras vão de `FIRST` a
  `FIRST + ALPHA - 1`.
  *Teste:* `src/lib/entries/strings/strings.test.ts`:
  `strings holds the four entries in page order` e
  `strings templates define their operations`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* da proposta e
  passa na rubrica da T144:
  - arquétipo;
  - `when` e `whenNot`;
  - `io` com `Entrada:`, `Saída:`, `Bordas:` e `Efeitos:`;
  - complexidade de tempo e memória;
  - exemplo com a saída gravada pelo `lib:oracle`;
  - um visual que explique o mecanismo;
  - armadilhas no formato `sintoma → causa → como evitar`.

  O código passa pela guarda contra cópia (T145).
  *Teste:* `src/lib/entries.test.ts` (rubrica, SPDX, registro),
  `src/lib/guard/guard.test.ts` e `src/lib/outputs.test.ts` (stress gravado,
  saídas), depois de `npm run lib:oracle -- strings --write`; e
  `every strings entry records the output of its example` em
  `src/lib/entries/strings/strings.test.ts`.
- **AC-3** — **Stress:** cada verbete tem `src/lib/stress/strings/<id>.cpp`,
  que inclui `"strings/<id>.cpp"`, e o nomeia em `stress`. Os de `kmp` e
  `z-function` são cópias dos testes do dono em `~/.config/nvim/tests/strings/`;
  os de `string-hashing` e `trie` comparam com força bruta.
  *Teste:* `every strings entry names its own stress test` em
  `src/lib/entries/strings/strings.test.ts` e os de `src/lib/outputs.test.ts`.

### Guarda contra cópia

Se um verbete importado da lib do Neovim passar do limiar da guarda (T145), a
task para em `blocked-owner`, com o trecho e a similaridade no *Log*. O dono
libera caso a caso (decisão de 2026-12-19). A sessão não reescreve o código
para escapar da guarda e não põe exceção por conta própria.

## Out of scope

- Ampliações do grupo, que vêm em tasks próprias.

## Files owned

- `src/lib/entries/strings/*` (com o `index.ts` e o `outputs.ts` do grupo),
  `src/lib/stress/strings/*`

## Subtasks (one commit each)

- [x] spec — `docs(T149): specify library strings`
- [x] tests — `test(T149): add failing tests for library strings`
- [x] behaviour — `feat(T149): implement library strings`
- [x] quality — sem commit: nada a mudar (ver *Log*)
- [x] docs — `docs(T149): record library strings log`

## Log

- **2026-12-19.** Nota criada a partir de [[Biblioteca e computação competitiva próprias]], com o *Padrão dos verbetes*
  e o escopo do núcleo decididos pelo dono.
- **Sem passo de modelos:** os tipos vêm da T144.
- **UNATTENDED CHOICE:** ids, ordem e arquétipos da tabela do AC-1: KMP e Z
  são `algorithm`; hashing e trie respondem consultas sobre dados guardados e
  são `structure`.
- **UNATTENDED CHOICE:** interfaces de hashing e trie (AC-1). Hashing com um
  só módulo (`2^61 - 1`) e base aleatória, só para `string`; trie com alfabeto
  fixo e contagens, sem busca de XOR (fica para uma ampliação).
- 2026-12-19 — BLOCKED (batch, owner): a guarda contra cópia (T145) reprova
  `z-function`: 134 n-gramas em comum (limite 100), similaridade 40%. O código
  é a cópia de `~/.config/nvim/lib/strings/z-function.cpp` (mais a linha SPDX),
  sem reescrita. Trechos que contam:
  - 91 tokens, o fim de `zFunction`:
    `if (i < r) z[i] = min(r - i, z[i - l]); while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++; if (i + z[i] > r) l = i, r = i + z[i]; } return z; }`
  - 57 tokens, o mesmo laço em `zMatches`:
    `i + z[i] < n && pat[z[i]] == text[i + z[i]]) z[i]++; if (i + z[i] > r) l = i, r = i + z[i];`

  É a forma padrão da função Z. O commit de comportamento traz os 4 verbetes,
  as saídas gravadas pelo oráculo e os stress tests passando; em `src/lib`, 77
  testes passam e 1 falha (a guarda). Faltam os passos de qualidade e docs.
  **Recomendado:** liberar o caso, acrescentando
  `{ id: "z-function", reason: "..." }` em `src/lib/guard/allowed.ts` (fora de
  *Files owned*), como no `lazy-segtree` da T146. Alternativa: escrever o
  verbete no popis com `origin: "popis"`, o que muda o AC-1.
- 2026-12-19 — BLOCKED (batch, owner): sessão nova, sem liberação em
  `src/lib/guard/allowed.ts` nem resposta no plano; o bloqueio acima continua.
  Conferido no commit de comportamento: `tsc --noEmit`, `vite build`, ESLint e
  Prettier dos arquivos da task passam, sem `todo`; no `vitest run` inteiro,
  7222 testes passam, 2 são pulados e só o da guarda falha. Depois da
  liberação restam o `npm run check` final e o passo de docs.
- **2026-12-19.** Decisão do dono (triagem): o trecho em comum é a forma
  ubíqua da função Z, e o código é dele; o `z-function` foi liberado em
  `src/lib/guard/allowed.ts` (`9fb275d`). A guarda passa, e os testes de
  `src/lib` estão verdes. Seguem os passos 6 e 7.
- 2026-12-19 — Os 4 verbetes entraram (KMP e função Z importados da lib do
  dono; hashing de string e trie escritos no popis), com saída e stress
  gravados pelo oráculo. Os testes do grupo ficam em
  `src/lib/entries/strings/strings.test.ts`.
- 2026-12-19 — **Sem passo de qualidade:** depois da liberação,
  `npm run check` ficou verde (425 arquivos, 7225 testes, build ok), não há
  `todo` e o código novo não pede refatoração. Nenhuma tela mudou, então não
  há E2E.
- 2026-12-19 — *Manual checks:* o dono lê os textos em português dos 4
  verbetes.
