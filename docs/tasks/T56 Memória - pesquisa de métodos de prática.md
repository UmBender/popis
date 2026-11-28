---
id: T56
title: Memória - pesquisa de métodos de prática
status: review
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
  **Parâmetros:** (números concretos: duração, intervalos, tamanho; ao
  menos um algarismo) e **No app:**, nenhum vazio. Há uma subseção para
  cada um dos 7 títulos do *Roteiro da pesquisa* (outras são
  permitidas). *Testes:* `tests/research-notes.test.ts` ("every memory
  practice method has evidence, limit, parameters and app fields",
  "memory practice note covers every required method").
- **AC-3**: **Fontes rastreáveis**, com as mesmas regras da T55 AC-3.
  *Teste:* `tests/research-notes.test.ts` ("every memory practice method
  cites a listed source", "every listed source has an author, a year and
  a DOI or URL", este último já existente, agora cobrindo as duas notas).
- **AC-4**: **Parâmetros de sessão.** `## Parâmetros de sessão` tem uma
  tabela com valores recomendados e a fonte de cada um: duração da rodada,
  tempo de estudo, atraso até o recall, número inicial de itens, passo de
  aumento, critério de subir ou descer. A fonte é uma chave `[Fn]`
  listada ou o link [[Métricas e evolução]]. *Teste:*
  `tests/research-notes.test.ts` ("memory practice session table gives a
  source for every parameter").
- **AC-5**: **Medida.** `## Medida` define, para recall serial e para
  pares associados, uma pontuação pura e determinística (entrada:
  sequência mostrada e sequência digitada; saída: número), com exemplos
  resolvidos que a T57 e as tasks de implementação possam virar tabela
  de casos. As definições e as tabelas são as do *Roteiro da pesquisa*.
  *Teste:* `tests/research-notes.test.ts` ("memory practice serial recall
  examples match the scoring definitions", "memory practice paired
  associate examples match the scoring definition"), que confere as
  tabelas de exemplos. *Verificação* das definições: revisão do dono na
  etapa `review`.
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

### Formato que os testes leem

O mesmo da T55 (*Formato que os testes leem*), mais:

- campos de método: `**Evidência:**`, `**Limite:**`, `**Parâmetros:**` e
  `**No app:**`, cada um começando uma linha;
- `## Parâmetros de sessão`: só a tabela `| Parâmetro | Valor recomendado
  | Fonte |`;
- `## Medida`: subseções `### Recall serial` e `### Pares associados`,
  cada uma com só a sua tabela, com os cabeçalhos do *Roteiro*. Não ponha
  outra tabela em `## Medida`.

## Subtasks (one commit each)

- [x] spec — `docs(T56): specify memory practice research`
- [x] tests — `test(T56): check structure of memory practice note`
- [ ] models — pulado: a task não tem tipos nem código de produção.
- [x] behaviour — `docs(T56): write memory practice research note`
- [ ] quality — pulado: sem commit, nada a corrigir (ver *Log*).
- [x] docs — `docs(T56): record memory practice research log`

## Roteiro da pesquisa

Contrato do conteúdo para escrever a nota. Não há código de produção, tipos
nem assinaturas a criar: o único arquivo novo do passo de comportamento é
`docs/architecture/Memorização - prática.md`.

### Regras

- A nota é em português. Frontmatter: `tags: [architecture, research]`,
  `status: proposed` e `tasks: ["[[T55 Memória - pesquisa de técnicas de
  memorização]]", "[[T56 Memória - pesquisa de métodos de prática]]",
  "[[T57 Memória - proposta de treinos]]"]` (em uma linha, como na nota
  da T55).
- Depois do título `# Memorização - prática`, um parágrafo de abertura no
  estilo de [[Métricas e evolução]], com a data 2026-11-28, que cita
  [[Memorização - técnicas]].
- As seções `##`, nesta ordem: *O que o app tem hoje*, *Métodos*,
  *Parâmetros de sessão*, *Medida*, *Limites honestos*, *Fontes*.
- FSRS, Elo e a regra dos 85% **não são repetidos**: cite
  [[Métricas e evolução]] (métodos 6, 7 e 8). Intercalação: resuma em
  poucas linhas e remeta ao método 9.
- `## Fontes` usa **só** as fontes abaixo, com a chave, o ano e a URL
  dados. As chaves são desta nota e não coincidem com as da nota da T55.
  Não existem F16 nem F28; a falha na numeração é aceita.
  Formato de cada item, como na T55:
  `- [F1] Autores (Ano). Título. <https://…>`. Liste só chaves que existem
  abaixo; pode listar todas.
- Citação no texto: uma chave por colchete (`[F4] [F5]`).
- Cada afirmação sobre uma fonte fica dentro da frase "Sustenta". Para ir
  além, abra a fonte e confira. Se não abrir, não escreva.
- Marca de conferência: todas são **[S]**: URL, dados e afirmação vistos
  em resultado de busca em 2026-11-28, sem ler o texto completo (F23 e
  F29 se apoiam também no que a T55 conferiu no mesmo lote). Muitas
  editoras recusam a leitura automática; não insista. O *Log* e o texto
  acima de `## Fontes` dizem isso.
- Número de método ou protocolo que **não** vem de fonte é marcado
  `(estimativa)`.
- Se uma fonte aberta contradisser a frase, corrija ou retire a afirmação
  e registre uma linha `UNATTENDED CHOICE:` no *Log*.
- Prettier formata Markdown: rode `npx prettier --check .` e, se a nota
  for apontada, ajuste-a.

### O que o app tem hoje

Curto, com links: [[T24 Treino adaptativo]] (FSRS no Revisar, Elo),
[[T22 Registro detalhado do treino]] e [[T23 Painel de evolução]] (dados e
curvas), [[T20 Vim - Aprender do básico ao avançado]] (retirada da ajuda).
[[T32 Digitação - de memória]] está **planejada, não existe**. Não há
nenhum treino de memória; não há pontuação de recall serial. Confira o
`status` de cada nota e remeta a [[Memorização - técnicas]].

### Métodos

Os 7 títulos `###`, exatamente assim e nesta ordem. Cada um com
**Evidência:**, **Limite:**, **Parâmetros:** (com número) e **No app:**,
cada campo começando uma linha, e pelo menos uma citação `[Fn]`.

1. `### Prática de recuperação` (F1, F2, F3)
   - Evidência: efeito de teste; cubra recall livre, recall com pista e
     reconhecimento, e por que recordar vence reler.
   - Limite: no teste de 5 min o reestudo ganhou [F1]; os estudos de [F1]
     usam textos em prosa.
   - Parâmetros: 1 ou 3 testes iniciais e teste final após 5 min, 2 dias
     ou 1 semana [F1]. Preferir recall a reconhecimento [F2].
   - No app: mostrar, esconder, pedir o recall digitado, corrigir por
     comparação; reconhecimento (múltipla escolha) só como degrau fácil
     (inferência).
2. `### Espaçamento e curva de esquecimento` (F4–F8)
   - Evidência: Ebbinghaus (replicado por [F6]); [F4]; [F5]; expandido
     contra uniforme [F7] [F8].
   - Limite: [F6] é um só sujeito; [F4] e [F5] são recall verbal de fatos
     e palavras; expandido contra uniforme não tem diferença geral [F8].
   - Parâmetros: intervalo ótimo de cerca de 20–40% de um atraso de 1
     semana a cerca de 5–10% de um atraso de 1 ano [F5]; curva medida de
     20 min a 31 dias [F6].
   - No app: o FSRS da T24 já decide o intervalo (método 8 de
     [[Métricas e evolução]]); não criar uma segunda agenda nem forçar
     intervalos expandidos fixos. Isso é recomendação desta pesquisa.
3. `### Intercalação` (F9)
   - Evidência e limite: método 9 de [[Métricas e evolução]] e [F9]
     (efeito geral moderado, g = 0,42; cautela com textos e palavras).
   - Parâmetros: 59 estudos, g = 0,42 [F9]; quantos itens alternar é
     `(estimativa)`.
   - No app: bloco por padrão para material de palavras; comparar pelo
     ganho da própria pessoa.
4. `### Feedback` (F10, F11, F12)
   - Evidência: mostrar a resposta correta ajuda; só certo/errado não foi
     melhor que nenhum feedback [F10]; em múltipla escolha, o feedback
     aumentou o efeito positivo do teste e reduziu o negativo [F11];
     feedback atrasado superou o imediato num teste adiado [F12].
   - Limite: material específico (pares de vocabulário, textos com
     múltipla escolha); a literatura sobre o momento é mista (diga isso
     como ressalva desta pesquisa).
   - Parâmetros: em [F12], atraso de 10 min; mostrar a resposta correta
     em todo item errado.
   - No app: correção ao fim do bloco (feedback atrasado de segundos, não
     o de [F12]), sempre com a resposta correta e a posição do erro.
5. `### Protocolos de campeonato` (F13, F14, F15)
   - Evidência: é descrição de regras e prática, **não** evidência de
     eficácia; diga isso.
   - Descreva: formato clássico em decatlo (dígitos decimais, binários e
     falados, cartas, palavras, imagens, nomes, datas históricas) [F13];
     memorização de 5 a 60 min, com recall de duas a três vezes mais longo
     [F14]; Memory League, seis disciplinas (dígitos, cartas, palavras,
     imagens, nomes e nomes internacionais), até 1 min de memorização e 4
     min de recall [F13]; a folha de números do regulamento IAM de 2019
     tem 40 dígitos por linha, e binários e nomes têm versões de 5 e 15
     min [F15]; no regulamento IAM as palavras são memorizadas de cima
     para baixo [F15].
   - Pontuação: diga que os campeonatos pontuam por linha ou por item,
     que as fontes consultadas divergem ou ficaram ilegíveis e que esta
     pesquisa **não** reproduz as fórmulas oficiais. Não escreva valores
     de pontos.
   - O que é gerável por código: sim para dígitos decimais e binários,
     cartas, palavras (com lista embutida) e datas inventadas; nomes e
     rostos e imagens abstratas pedem um acervo, e dígitos falados pedem
     áudio (inferência desta pesquisa).
   - Parâmetros: os tempos acima.
   - No app: rodada curta no formato do Memory League (inferência).
6. `### Prática deliberada aplicada à memória` (F17–F21)
   - Evidência: S.F., de 7 para 79 dígitos com mais de 230 h de prática
     [F17]; memória de trabalho de longo prazo, que guarda informação na
     memória de longo prazo em quem tem perícia [F18]; o ganho de S.F.
     ficou nos dígitos, com o span de letras em cerca de 7 [F19];
     memorizadores superiores não se explicavam por inteligência nem por
     estrutura do cérebro e usavam estratégia espacial [F20]; seis
     semanas de treino diário online no método dos lugares, com 51 adultos
     em três grupos, melhoraram a memória, ao contrário do treino de
     memória de trabalho e do grupo sem treino, e o ganho durava cerca de
     quatro meses [F21].
   - Limite: [F17] é um caso; [F20] é observacional; [F21] tem amostra
     pequena e não mostra transferência para capacidades gerais. Cite o
     método 10 de [[Métricas e evolução]].
   - Parâmetros: mais de 230 h [F17]; seis semanas diárias [F21].
   - No app: meta por rodada, feedback e foco no ponto fraco; sem promessa
     de chegar a marcas de atleta.
7. `### Treino de memória de trabalho e transferência` (F22–F25, F19)
   - Evidência: 23 estudos, ganho de curto prazo em memória de trabalho
     sem generalização para capacidade verbal, decodificação de palavras
     ou aritmética [F22]; ganho próximo sem evidência convincente de
     transferência distante contra controles ativos [F23]; em crianças e
     jovens adolescentes, efeitos de pequenos a moderados que diminuem
     com o rigor do desenho [F24]; n-back, 33 ensaios randomizados
     controlados e 203 efeitos: transferência média para n-back não
     treinado, pequena para inteligência fluida e controle cognitivo
     [F25].
   - Limite: as populações e tarefas variam; "pequena" não é zero [F25].
   - Parâmetros: os números dos estudos acima.
   - No app: n-back e *span* adaptativo, se existirem, são treino **da
     própria tarefa**, sem promessa.

### Parâmetros de sessão

Uma frase de abertura e **uma única** tabela, com este cabeçalho exato e
estas seis linhas, nesta ordem (os nomes são exatos). Cada valor tem ao
menos um algarismo; cada célula de *Fonte* tem `[Fn]` listado ou
`[[Métricas e evolução]]` (link sem apelido, porque `|` quebra a tabela).

| Parâmetro | Valor recomendado | Fonte |
|-----------|-------------------|-------|
| Duração da rodada | até 5 min (estimativa) | [F13] |
| Tempo de estudo | até 60 s por bloco | [F13] |
| Atraso até o recall | 0 s no treino; repetir o teste após 2 dias (estimativa) | [F1] [F5] |
| Número inicial de itens | 4 | [F29] |
| Passo de aumento | 1 item (estimativa) | [F17] |
| Critério de subir ou descer | alvo de cerca de 85% de acerto | [[Métricas e evolução]] |

Depois da tabela, em texto: dizer que a fonte da coluna é o **ponto de
partida** e não prova o valor exato. [F13] dá os tempos do Memory League
(1 min e 4 min), não a duração ótima de treino. [F29] é capacidade da
memória de trabalho em agrupamentos, não um protocolo. [F17] é o caso em
que o span cresceu com a prática; o passo de 1 é `(estimativa)`. O alvo
de 85% vem com a ressalva do método 7 de [[Métricas e evolução]].
Acrescente uma frase sobre o feedback (ao fim do bloco, com a resposta
correta [F10] [F12]).

### Medida

Texto de abertura: pontuações puras e determinísticas; também o que medir
sem ruído, em lista: *span* (maior tamanho recordado sem erro), acerto por
posição, recall livre (a ordem não conta) contra serial, tempo de
codificação (do início da exibição até a pessoa pedir o recall) e curva de
esquecimento (acerto por atraso) [F6]. Cite [F26] (revisão dos testes de
*span*, administração e pontuação) e [F27]: a pontuação por posição
(crédito parcial) é o padrão atual e é frágil a deslocamentos; a
distância de edição dá resultados próximos sem essa fragilidade.

Definições (pseudocódigo, em bloco de código; sem código em `src/`). A
entrada é `mostrado` e `digitado`, duas listas de itens (um dígito, uma
palavra). Os itens são comparados por igualdade exata; o app normaliza
antes (aparar espaços, minúsculas). Na tabela, itens separados por espaço,
`?` marca uma posição que a pessoa deixou em branco (nunca é igual a um
item mostrado) e `(vazio)` é resposta sem itens. `n` é o tamanho de
`mostrado`.

- `posicao(mostrado, digitado)`: número de índices `i` menores que o
  menor dos dois tamanhos com `digitado[i] == mostrado[i]`. De 0 a `n`.
  Itens a mais não descontam.
- `prefixo(mostrado, digitado)`: tamanho do maior prefixo comum. De 0 a
  `n`.
- `edicao(mostrado, digitado)`: `max(0, n − d)`, onde `d` é a distância
  de Levenshtein entre as listas (inserir, apagar e substituir custam 1;
  troca de vizinhos custa 2). De 0 a `n`.
- `pares(mostrado, respostas)`: `mostrado` é uma lista de pares
  pista=alvo com pistas distintas. Conta as pistas mostradas cuja
  resposta é igual ao alvo. A ordem das respostas não importa; pista sem
  resposta vale 0; resposta a pista que não foi mostrada é ignorada; se a
  pista é respondida mais de uma vez, vale a última.

Diga quando usar cada um (recomendação desta pesquisa): posição para
material com lugar fixo; prefixo para medir *span* e a regra de
campeonato de "até o primeiro erro" (sem afirmar que é a regra oficial);
edição quando um item omitido ou inserido não deve zerar o resto [F27];
pares para pares associados. Mostrar a razão `pontos / n` é opcional.

Duas subseções `###`, cada uma com **uma única** tabela. Copie as linhas
**exatamente** (sem crases nem negrito), todas e só elas.

`### Recall serial`

| Mostrado | Digitado | Posição | Prefixo | Edição |
|----------|----------|---------|---------|--------|
| 4 1 7 9 2 | 4 1 7 9 2 | 5 | 5 | 5 |
| 4 1 7 9 2 | 4 1 8 9 2 | 4 | 2 | 4 |
| 4 1 7 9 2 | 1 7 9 2 | 0 | 0 | 4 |
| 4 1 7 9 2 | ? 1 7 9 2 | 4 | 0 | 4 |
| 4 1 7 9 2 | 4 7 1 9 2 | 3 | 1 | 3 |
| 4 1 7 9 2 | 8 4 1 7 9 2 | 0 | 0 | 4 |
| 4 1 7 9 2 | 4 1 7 9 2 6 | 5 | 5 | 4 |
| 4 1 7 9 2 | 4 1 7 | 3 | 3 | 3 |
| 4 1 7 9 2 | (vazio) | 0 | 0 | 0 |
| 4 1 7 9 2 | 3 3 3 3 3 3 3 | 0 | 0 | 0 |
| 1 1 2 2 | 1 2 2 | 2 | 1 | 3 |

`### Pares associados`

| Pares mostrados | Respostas | Acertos |
|-----------------|-----------|---------|
| gato=cat; sol=sun; mar=sea | mar=sea; gato=cat; sol=sun | 3 |
| gato=cat; sol=sun; mar=sea | gato=sun; sol=cat; mar=sea | 1 |
| gato=cat; sol=sun; mar=sea | gato=cat | 1 |
| gato=cat; sol=sun; mar=sea | (vazio) | 0 |
| gato=cat; sol=sun; mar=sea | gato=cat; lua=moon | 1 |
| gato=cat; sol=sun; mar=sea | gato=dog; gato=cat | 1 |
| gato=cat; sol=sun; mar=sea | gato=cat; gato=dog | 0 |

### Limites honestos

Em texto ou lista, com citações:

- o app **não** promete melhora de inteligência, atenção ou "memória em
  geral" [F22] [F23] [F24] [F25];
- o ganho esperado é no material e na tarefa treinados: os dígitos de S.F.
  não passaram para letras [F19]; transferência próxima (outras tarefas
  parecidas) pode aparecer [F25], a distante não tem evidência convincente
  [F23];
- as fontes não foram lidas na íntegra; parte dos parâmetros é
  estimativa;
- como falar disso, no espírito do método 10 de [[Métricas e evolução]]:
  "treinar X deve ajudar em X", nunca "vai melhorar sua memória" nem
  "+Y%"; mostrar o ganho medido da própria pessoa, na própria tarefa.

### Fontes (com o que cada uma sustenta)

- **F1** Roediger e Karpicke (2006), *Test-Enhanced Learning: Taking
  Memory Tests Improves Long-Term Retention*,
  <https://pubmed.ncbi.nlm.nih.gov/16507066/>. Sustenta: em dois
  experimentos com textos em prosa, 1 ou 3 testes de recall livre sem
  feedback contra reestudo; no teste de 5 min o reestudo foi melhor; aos
  2 dias e 1 semana, o teste reteve bem mais.
- **F2** Rowland (2014), *The effect of testing versus restudy on
  retention: A meta-analytic review of the testing effect*,
  <https://doi.org/10.1037/a0037559>. Sustenta: meta-análise em que testar
  retém mais que reestudar; testes iniciais de recordar dão efeito maior
  que os de reconhecer.
- **F3** Dunlosky, Rawson, Marsh, Nathan e Willingham (2013), *Improving
  Students' Learning With Effective Learning Techniques*,
  <https://doi.org/10.1177/1529100612453266>. Sustenta: teste prático e
  prática distribuída têm utilidade alta; reler tem utilidade baixa.
- **F4** Cepeda, Pashler, Vul, Wixted e Rohrer (2006), *Distributed
  practice in verbal recall tasks: A review and quantitative synthesis*,
  <https://pubmed.ncbi.nlm.nih.gov/16719566/>. Sustenta: 839 medidas em
  317 experimentos de 184 artigos; o intervalo entre estudos e o atraso do
  teste agem juntos, e o melhor intervalo cresce com o atraso.
- **F5** Cepeda, Vul, Rohrer, Wixted e Pashler (2008), *Spacing effects in
  learning: a temporal ridgeline of optimal retention*,
  <https://pubmed.ncbi.nlm.nih.gov/19076480/>. Sustenta: mais de 1.350
  pessoas aprenderam fatos, com intervalos de até 3,5 meses e teste até 1
  ano; o desempenho sobe e depois cai com o intervalo; o melhor intervalo
  vai de cerca de 20–40% de um atraso de 1 semana a 5–10% de um de 1 ano.
- **F6** Murre e Dros (2015), *Replication and Analysis of Ebbinghaus'
  Forgetting Curve*, <https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928>.
  Sustenta: replicação com o método de economia, um sujeito, intervalos de
  20 min a 31 dias, resultado próximo do de Ebbinghaus (1880s), com
  provável salto na marca de 24 h.
- **F7** Karpicke e Roediger (2007), *Expanding retrieval practice
  promotes short-term retention, but equally spaced retrieval enhances
  long-term retention*,
  <https://profiles.wustl.edu/en/publications/expanding-retrieval-practice-promotes-short-term-retention-but-eq/>.
  Sustenta: com pares de vocabulário, o agendamento expandido foi melhor
  aos 10 min e o uniforme no longo prazo; os autores apontam o atraso da
  primeira recuperação como o fator.
- **F8** Latimier, Peyre e Ramus (2021), *A Meta-Analytic Review of the
  Benefit of Spacing out Retrieval Practice Episodes on Retention*,
  <https://link.springer.com/10.1007/s10648-020-09572-8>. Sustenta: 29
  estudos; recuperação espaçada contra massada, g = 0,74; expandido contra
  uniforme sem diferença significativa (g = 0,034); o número de
  exposições ajuda a explicar as diferenças entre estudos.
- **F9** Brunmair e Richter (2019), *Similarity matters: A meta-analysis
  of interleaved learning and its moderators*,
  <https://pubmed.ncbi.nlm.nih.gov/31556629/>. Sustenta: 59 estudos; efeito
  geral moderado da intercalação (g = 0,42); mais forte em pinturas;
  textos expositivos e palavras pedem cautela.
- **F10** Pashler, Cepeda, Wixted e Rohrer (2005), *When does feedback
  facilitate learning of words?*,
  <https://www.yorku.ca/ncepeda/publications/PCWR2005.html>. Sustenta: em
  pares de vocabulário estrangeiro, feedback só de certo/errado não foi
  melhor que nenhum; mostrar a resposta correta ajudou.
- **F11** Butler e Roediger (2008), *Feedback enhances the positive
  effects and reduces the negative effects of multiple-choice testing*,
  <https://pubmed.ncbi.nlm.nih.gov/18491500/>. Sustenta: o título;
  estudo de textos com teste de múltipla escolha e feedback imediato,
  atrasado ou nenhum.
- **F12** Butler, Karpicke e Roediger (2007), *The effect of type and
  timing of feedback on learning from multiple-choice tests*,
  <https://learninglab.psych.purdue.edu/downloads/2007/2007_Butler_Karpicke_Roediger_JEPA.pdf>.
  Sustenta: feedback após uma tarefa distratora de 10 min deu melhor teste
  adiado de recall com pista que o imediato; responder até acertar foi
  equivalente ao feedback comum.
- **F13** Wiederhold (2025), *An introduction to memory competitions,
  records and techniques* (preprint),
  <https://arxiv.org/abs/2504.06747>. Sustenta: o formato clássico é um
  decatlo (dígitos decimais, binários e falados, cartas, palavras,
  imagens, nomes e datas históricas) desde o primeiro mundial, de 1991; o
  Memory League condensa em seis disciplinas digitais, com no máximo 1 min
  de memorização e 4 min de recall, em duelos.
- **F14** Wiederhold (2025), *The speed of information processing at
  memory competitions* (preprint),
  <https://www.biorxiv.org/content/10.1101/2025.03.31.646314v2.full.pdf>.
  Sustenta: memorização de 5 a 60 min, com recall duas a três vezes mais
  longo.
- **F15** International Association of Memory (2019), *IAM Rulebook*,
  <https://www.iam-memory.org/wp-content/uploads/2019/11/IAM_Rulebook_Nov2019.pdf>.
  Material de campeonato; pode ter sido substituído. Sustenta: folhas de
  números com 40 dígitos por linha; binários e nomes e rostos com versões
  de 5 e 15 min de memorização; palavras memorizadas de cima para baixo.
- **F17** Ericsson, Chase e Faloon (1980), *Acquisition of a Memory
  Skill*, <https://www.science.org/doi/10.1126/science.7375930>. Sustenta:
  um sujeito, após mais de 230 h de prática no laboratório, foi de 7 para
  79 dígitos de span.
- **F18** Ericsson e Kintsch (1995), *Long-term working memory*,
  <https://doi.org/10.1037/0033-295x.102.2.211>. Sustenta: o desempenho de
  especialistas pede que a memória de longo prazo funcione como parte da
  memória de trabalho. Há crítica à teoria (Gobet, 2000), não listada
  como fonte.
- **F19** Norris, Hall e Gathercole (2019), *Can short-term memory be
  trained?*, <https://link.springer.com/article/10.3758/s13421-019-00901-z>.
  Sustenta: os ganhos de S.F. ficaram restritos a sequências de dígitos; o
  span de letras ficou em sete durante o treino.
- **F20** Maguire, Valentine, Wilding e Kapur (2003), *Routes to
  remembering: the brains behind superior memory*,
  <https://pubmed.ncbi.nlm.nih.gov/12483214/>. Sustenta: a vantagem não
  vinha de inteligência maior nem de estrutura cerebral incomum; usavam
  uma estratégia espacial. Não cite o tamanho da amostra.
- **F21** Dresler et al. (2017), *Mnemonic Training Reshapes Brain
  Networks to Support Superior Memory*,
  <https://pmc.ncbi.nlm.nih.gov/articles/PMC5439266>. Sustenta: 51 adultos
  sem treino em três grupos (método dos lugares, memória de trabalho, sem
  treino); seis semanas de sessões diárias online; só o método dos lugares
  mostrou ganho de memória, ainda presente cerca de quatro meses depois.
- **F22** Melby-Lervåg e Hulme (2013), *Is working memory training
  effective? A meta-analytic review*,
  <https://pubmed.ncbi.nlm.nih.gov/22612437/>. Sustenta: 23 estudos;
  ganho de curto prazo em memória de trabalho; sem evidência de
  generalização para capacidade verbal, decodificação de palavras ou
  aritmética; vários estudos com desenho fraco.
- **F23** Melby-Lervåg, Redick e Hulme (2016), *Working Memory Training
  Does Not Improve Performance on Measures of Intelligence or Other
  Measures of "Far Transfer"*, <https://doi.org/10.1177/1745691616635612>.
  Sustenta: o título; sem evidência convincente de ganho cognitivo geral.
- **F24** Sala e Gobet (2017), *Does Far Transfer Exist? Negative Evidence
  From Chess, Music, and Working Memory Training*,
  <https://journals.sagepub.com/doi/10.1177/0963721417712760>. Sustenta:
  três meta-análises com crianças e jovens adolescentes; efeitos de
  pequenos a moderados, menores com desenho melhor; transferência
  distante é rara.
- **F25** Soveri, Antfolk, Karlsson, Salo e Laine (2017), *Working memory
  training revisited: A multi-level meta-analysis of n-back training
  studies*, <https://doi.org/10.3758/s13423-016-1217-0>. Sustenta: adultos
  saudáveis, 203 efeitos de 33 ensaios randomizados controlados;
  transferência média para n-back não treinado, pequena para inteligência
  fluida e controle cognitivo.
- **F26** Conway, Kane, Bunting, Hambrick, Wilhelm e Engle (2005),
  *Working memory span tasks: A methodological review and user's guide*,
  <https://doi.org/10.3758/BF03196772>. Sustenta: revisão metodológica de
  três tarefas de *span* complexo (contagem, operação, leitura), com
  administração e pontuação. Não cite regras de pontuação dela.
- **F27** Gonthier (2022), *An easy way to improve scoring of memory span
  tasks: The edit distance, beyond "correct recall in the correct serial
  position"*, <https://www.pubmed.gov/35882750/>. Sustenta: o crédito
  parcial (acertos na posição serial correta) é o padrão atual; ex.: para
  ABCDE, "ABCD" vale 4 e "BCDE" vale 0; a distância de edição dá
  resultados próximos sem essa vulnerabilidade a deslocamentos, com
  propriedades psicométricas iguais ou melhores em dois conjuntos de
  dados (N = 1093 e N = 758).
- **F29** Cowan (2001), *The magical number 4 in short-term memory: A
  reconsideration of mental storage capacity*,
  <https://doi.org/10.1017/S0140525X01003922>. Sustenta: o limite central
  de capacidade é, em média, de uns quatro agrupamentos.

## Log

- 2026-11-27: task criada. Pode rodar em paralelo com a T55; se as duas
  criarem `tests/research-notes.test.ts`, quem integrar por último junta
  os casos no mesmo arquivo.
- 2026-11-28: spec fechado, no branch criado a partir do da T55 (plano do
  lote), que já tem `tests/research-notes.test.ts`. Nenhum ADR: não há
  decisão de arquitetura.
- 2026-11-28: UNATTENDED CHOICE: a AC-2 fixa 7 métodos `###`. O item
  *Medida* de *Métodos a cobrir* vira a seção `## Medida`, não um método.
- 2026-11-28: UNATTENDED CHOICE: a AC-5 ganha testes que conferem as
  tabelas de exemplos linha a linha; as definições seguem com o dono. A
  nota definida é: posição e prefixo contam itens; edição é
  `max(0, n − Levenshtein)`; em pares, vale a última resposta de uma
  pista.
- 2026-11-28: UNATTENDED CHOICE: na tabela da AC-4, a fonte pode ser
  [[Métricas e evolução]] (plano: citar aquela nota para FSRS, Elo e 85%).
  Vários valores são estimativas e são marcados assim.
- 2026-11-28: UNATTENDED CHOICE: não há fonte para a pontuação oficial dos
  campeonatos: as consultadas divergem (30 ou 40 pontos por linha) ou
  ficaram ilegíveis. A nota diz isso e não escreve fórmulas. O
  regulamento do Memory League sem ano ficou de fora (a AC-3 pede ano).
- 2026-11-28: conferência das fontes: só `WebSearch`. Não havia
  ferramenta `WebFetch` direta nesta sessão, e o lote proíbe subagentes;
  o plano aceita URL vista em resultado de busca. Nenhuma fonte foi lida
  na íntegra. F29 vem da conferência da T55.
- 2026-11-28: testes escritos: 7 casos novos e a nota nova na lista do
  teste de fontes. Os 8 falham porque a nota não existe; os 8 da T55
  passam. `PRACTICE_NOTE` entrou em `NOTES`, e `field()` passou a aceitar
  a lista de campos (padrão: a da T55). Para o passo 5: só criar a nota,
  seguindo o *Roteiro*.
- 2026-11-28: passo 4 (modelos) pulado: a task não tem tipos nem código de
  produção. Passo 5 (comportamento): só a nota nova, commit
  `docs(T56): write memory practice research note`. Os 16 testes de
  `tests/research-notes.test.ts` passam (8 da T55 e 8 da T56); Prettier
  limpo na nota.
- 2026-11-28: UNATTENDED CHOICE: em *Protocolos de campeonato* e em
  *Treino de memória de trabalho e transferência*, o *Roteiro* pedia
  "Parâmetros: os tempos acima" e "os números dos estudos acima", mas a
  AC-2 exige algarismo no campo **Parâmetros:**. Escrevi os números nos dois
  campos (5, 15 e 60 min; 1 min e 4 min; 23 estudos; 33 ensaios e 203
  efeitos). O teste não foi tocado.
- 2026-11-28: UNATTENDED CHOICE: as fontes não foram abertas na íntegra nesta
  sessão: não há `WebFetch` direto aqui, e o lote não permite subagentes. A
  nota afirma só o que o *Roteiro* lista, conferido por busca em 2026-11-28
  (marcado **[S]** acima de `## Fontes`). Abrir cada fonte antes de `done`
  continua sendo tarefa do dono. Conferi à mão as 18 linhas das duas tabelas
  de *Medida* contra as definições: todas batem.
- 2026-11-28: passo 6 (qualidade): sem commit, nada a corrigir. `npx tsc
  --noEmit` e `npx eslint .` sem saída (passam). `npm run check` verde
  (prettier, 234 arquivos de teste, 4773 testes, build). `npm run coverage`
  sem `ERROR:`, limiares intactos. `npm run test:fuzz` verde (43 arquivos,
  301 testes, 20000 execuções por propriedade).
- 2026-11-28: passo 7 (docs): subtasks marcadas e status `review`. Nenhum
  ADR: não há decisão de arquitetura.
- 2026-11-28: para o dono revisar: conteúdo da nota, AC-5 (definições e
  exemplos) e AC-6 (limites honestos), e se cada fonte diz o que a nota
  afirma.
- 2026-11-28: correção (T64): as subtasks diziam que o passo de qualidade
  tinha o commit `chore(T56): pass check`, que não existe, e deixavam o de
  docs desmarcado, embora `docs(T56): record memory practice research log`
  exista. Corrigidas. As afirmações da nota foram conferidas contra os
  resumos na [[T64 Memória - correção das notas de pesquisa]], que corrigiu
  F9, F10, F13, F14, F15, F19, F21, F22, F24, F25 e F27 e acrescentou F30.
