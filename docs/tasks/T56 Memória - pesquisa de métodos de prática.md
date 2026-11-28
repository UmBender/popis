---
id: T56
title: Memória - pesquisa de métodos de prática
status: ready
depends_on: []
branch: task/T56-memory-practice-research
adrs: []
tags: [task, research]
---

# T56 Memória - pesquisa de métodos de prática

## Goal

A [[T55 Memória - pesquisa de técnicas de memorização]] responde *como
se codifica* uma informação. Esta task responde **como se treina** a
memória: como montar a sessão, como agendar as revisões, como medir a
evolução e como subir a dificuldade, com evidência. O resultado é a nota
`docs/architecture/Memorização - prática.md`, no formato de
[[Métricas e evolução]], que já cobre FSRS, Elo e a regra dos 85%; esta
nota cita aquela em vez de repetir.

## Perguntas que a pesquisa responde

1. Como os atletas de memória treinam? Disciplinas, protocolos de
   treino, tempos de memorização e de recuperação, e como medem
   (pontuação dos campeonatos, Memory League).
2. Quais parâmetros de sessão importam: duração, intervalo entre
   memorizar e recordar, número de itens, feedback imediato ou atrasado?
3. Como agendar a revisão: o que a literatura diz sobre espaçamento
   expandido contra uniforme, e o que muda quando o app já usa FSRS?
4. Como medir a memória sem ruído: *span*, acerto por posição, recall
   livre contra serial, tempo de codificação, curva de esquecimento.
5. Como progredir a dificuldade sem frustrar: tamanho do bloco, tempo de
   estudo, interferência proposital, regra dos 85%.
6. O que transfere e o que não transfere: o treino de dígitos melhora
   só dígitos? O que se sabe sobre transferência próxima e distante?

## Métodos a cobrir (mínimo)

- **Prática de recuperação** (efeito de teste): recall livre, recall com
  pista, reconhecimento; por que recordar vence reler.
- **Espaçamento e curva de esquecimento**: Ebbinghaus, Cepeda et al.
  (2006, 2008), espaçamento expandido contra uniforme; ligação com o
  FSRS da T24.
- **Intercalação** contra treino em bloco para memória (já citado em
  [[Métricas e evolução]] para habilidades).
- **Feedback**: imediato, atrasado, com a resposta correta.
- **Protocolos de campeonato**: números rápidos, cartas, palavras,
  nomes e rostos, números binários; tempos de 5 min, 15 min, 1 h;
  o que é gerável por código.
- **Prática deliberada aplicada à memória**: Ericsson e Chase (1980,
  caso S.F. e o *span* de dígitos), Ericsson e Kintsch (1995, memória de
  trabalho de longo prazo), estudos com memoristas (Maguire et al., 2003;
  Dresler et al., 2017).
- **Treino de memória de trabalho e transferência**: n-back, *span*
  adaptativo; meta-análises (Melby-Lervåg e Hulme, 2013; Sala e Gobet,
  2017) e o limite honesto que isso impõe às recomendações do app.
- **Medida**: como pontuar recall serial (posição exata, maior prefixo
  correto, distância de edição) e quando cada um serve.

## Spec

- **AC-1**: **A nota existe e segue o formato.**
  `docs/architecture/Memorização - prática.md` tem frontmatter com
  `tags: [architecture, research]`, `status: proposed` e `tasks` listando
  T55, T56 e T57, e as seções `## O que o app tem hoje`, `## Métodos`,
  `## Parâmetros de sessão`, `## Medida`, `## Limites honestos` e
  `## Fontes`. *Teste:* `tests/research-notes.test.ts` ("memory practice
  note has the required frontmatter and sections").
- **AC-2**: **Cada método tem quatro campos.** Toda subseção `###` de
  `## Métodos` tem os parágrafos **Evidência:**, **Limite:**,
  **Parâmetros:** (números concretos: duração, intervalos, tamanho) e
  **No app:**. *Teste:* `tests/research-notes.test.ts` ("every memory
  practice method has evidence, limit, parameters and app fields").
- **AC-3**: **Fontes rastreáveis**, com as mesmas regras da T55 AC-3.
  *Teste:* `tests/research-notes.test.ts` ("every memory practice method
  cites a listed source", "every listed source has an author, a year and
  a DOI or URL", este último já existente, agora cobrindo as duas notas).
- **AC-4**: **Parâmetros de sessão.** `## Parâmetros de sessão` tem uma
  tabela com valores recomendados e a fonte de cada um: duração da rodada,
  tempo de estudo, atraso até o recall, número inicial de itens, passo de
  aumento, critério de subir ou descer. *Teste:*
  `tests/research-notes.test.ts` ("memory practice session table gives a
  source for every parameter").
- **AC-5**: **Medida.** `## Medida` define, para recall serial e para
  pares associados, uma pontuação pura e determinística (entrada:
  sequência mostrada e sequência digitada; saída: número), com exemplos
  resolvidos que a T57 e as tasks de implementação possam virar tabela
  de casos. *Verificação:* revisão do dono na etapa `review`.
- **AC-6**: **Limites honestos.** A seção diz o que o app **não** pode
  prometer (ex.: melhora da inteligência ou da memória em geral) e como
  as recomendações devem falar disso, no espírito do método 10 de
  [[Métricas e evolução]]. *Verificação:* revisão do dono.

## Out of scope

- Catálogo das técnicas de codificação (T55).
- Escolher quais treinos construir (T57).
- Código, geradores e telas.

## Files owned

- `docs/architecture/Memorização - prática.md`
- casos novos em `tests/research-notes.test.ts`

## Subtasks (one commit each)

- [ ] spec — `docs(T56): specify memory practice research`
- [ ] tests — `test(T56): check structure of memory practice note`
- [ ] models — pulado: a task não tem tipos nem código de produção.
- [ ] behaviour — `docs(T56): write memory practice research note`
- [ ] quality — `chore(T56): pass check`
- [ ] docs — `docs(T56): record memory practice research log`

## Log

- 2026-11-27: task criada. Pode rodar em paralelo com a T55; se as duas
  criarem `tests/research-notes.test.ts`, quem integrar por último junta
  os casos no mesmo arquivo.
