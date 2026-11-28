---
id: T64
title: Memória - correção das notas de pesquisa
status: in-progress
depends_on: []
branch: fix/memory-research-claims
adrs: []
tags: [task, bug, research]
---

# T64 Memória - correção das notas de pesquisa

## Goal

As duas notas de pesquisa da [[T55 Memória - pesquisa de técnicas de memorização]]
e da [[T56 Memória - pesquisa de métodos de prática]] passam a afirmar só o
que as fontes sustentam. A T55 e a T56 estão em `review` e não foram
integradas; a branch desta task parte da branch da T56 (que contém a da
T55), e as três são integradas juntas. Por isso `depends_on` está vazio.

## Achados da revisão (2026-11-28)

Conferidos contra os resumos da Europe PMC e da Crossref. Nenhum texto foi
lido na íntegra.

`docs/architecture/Memorização - técnicas.md`:

1. **F22** (Sala e Gobet, 2017): a nota diz "transferência distante
   negativa". Errado: o título fala em *evidência contrária* à
   transferência. O resumo traz efeitos de pequenos a moderados,
   inversamente ligados à qualidade do desenho, e conclui que a
   transferência distante é rara. Os estudos de xadrez e música são com
   crianças.
2. **F6** (Patton e Lantzy, 1987): a nota omite que, no 2º de 3
   experimentos, o grupo do sistema fonético lembrou **significativamente
   mais** que os controles; no 1º não foi melhor, e no 3º lembrou menos. O
   erro vem do *Roteiro* da T55.
3. **F3** (Ondřej, 2025): a nota omite que o resumo classifica a evidência
   como de qualidade **baixa a muito baixa**, principalmente por risco de
   viés.
4. **Log da T55:** diz que alguns dados não batiam com o resumo ou não
   puderam ser confirmados, mas eles estão nele: o GRADE de F3, o d = 0,40
   de F16, as comparações de F17 (codificação semântica e referência a outra
   pessoa) e o estudo com crianças de F22.
5. A nota inventa prazos ("leva semanas") no Sistema major e no PAO,
   contra o *Roteiro* ("não invente prazos") e contra a própria seção
   *Comparação* ("sem prazos").
6. *Procedimentos e código* recomenda teste, espaçamento e geração citando
   só F16, que é sobre geração.

`docs/architecture/Memorização - prática.md`:

7. **F27** (Gonthier, 2022): pelo número do link (35882750), a Europe PMC
   devolve outro artigo, "Correction to: Performance on the processing
   portion of complex working memory span tasks…". Achar o DOI ou o link
   certo e conferir o que ele sustenta, porque a pontuação por distância de
   edição se apoia nele.
8. **F9** (Brunmair e Richter, 2019): a nota só pede "cautela" com
   palavras. O resumo diz que, em estudos com palavras, o **bloco foi
   melhor** que a intercalação (g = −0,39).
9. **F25** (Soveri et al., 2017): a transferência para outras tarefas de
   memória de trabalho, inteligência fluida e controle cognitivo é **muito
   pequena**, não "pequena". Rever também o que *Limites honestos* diz com
   base nela.
10. **F10** (Pashler et al., 2005): o resumo não mostra a comparação entre
    certo/errado e nenhum feedback. Ele diz que dar a resposta correta após
    um erro melhorou a retenção, e que feedback após acerto fez pouca
    diferença.
11. **F19** (Norris, Hall e Gathercole, 2019): o resumo não fala de S.F.;
    fala de 20 sessões em que o ganho em dígitos visuais não passou para
    dígitos falados nem letras. Confirmar a frase sobre S.F. ou trocá-la.
12. A pergunta 5 da T56 inclui **interferência proposital**, e a nota não
    trata disso.
13. A nota da T56 deixa o subtask `docs` desmarcado e marca o de
    qualidade com um commit que não existe.

Sem resumo disponível nas consultas: F7, F9, F11, F14 e F15 da nota de
técnicas. Não conferidas: a F8 das duas notas e as fontes da nota de
prática que não aparecem acima nem foram consultadas (F2, F3, F6, F13–F16,
F18, F20, F23, F24, F26 e F29). F1, F4, F5, F7, F11, F12, F17, F21 e F22
da nota de prática foram consultadas e não geraram achado, mas a revisão
não foi afirmação por afirmação.

## Spec

O passo de spec nomeia os testes. Os achados 1–3 e 7–9 são bugs e ganham
casos em `tests/regressions/T64-memory-research-claims.test.ts`, commitados
vermelhos antes da correção. Os demais critérios ganham casos no mesmo
arquivo, no mesmo `describe("regression T64 memory-research-claims")`.

Convenções usadas pelos testes:

