---
id: T169
title: Biblioteca - DP divisão e conquista
status: review
branch: task/T169-library-dnc-dp
depends_on: [T163]
adrs: [ADR-T163-1]
tags: [task]
---

# T169 Biblioteca - DP divisão e conquista

## Goal

A biblioteca ganha a otimização de DP por divisão e conquista.

Origem: *Ampliação de 2026-12-23* em
[[Biblioteca e computação competitiva próprias]].

## Spec

- **AC-1** — **Verbetes**, depois de `mo`, nesta ordem, todos com `origin: "popis"`:

  | `id` | Arquétipo | Contrato do template |
  |------|-----------|----------------------|
  | `dnc-dp` | `algorithm` | `dncDp(n, k, cost)`: menor custo, em `long long`, de cortar `[0, n)` em exatamente `k` trechos não vazios, com `cost(l, r)` do trecho `[l, r)` e `1 ≤ k ≤ n` |

  Intervalos são semiabertos e índices começam em 0, como no resto da
  biblioteca.
  *Teste:* `src/lib/entries/techniques/techniques.test.ts` — a lista do grupo, renomeada e com 1 linha a
  mais, e `T169 AC-1 entry %s defines its template`.
- **AC-2** — **Padrão:** cada verbete segue o *Padrão dos verbetes* de
  [[Biblioteca e computação competitiva próprias]] e passa na rubrica (T144).
  Os diagramas cabem em 390 px. O texto cobre pelo menos:

  - `dnc-dp`: a condição do ótimo monótono e como conferir a desigualdade quadrangular; O(k · n log n); sem a condição, a resposta sai errada em silêncio; soma ao quadrado como exemplo.

  *Teste:* `src/lib/entries.test.ts` — `every library entry passes the rubric`,
  `every library .cpp starts with the MIT SPDX line`; `src/lib/entries/techniques/techniques.test.ts` —
  `T169 AC-2 entry %s has a visual that fits 390 px` (só para diagramas).
- **AC-3** — **Estresse e saída:** cada verbete tem
  `src/lib/stress/techniques/<id>.cpp`, escrito no popis com o `test.h`, contra uma
  solução ingênua independente e com seed fixa:

  - `dnc-dp`: contra a DP O(k · n²), com custos que cumprem a condição (quadrado da soma de não negativos e soma das distâncias à mediana, em vetor ordenado).

  `npm run lib:oracle -- techniques` roda verde e grava as saídas e os digests.
  *Teste:* `src/lib/outputs.test.ts` — `every library entry has a stress test
  recorded as passed`, `every recorded check matches the current sources`.
- **AC-4** — **Similaridade na integração:** os ids `dnc-dp` entram em
  `src/lib/guard/pending/T169.ts` (ADR-T163-1), no commit de comportamento.
  *Teste:* `src/lib/guard/guard.test.ts` — `guard finds no library entry copied
  from the sources`.

### Escrito do zero

O código sai do algoritmo, no estilo dos verbetes que já existem no popis. A
sessão não abre o KACTL, o notebook do time, o `~/.config/nvim/lib` nem código
da web, e não mede a similaridade nem muda o código por causa dela: isso é do
dono, na integração.

## Out of scope

- Alterar os verbetes que já existem no grupo.
- Exceções em `src/lib/guard/allowed.ts`.

## Files owned

- `src/lib/entries/techniques/*`: os arquivos dos verbetes novos, `index.ts`,
  `outputs.ts` e `techniques.test.ts`
- `src/lib/stress/techniques/*`: os estresses novos
- `src/lib/guard/pending/T169.ts`

## Subtasks (one commit each)

- [x] spec — `docs(T169): specify library divide and conquer DP`
- [x] tests — `test(T169): add failing tests for library divide and conquer DP`
- [x] behaviour — `feat(T169): implement library divide and conquer DP`
- [ ] quality — `chore(T169): polish library divide and conquer DP`
- [x] docs — `docs(T169): record library divide and conquer DP log`

Sem passo de modelos: os tipos vêm da T144.

## Log

- **2026-12-23.** Nota criada a pedido do dono: código do zero, com a similaridade
  conferida só na integração.
- **2026-12-24.** Spec conferido: os testes de cada `AC-n` já estavam
  nomeados. Base: `task/T163-similarity-at-integration`.
  `UNATTENDED CHOICE:` a assinatura é `long long dncDp(int n, int k, F cost)`,
  com `F` de template, e o visual é um `steps` (o teste de 390 px vale para
  qualquer diagrama que o verbete venha a ter).
- **2026-12-24.** Verbete `dnc-dp`, exemplo, estresse (contra a DP O(k · n²) e,
  para `n ≤ 10`, todos os conjuntos de cortes) e `guard/pending/T169.ts`.
  `npm run lib:oracle -- techniques` e `npm run check` verdes (7085 testes, 2
  pulados). Sem commit de qualidade: não houve o que refatorar nem `todo` a
  remover, e `entries/techniques` está com 100% de cobertura.
- **Para o dono:** conferir a similaridade na integração
  (`npm run lib:similarity`) e olhar a página do verbete no app. `verify` ficou
  de fora, por não haver URL de juiz conferida.
