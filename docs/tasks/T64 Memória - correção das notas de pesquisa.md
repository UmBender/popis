---
id: T64
title: Memória - correção das notas de pesquisa
status: review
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

- [x] spec — `docs(T64): specify research note corrections`
- [x] tests — `test(T64): add regression test for research note claims`
- [ ] models — pulado: não há tipos
- [x] behaviour — `fix(T64): align research notes with their sources`
- [ ] quality — pulado: sem commit, nada a corrigir (ver *Log*)
- [x] docs — `docs(T64): record research correction log`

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
- 2026-11-28: conferência das fontes (AC-4). *Resumo* é o texto impresso
  pelo script nesta sessão; *busca* é o que o resultado de `WebSearch`
  mostrou (os trechos de busca podem ser o resumo do buscador, não o texto
  da fonte). Uma linha retirada por ausência no resumo diz isso no trecho.

| Nota | Fonte | Afirmação | Conferida por | Trecho | Resultado |
|---|---|---|---|---|---|
| técnicas | F1 | utilidade alta para teste e prática distribuída; moderada para interrogação elaborativa; baixa para palavra-chave, imagens para texto, reler e grifar | resumo | "Practice testing and distributed practice received high utility assessments"; "Elaborative interrogation, self-explanation, and interleaved practice received moderate utility assessments"; "Five techniques received a low utility assessment: summarization, highlighting, the keyword mnemonic, imagery use for text learning, and rereading" | mantida |
| técnicas | F1 | palavra-chave difícil de aplicar, poucos materiais, retenção curta | resumo | "The keyword mnemonic is difficult to implement in some contexts, and it appears to benefit students for a limited number of materials and for short retention intervals" | corrigida |
| técnicas | F2 | 13 ensaios, a maioria em universidades, g = 0,65 (0,45–0,85), risco de viés alto | resumo | "13 randomised controlled trials (RCTs) mostly based in university settings"; "g = 0.65, 95% confidence interval [CI] = [0.45, 0.85]"; "High risk of experimental bias was indicated" | mantida |
| técnicas | F3 | d = 0,88 (0,47–1,25) para recall serial imediato contra repetição | resumo | "strong evidence for a large effect on immediate serial recall compared with rehearsal (d = 0.88, 95% CI [0.47, 1.25]" | mantida |
| técnicas | F3 | qualidade da evidência baixa a muito baixa (achado 3) | resumo | "the evidence is rated as low to very low quality, mainly due to the high risk of bias and other limitations" | corrigida |
| técnicas | F4 | seis semanas de treino mudaram as redes; semelhança previu melhora até 4 meses | resumo | "functional connectivity changes induced by 6 weeks of mnemonic training"; "Similarity with memory athlete connectivity patterns predicted memory improvements up to 4 months after training" | mantida |
| técnicas | F4 | o treino era o método dos lugares, 40 sessões de 30 min | busca | "six weeks (40 x 30 minutes) of mnemonic training in the method of loci" | corrigida |
| técnicas | F5 | memorizadores excepcionais usavam estratégia espacial | resumo | "superior memorizers used a spatial learning strategy" | mantida |
| técnicas | F6 | três experimentos: igual, significativamente mais, significativamente menos (achado 2) | resumo | "failed to learn lists of two-, four-, and six-digit numbers better than control subjects"; "recalled the two-, four-, and six-digit numbers significantly better than the control groups"; "recalled significantly fewer numbers than control subjects" | corrigida |
| técnicas | F7 | pinos rimados deram recall melhor que conhecer a rima sem usá-la | busca | "Those instructed to use the numerical rhyme as a mnemonic device performed significantly better than those taught the rhyme but not its mnemonic function" | mantida |
| técnicas | F8 | relato da prática de campeonato pelo coautor atleta | busca | "based on the subjective report of World Memory Championship Grandmaster and co-author Nelson Dellis" | corrigida |
| técnicas | F8 | o preprint trata do PAO | não conferida | — | retirada |
| técnicas | F9 | 120 palavras russas; palavra-chave melhor que o controle | busca | "subjects learned a vocabulary of 120 Russian words"; "on all measures the keyword method proved to be highly effective" | corrigida |
| técnicas | F10 | 65 participantes (33 e 32), oito passos, o acrônimo ajudou a aprender; interrupções só em alguns passos | resumo | "65 participants were required to learn a sequential task, including eight different steps"; "the mnemonic acronym enhanced learning of the task sequence"; "at least at certain task steps" | mantida |
| técnicas | F11 | histórias melhoraram o recall final de listas de dez substantivos | busca | "12 lists each comprised of 10 unrelated nouns"; "Immediate recall was near ceiling, but the final test showed a clear difference between conditions" | corrigida |
| técnicas | F12 | limite central de cerca de quatro agrupamentos | resumo | "A single, central capacity limit averaging about four chunks is implicated" | mantida |
| técnicas | F13 | duas formas de agrupamento | resumo | "We distinguish two forms of chunking: the first deliberate, under strategic control, and goal-oriented; the second automatic, continuous, and linked to perceptual processes" | mantida |
| técnicas | F14 | profundidade semântica dá memória melhor | busca | "durability depends on depth, meaning the degree of semantic involvement"; "Subjects were induced to process words to different depths by answering various questions about the words" | corrigida |
| técnicas | F14 | a noção de profundidade é criticada | não conferida | — | mantida |
| técnicas | F15 | codificação dupla como quadro para a educação | busca | "DCT also has important implications for the science and practice of educational psychology" | mantida |
| técnicas | F16 | 445 efeitos, 86 estudos, efeito de 0,40 (achados 4 e 6) | resumo | "445 effect sizes over 86 studies"; "The size of the generation effect across the 86 studies was .40" | corrigida |
| técnicas | F17 | autorreferência melhor que codificação semântica e que outra pessoa (achado 4) | resumo | "self-referent encoding strategies yielding superior memory relative to both semantic and other-referent encoding strategies"; "the SRE was smaller (a) when SR is compared with other-reference (OR) rather than semantic encoding" | corrigida |
| técnicas | F18 | testar retém mais que reestudar; recordar dá efeito maior que reconhecer | resumo | "initial recall tests yielding larger testing benefits than recognition tests" | mantida |
| técnicas | F19 | 317 experimentos em 184 artigos de recall verbal | resumo | "839 assessments of distributed practice in 317 experiments located in 184 articles" | mantida |
| técnicas | F20 | quase não há evidência para estilos; nem toda versão foi testada | resumo | "we found virtually no evidence for the interaction pattern"; "it would be an error to conclude that all possible versions of learning styles have been tested and found wanting" | mantida |
| técnicas | F21 | ganho em transferência intermediária; sem transferência distante contra controles tratados | resumo | "reliable improvements on measures of intermediate transfer (verbal and visuospatial working memory)"; "no convincing evidence of any reliable improvements when working memory training was compared with a treated control condition" | corrigida |
| técnicas | F22 | crianças; efeitos pequenos a moderados, inversos à qualidade do desenho; transferência distante rara (achado 1) | resumo | "the effect of chess and music instruction on children's cognitive and academic skills"; "The results show small to moderate effects. However, the effect sizes are inversely related to the quality of the experimental design"; "far transfer of learning rarely occurs" | corrigida |
| prática | F1 | prosa, 1 ou 3 testes, 5 min a favor do reestudo, 2 dias e 1 semana a favor do teste | resumo | "took one or three immediate free-recall tests, without feedback"; "When the final test was given after 5 min, repeated studying improved recall relative to repeated testing. However, on the delayed tests, prior testing produced substantially greater retention than studying" | mantida |
| prática | F2 | testar retém mais; recordar dá efeito maior que reconhecer | resumo | "initial recall tests yielding larger testing benefits than recognition tests" | mantida |
| prática | F3 | teste e prática distribuída com utilidade alta; reler baixa | resumo | "Practice testing and distributed practice received high utility assessments"; "Five techniques received a low utility assessment: ... and rereading" | mantida |
| prática | F4 | 839 medidas, 317 experimentos, 184 artigos; melhor intervalo cresce com o atraso | resumo | "the ISI producing maximal retention increased as retention interval increased" | mantida |
| prática | F5 | mais de 1.350 pessoas; 20–40% de 1 semana a 5–10% de 1 ano | resumo | "more than 1,350 individuals were taught a set of facts"; "the optimal gap declined from about 20 to 40% of a 1-week test delay to about 5 to 10% of a 1-year test delay" | mantida |
| prática | F6 | um sujeito, 20 min a 31 dias, salto em 24 h | resumo | "One subject spent 70 hours learning lists and relearning them after 20 min, 1 hour, 9 hours, 1 day, 2 days, or 31 days"; "most probably shows a jump upwards starting at the 24 hour data point" | mantida |
| prática | F7 | expandido melhor aos 10 min, uniforme melhor 2 dias depois; atraso da 1ª recuperação | resumo | "produced short-term benefits 10 min after learning"; "equally spaced retrieval produced superior retention 2 days later"; "The important factor for promoting long-term retention is delaying initial retrieval" | corrigida |
| prática | F8 | 29 estudos; espaçado contra massado g = 0,74; expandido contra uniforme g = 0,034 | busca | "29 studies"; "pooled effect of g = 0.74"; "Expanding schedules did not significantly outperform uniform ones (g = 0.034)" | mantida |
| prática | F8 | o número de exposições explica as diferenças | não conferida | — | retirada |
| prática | F9 | 59 estudos, g = 0,42; pinturas; com palavras o bloco foi melhor (achado 8) | resumo | "moderate overall interleaving effect (Hedges' g = 0.42)"; "best for studies using paintings (g = 0.67)"; "An advantage of blocking compared with interleaving was found for studies based on words (g = -0.39)" | corrigida |
| prática | F10 | resposta correta após erro ajudou; feedback após acerto pouca diferença (achado 10) | resumo | "Supplying the correct answer after an incorrect response not only improved performance during the initial learning session--it also increased final retention by 494%"; "feedback after correct responses made little difference" | corrigida |
| prática | F10 | certo/errado não foi melhor que nenhum feedback | resumo | not in the abstract, which does not compare those conditions | retirada |
| prática | F11 | feedback imediato e atrasado aumentaram acertos e reduziram intrusões | resumo | "both immediate and delayed feedback increased the proportion of correct responses and reduced the proportion of intrusions" | corrigida |
| prática | F12 | feedback atrasado superou o imediato; até acertar equivalente | resumo | "delayed feedback led to superior final test performance relative to immediate feedback"; "answer-until-correct feedback produced equivalent performance relative to standard feedback" | mantida |
| prática | F12 | atraso de 10 min | busca | "delayed feedback (10 min later or the next day)" | mantida |
| prática | F13 | Memory League com seis disciplinas; clássicas de 5 a 60 min com recall 2–3 vezes mais longo; disciplinas de 1 e 4 s | busca | "Memory League condensed the classical ten-discipline decathlon into six"; "a memorization period lasting from 5 to 60 minutes, followed by a recall phase two or three times as long"; "the shortest disciplines of one and four seconds" | corrigida |
| prática | F13 | lista das dez disciplinas, 1991, 1 min e 4 min do Memory League | não conferida | — | retirada |
| prática | F14 | velocidade depende do tempo de memorização como lei de potência; título corrigido | resumo | "the processing speed depends on memorization time as a power law" | corrigida |
| prática | F14 | memorização de 5 a 60 min, recall 2–3 vezes | resumo | not in the abstract; seen for F13 | retirada |
| prática | F15 | 40 dígitos por linha, 25 linhas; binários 30 por linha; palavras de cima para baixo | busca | "40 digits per row, 25 rows per page"; "30 digits per row and 30 rows per page"; "direction (top to bottom)" | corrigida |
| prática | F15 | binários e nomes com versões de 5 e 15 min | busca | "shows 5/15 and 30/60 minute pairings but is garbled" | retirada |
| prática | F17 | mais de 230 h, 7 para 79 dígitos | resumo | "After more than 230 hours of practice in the laboratory, a subject was able to increase his memory span from 7 to 79 digits" | mantida |
| prática | F18 | memória de longo prazo como parte da memória de trabalho em especialistas | resumo | "traditional models of working memory involving temporary storage must be extended to include working memory based on storage in long-term memory" | mantida |
| prática | F18 | crítica de Gobet (2000) | não conferida | — | mantida |
| prática | F19 | 20 sessões; dígitos vistos sem passar para falados nem letras (achado 11) | resumo | "Serial recall of visually presented digits was found to improve over the course of 20 training sessions, but this improvement did not extend to recall of either spoken digits or visually presented letters" | corrigida |
| prática | F19 | S.F. com span de letras em sete | busca | "With letter sequences, his span stayed at seven" | mantida |
| prática | F20 | não era inteligência nem estrutura do cérebro; estratégia espacial | resumo | "superior memory was not driven by exceptional intellectual ability or structural brain differences. Rather, we found that superior memorizers used a spatial learning strategy" | mantida |
| prática | F21 | seis semanas em controles sem treino; semelhança previu melhora até 4 meses | resumo | "in a group of naive controls, functional connectivity changes induced by 6 weeks of mnemonic training"; "predicted memory improvements up to 4 months after training" | corrigida |
| prática | F21 | 51 adultos em três grupos, 40 × 30 min, ganho só no método dos lugares | busca | "51 participants split across a control group, a method of loci group, and an N-back group"; "six weeks (40 x 30 minutes) of mnemonic training in the method of loci" | mantida |
| prática | F21 | sessões diárias online | não conferida | — | retirada |
| prática | F22 | 23 estudos; ganho de curto prazo; sem generalização | resumo | "Twenty-three studies with 30 group comparisons met the criteria for inclusion"; "the programs produced reliable short-term improvements in working memory skills"; "there was no convincing evidence of the generalization of working memory training to other skills" | mantida |
| prática | F22 | vários estudos com desenho fraco | resumo | not in the abstract | retirada |
| prática | F23 | transferência intermediária; sem transferência distante contra controles tratados | resumo | "87 publications with 145 experimental comparisons"; "reliable improvements on measures of intermediate transfer"; "no convincing evidence of any reliable improvements when working memory training was compared with a treated control condition" | corrigida |
| prática | F24 | crianças; pequeno a moderado; menor com desenho melhor; rara | resumo | "children's cognitive and academic skills"; "small to moderate effects"; "inversely related to the quality of the experimental design"; "far transfer of learning rarely occurs" | corrigida |
| prática | F25 | n-back não treinado médio; o resto muito pequeno (achado 9) | resumo | "A medium-sized transfer effect was observed to untrained n-back tasks. For other WM tasks, Gf, and cognitive control, the effect sizes were of similar size and very small" | corrigida |
| prática | F26 | revisão de três tarefas de span complexo, com administração e pontuação | resumo | "counting span, operation span, and reading span tasks"; "optimal administration and scoring procedures" | mantida |
| prática | F27 | o link 35882750 leva a outro artigo (achado 7) | resumo | pmid 35882750: "Correction to: Performance on the processing portion of complex working memory span tasks is related to working memory capacity estimates" | corrigida |
| prática | F27 | crédito parcial é o padrão; ABCDE; edição sem vulnerabilidade a deslocamentos; N = 1093 e 758 | resumo | "the current standard for scoring memory span tasks is the partial-credit method"; "when recalling the sequence ABCDE, "ABCD" is worth 4 points but "BCDE" is worth 0 points"; "without the corresponding vulnerability to positional shifts"; "(N = 1093 and N = 758)" | mantida |
| prática | F29 | limite central de uns quatro agrupamentos | resumo | "A single, central capacity limit averaging about four chunks is implicated" | mantida |
| prática | F30 | interferência proativa sem papel causal na transferência (achado 12, fonte nova) | resumo | "proactive interference does not appear to play a causal role in determining transfer from working memory training, and instead a strategy account based on stimulus content provides a more parsimonious explanation" | mantida |