- Uma afirmação vista só em resultado de busca (sem resumo impresso nesta
  conferência) leva a marca `(só busca)` logo depois da chave `[Fn]` ou no
  item da fonte. As duas notas explicam a marca acima da lista de fontes.
- O aviso da AC-7 é uma frase com "valem só dentro desta nota", na
  introdução de `## Fontes`.
- A tabela da AC-4 fica no *Log* desta nota, com as colunas
  `Nota | Fonte | Afirmação | Conferida por | Trecho | Resultado`. *Nota* é
  `técnicas` ou `prática`; *Conferida por* é `resumo`, `busca` ou
  `não conferida`; *Resultado* é `mantida`, `corrigida` ou `retirada`. Pode
  haver mais de uma linha por fonte (uma por afirmação).

Critérios:

- **AC-1**: os achados 1, 2 e 3 estão corrigidos na nota de técnicas. Se o
  nível de evidência de uma técnica mudar, o texto e a tabela mudam juntos
  e o *Log* diz por quê.
  - `techniques note F22 says far transfer is rare, not negative, and names
    the children studies`
  - `techniques note F6 reports all three phonetic system experiments`
  - `techniques note F3 reports the low to very low evidence quality`
- **AC-2**: os achados 5 e 6 estão corrigidos.
  - `techniques note gives no invented learning times`
  - `techniques note cites testing and spacing sources for procedures and
    code`
- **AC-3**: os achados 7 a 11 estão corrigidos. Uma afirmação que nenhuma
  fonte acessível sustenta é retirada ou marcada como não conferida.
  - `practice note F27 links the edit distance paper, not the correction
    notice`
  - `practice note F9 says blocking beat interleaving for words`
  - `practice note F25 calls transfer beyond untrained n-back very small`
  - `practice note F10 reports feedback after errors, not right or wrong
    against none`
  - `practice note F19 reports the 20 sessions and marks the S.F. claim as
    search only`
- **AC-4**: **toda** fonte das duas notas é conferida, afirmação por
  afirmação. O *Log* ganha uma tabela com uma linha por nota e fonte:
  afirmação, como foi conferida (resumo, busca ou não conferida), trecho em
  inglês que a sustenta e resultado (mantida, corrigida, retirada). Fonte
  sem resumo não é dada como conferida.
  - `correction log has a checked row for every source of both notes`
- **AC-5**: a nota de prática trata da interferência proposital, com fonte
  conferida ou dizendo que não achou evidência (achado 12).
  - `practice note covers deliberate interference with a listed source`
- **AC-6**: os registros são corrigidos (achados 4 e 13). Linhas antigas do
  *Log* da T55 não são reescritas: acrescenta-se uma linha de correção.
  - `T55 log gains a T64 correction line and T56 subtasks match its
    commits`
- **AC-7**: as duas notas avisam que as chaves `[Fn]` valem só dentro da
  própria nota.
  - `both research notes say their source keys are local to the note`
- Os 16 testes de `tests/research-notes.test.ts` continuam passando, sem
  nenhuma alteração.

## Out of scope

- Reescrever as notas ou mudar o formato e as chaves das fontes.
- Escolher treinos ([[T57 Memória - proposta de treinos]]).
- Código em `src/`.

## Files owned

- `docs/architecture/Memorização - técnicas.md`
- `docs/architecture/Memorização - prática.md`
- `tests/regressions/T64-memory-research-claims.test.ts`
- as notas da T55 e da T56 (só *Log* e subtasks)
- esta nota (a tabela da AC-4 fica no *Log*)

## Subtasks (one commit each)

- [ ] spec — `docs(T64): specify research note corrections`
- [ ] tests — `test(T64): add regression test for research note claims`
- [ ] models — pulado: não há tipos
- [ ] behaviour — `fix(T64): align research notes with their sources`
- [ ] quality — `chore(T64): pass check`
- [ ] docs — `docs(T64): record research correction log`

## Log

- 2026-11-28: criada a partir da revisão da T55 e da T56, que o Haiku
  escreveu no lote desta data. Os testes delas conferem só a estrutura.
- 2026-11-28 (batch): spec fechado na branch `fix/memory-research-claims`,
  criada a partir de `task/T56-memory-practice-research`. Nenhum ADR: não há
  decisão de arquitetura.
- 2026-11-28: UNATTENDED CHOICE: conferência só pelo script
  `.batch/fetch-abstract.py` (Europe PMC e Crossref) e por `WebSearch`. Não
  há `WebFetch` direto nesta sessão, e o lote não permite subagentes; o que
  só a busca mostrou leva a marca `(só busca)`.
- 2026-11-28: UNATTENDED CHOICE: para a AC-5, entra uma fonte nova na nota
  de prática, com a chave seguinte à última (F30): Redick, Wiemers e Engle
  (2020), conferida pelo resumo.