- 2026-11-28: níveis de evidência. Nenhum mudou, e a tabela *Comparação*
  não foi tocada. O método dos lugares fica `moderada`: as duas
  meta-análises (F2, F3) acham efeito médio a grande no mesmo sentido, e o
  GRADE baixo a muito baixo de F3, agora dito no texto, impede que suba. O
  sistema major fica `fraca`: os três experimentos de F6 dão resultados
  opostos. A palavra-chave fica `fraca` por F1, e o resumo de F9 só foi
  visto em busca.
- 2026-11-28: outras correções que a revisão não listava, todas na tabela
  acima: F4 e F21 (o resumo diz "treino mnemônico"; método dos lugares,
  51 pessoas e 40 × 30 min só em busca; "sessões diárias online" retirado);
  F8 da nota de técnicas (o PAO não aparece no resumo); F13, F14 e F15 da
  nota de prática (o "5 a 60 min" é de F13, não de F14; o título de F14
  mudou na Europe PMC; os 5 e 15 min do IAM e o 1 min e 4 min do Memory
  League saíram); F22 e F24 da nota de prática ("desenho fraco" e "jovens
  adolescentes" retirados); F8 da nota de prática ("número de exposições"
  retirado). Na tabela *Parâmetros de sessão*, o tempo de estudo de 60 s
  virou estimativa, porque o 1 min do Memory League não foi confirmado.
- 2026-11-28: UNATTENDED CHOICE: F27 mantém o ano 2022 (publicação online,
  como a busca mostra); a Europe PMC registra 2023, o ano do volume
  impresso. Só o link mudou, para o DOI.
- 2026-11-28: passo 4 (modelos) pulado: não há tipos. Passo 6
  (qualidade) sem commit: nada a corrigir. `tests/research-notes.test.ts`
  não foi alterado, e os 16 testes passam junto com os 14 novos. `npm run
  check` verde (prettier, tsc e eslint sem saída, 235 arquivos de teste,
  4787 testes, build). `npm run coverage` verde, sem `ERROR:`, limiares
  intactos (nada em `src/` mudou). `npm run test:fuzz` e `npm run test:e2e`
  não rodaram: não há gerador nem arquivo de `src/ui/` na task.
- Para o dono revisar no `review`: a tabela da AC-4; as afirmações com
  `(só busca)` (F7, F8, F9, F11, F14 e F15 da nota de técnicas e parte de
  F4; F8, F12, F13, F15, F19 e F21 da nota de prática); nenhum nível de
  evidência mudou; o parágrafo novo sobre interferência proposital (F30).

