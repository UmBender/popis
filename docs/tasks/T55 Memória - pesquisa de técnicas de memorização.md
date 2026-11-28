---
id: T55
title: Memória - pesquisa de técnicas de memorização
status: review
depends_on: []
branch: task/T55-memory-techniques-research
adrs: []
tags: [task, research]
---

# T55 Memória - pesquisa de técnicas de memorização

## Goal

O popis não tem nenhum treino de memória. Antes de escrever qualquer
gerador, esta task pesquisa **como se memoriza**: quais técnicas de
codificação e de recuperação funcionam, com que evidência, para que tipo
de material e com que custo de aprendizado. O resultado é a nota
`docs/architecture/Memorização - técnicas.md`, no mesmo formato de
[[Métricas e evolução]]: cada técnica com a fonte, o que ela diz, o
limite dela e como poderia entrar no app.

A pergunta de *como praticar* (sessões, medida, progressão) fica na
[[T56 Memória - pesquisa de métodos de prática]]. As duas notas alimentam
a proposta da [[T57 Memória - proposta de treinos]].

## Perguntas que a pesquisa responde

1. Quais técnicas têm evidência forte de melhorar a retenção, e quais
   são populares mas fracas?
2. Para cada tipo de material, qual técnica serve melhor?
   - sequências de dígitos e números (constantes, potências, primos);
   - listas ordenadas e desordenadas de palavras;
   - pares associados (nome ↔ rosto, termo ↔ definição, comando ↔ efeito);
   - procedimentos e código (templates de CP, atalhos do Vim e do GDB);
   - fatos estruturados (tabelas de complexidade, limites de entrada).
3. Quanto tempo leva para uma técnica passar a ajudar (custo de montar
   um palácio da memória, de decorar um sistema major ou PAO)?
4. Que partes podem ser **geradas por código e corrigidas
   automaticamente**, sem banco de questões fixo (premissa do popis)?

## Técnicas a cobrir (mínimo)

- **Mnemônicos de codificação:**
  - método dos lugares (palácio da memória);
  - sistema major e sistema de pinos (peg);
  - PAO (pessoa–ação–objeto) e sistemas de cartas e dígitos dos
    campeonatos de memória;
  - método da palavra-chave (vocabulário e pares associados);
  - acrônimos, acrósticos e histórias encadeadas (link method).
- **Princípios gerais de codificação:**
  - agrupamento (*chunking*) e a capacidade da memória de trabalho;
  - codificação elaborativa e níveis de processamento;
  - codificação dupla (palavra + imagem);
  - efeito de geração e efeito de autorreferência.
- **Princípios de recuperação** (detalhados na T56, citados aqui para
  ligar técnica e prática):
  - efeito de teste (*retrieval practice*);
  - espaçamento.
- **O que não funciona ou é fraco**, com a evidência contra:
  - reler e grifar;
  - estilos de aprendizagem;
  - treino de memória de trabalho (n-back, *span*) com promessa de
    transferência distante.

## Spec

- **AC-1**: **A nota existe e segue o formato.**
  `docs/architecture/Memorização - técnicas.md` tem frontmatter com
  `tags: [architecture, research]`, `status: proposed` e `tasks` listando
  T55, T56 e T57, e as seções `## O que o app tem hoje`, `## Técnicas`,
  `## Comparação`, `## O que não funciona` e `## Fontes`, nesta ordem.
  *Teste:* `tests/research-notes.test.ts` ("memory techniques note has
  the required frontmatter and sections").
- **AC-2**: **Cada técnica tem quatro campos.** Toda subseção `###` de
  `## Técnicas` tem os parágrafos **Evidência:**, **Limite:**,
  **Material:** (para que tipo de material serve) e **No app:** (como
  poderia virar treino gerado e corrigido por código, ou "não se aplica"),
  nenhum vazio. **Evidência:** começa com o nível (`forte`, `moderada` ou
  `fraca`). Há uma subseção para cada um dos 14 títulos do *Roteiro da
  pesquisa* (outras são permitidas). Os níveis que seguem Dunlosky et al.
  (2013) são fixos: *Efeito de teste* e *Espaçamento* são `forte`,
  *Codificação elaborativa* é `moderada` e *Método da palavra-chave* é
  `fraca`. *Testes:* `tests/research-notes.test.ts` ("every memory
  technique has evidence, limit, material and app fields", "memory
  techniques note covers every required technique", "memory techniques
  covered by Dunlosky follow its utility ratings").
- **AC-3**: **Fontes rastreáveis.** Cada técnica cita pelo menos uma fonte
  da seção `## Fontes`, e cada fonte tem autor, ano e um DOI ou URL.
  Preferência, nesta ordem: meta-análises e revisões (ex.: Dunlosky et al.,
  2013), estudos experimentais, e só por último livros de divulgação ou
  material de campeonatos. `## O que não funciona` tem as subseções `###`
  *Reler e grifar*, *Estilos de aprendizagem* e *Treino de memória de
  trabalho*, e cada uma cita uma fonte listada (a evidência contra).
  *Testes:* `tests/research-notes.test.ts` ("every memory technique cites
  a listed source", "every listed source has an author, a year and a DOI
  or URL", "every ineffective practice cites a listed source").
- **AC-4**: **Comparação.** `## Comparação` tem uma tabela com uma linha
  por técnica e as colunas *Técnica* (o título `###` exato), *Evidência*
  (forte, moderada, fraca), *Custo de aprender* (S, M, L), *Material* e
  *Gerável* (sim, parcial, não). O nível da linha é o mesmo do parágrafo
  **Evidência:** da técnica. *Teste:* `tests/research-notes.test.ts`
  ("memory techniques comparison table has one row per technique").
- **AC-5**: **O que o app tem hoje.** A seção lista o que já toca memória:
  FSRS e Revisar ([[T24 Treino adaptativo]]), De memória
  ([[T32 Digitação - de memória]]), Aprender do Vim
  ([[T20 Vim - Aprender do básico ao avançado]]) e as referências de
  C++ e Python ([[T46 Referência - C++ para CP]],
  [[T47 Referência - Python para CP]],
  [[T50 Referência - C++ avançado, GNU e pb_ds]]), dizendo o que cada um
  cobre e o que falta. A T32 **ainda não foi implementada** (`status:
  ready`): a nota a descreve como planejada, não como algo que o app tem.
  *Teste:* `tests/research-notes.test.ts` ("memory techniques note links
  every app feature that touches memory"), que confere só os links.
  *Verificação do conteúdo:* revisão do dono na etapa `review`.

### Formato que os testes leem

- Títulos: `##` para seção e `###` para subseção, com o texto exato.
- Campos: cada um começa uma linha própria, como `**Limite:** texto`. O
  texto vai até o próximo campo ou título.
- Citação: uma chave `[F<n>]` no texto, como `[F1]`; várias vão separadas
  (`[F2] [F3]`, nunca `[F2, F3]`). Toda chave citada na nota existe em
  `## Fontes`.
- Fonte: um item de lista por chave, sem chaves repetidas, na forma
  `- [F1] Sobrenome, I. et al. (2013). Título. <https://doi.org/…>`. Os
  autores vêm antes do ano entre parênteses, o título depois, e há uma URL
  `https://…`. Linhas de continuação são indentadas.
- Tabela: cabeçalho exatamente `| Técnica | Evidência | Custo de aprender
  | Material | Gerável |`, com os valores em minúsculas (custo em
  maiúsculas), sem negrito nem links nas células. `## Comparação` tem só
  essa tabela.

## Out of scope

- Código de treino, geradores ou telas (isso é depois da T57).
- Métodos de prática, agenda e medida de progresso (T56).
- Suplementos, sono, exercício e outros fatores fora do treino: no máximo
  uma linha em `## O que não funciona` ou em `Limite`.

## Files owned

- `docs/architecture/Memorização - técnicas.md`
- `tests/research-notes.test.ts` (criado aqui; a T56 acrescenta casos)

## Subtasks (one commit each)

- [x] spec — `docs(T55): specify memory techniques research`
- [x] tests — `test(T55): check structure of memory techniques note`
- [x] models — pulado: a task não tem tipos nem código de produção.
- [x] behaviour — `docs(T55): write memory techniques research note`
  (é o passo que faz os testes passarem)
- [x] quality — pulado: nenhum arquivo de código mudou; `npm run check` e
  `npm run coverage` verdes no branch (ver *Log*), sem commit.
- [x] docs — `docs(T55): record memory techniques research log`

## Roteiro da pesquisa

Contrato do conteúdo para escrever a nota. Não há código de produção, tipos
nem assinaturas a criar: o único arquivo novo do passo de comportamento é
`docs/architecture/Memorização - técnicas.md`.

### Regras

- A nota é em português, com o frontmatter
  `tags: [architecture, research]`, `status: proposed` e
  `tasks: ["[[T55 Memória - pesquisa de técnicas de memorização]]",
  "[[T56 Memória - pesquisa de métodos de prática]]",
  "[[T57 Memória - proposta de treinos]]"]`.
- Depois do título `#`, um parágrafo de abertura no estilo de
  [[Métricas e evolução]], com a data 2026-11-28.
- `## Fontes` usa **só** as fontes da lista abaixo, com a chave, o ano e a
  URL dados. Nenhuma outra.
- Cada afirmação sobre uma fonte fica dentro da frase "Sustenta". Para ir
  além (um número a mais, por exemplo), abra a fonte e confira. Se não
  abrir, não escreva.
- Marca de conferência de cada fonte, feita em 2026-11-28:
  **[P]** o texto da página foi lido; **[B]** os dados bibliográficos foram
  conferidos (registro da Crossref) e a afirmação vem de um resultado de
  busca com o resumo ou um relato da fonte; **[S]** dados bibliográficos e
  afirmação vistos só em resultado de busca. Muitas editoras (PubMed, PMC,
  Wiley, APS, Springer) recusaram a leitura automática; não insista. O
  texto da nota não precisa das marcas, mas o *Log* diz que a maior parte
  das fontes não foi lida na íntegra.
- Se uma fonte aberta contradisser a frase, corrija ou retire a afirmação e
  registre uma linha `UNATTENDED CHOICE:` no *Log*.

### O que o app tem hoje

Leia o *Goal*, a *Spec* e o `status` de cada nota antes de descrever. Uma
tabela ou lista com: o que cobre e o que falta para treinar memória.

- [[T24 Treino adaptativo]] (`done`): FSRS no Revisar.
- [[T32 Digitação - de memória]] (`ready`): **planejada, não existe no
  app** (nada em `src/` a implementa). Descreva como planejada.
- [[T20 Vim - Aprender do básico ao avançado]] (`done`): ajuda retirada
  aos poucos.
- [[T46 Referência - C++ para CP]], [[T47 Referência - Python para CP]],
  [[T50 Referência - C++ avançado, GNU e pb_ds]] (`done`): material de
  consulta; confira na nota se há algum modo que peça para recordar antes
  de dizer que não há.

### Técnicas

Os 14 títulos `###`, exatamente assim e nesta ordem, com o nível, o custo
e o *Gerável* que vão no texto e na tabela:

| Título | Nível | Custo | Gerável | Fontes |
|--------|-------|-------|---------|--------|
| Método dos lugares | moderada | M | parcial | F2, F3, F4, F5 |
| Sistema major | fraca | L | sim | F6 |
| Sistema de pinos | fraca | M | sim | F7 |
| PAO e sistemas de campeonato | fraca | L | parcial | F8 |
| Método da palavra-chave | fraca | M | parcial | F1, F9 |
| Acrônimos e acrósticos | fraca | S | parcial | F10 |
| Histórias encadeadas | fraca | S | parcial | F11 |
| Agrupamento (chunking) | moderada | S | sim | F12, F13 |
| Codificação elaborativa | moderada | S | parcial | F1, F14 |
| Codificação dupla | moderada | S | parcial | F1, F15 |
| Efeito de geração | moderada | S | sim | F16 |
| Efeito de autorreferência | moderada | S | não | F17 |
| Efeito de teste | forte | S | sim | F1, F18 |
| Espaçamento | forte | S | sim | F1, F19 |

O custo é S (aplica na hora), M (horas a poucas semanas de preparo) ou
L (um sistema de dezenas a centenas de imagens para decorar antes de
ajudar). Fora o Método dos lugares, o custo é **estimativa** desta
pesquisa: diga isso na nota e não invente prazos. *Efeito de teste* e
*Espaçamento* são curtos e remetem à
[[T56 Memória - pesquisa de métodos de prática]] e ao FSRS de
[[Métricas e evolução]].

Ideias para **No app:** (gerado por código e corrigido por comparação):

- Método dos lugares: sequência sorteada de dígitos ou itens de uma lista
  embutida e recall serial; o app não vê nem corrige o palácio.
- Sistema major: número → consoantes e consoantes → número (a tabela é uma
  regra fixa); a escolha de palavras fica com a pessoa.
- Sistema de pinos: número ↔ pino de uma lista fixa; recall de uma lista
  pela posição.
- PAO: treino da tabela da própria pessoa (código → pessoa, ação, objeto);
  o conteúdo vem dela, o app só sorteia e confere.
- Palavra-chave: pares associados; a palavra-chave e a imagem não são
  corrigíveis.
- Acrônimos e histórias: o app confere o recall da lista, não o mnemônico.
- Agrupamento: dígitos em blocos de tamanho variável, medindo o acerto.
- Elaborativa e dupla: pedir a justificativa ou a imagem não é corrigível;
  só o recall posterior é.
- Geração: completar o que falta (resultado, linha de um template, tecla)
  em vez de só ler.
- Autorreferência: "não se aplica" (o código não gera nem corrige material
  pessoal).
- Teste e espaçamento: recall com correção automática e agenda FSRS (T24).

Para **Material:**, use os tipos do *Perguntas que a pesquisa responde*:
dígitos e números; listas de palavras; pares associados; procedimentos e
código; fatos estruturados. Quando a ligação entre a técnica e o material
não vier de uma fonte, diga que é inferência.

### Comparação

A tabela (ver *Formato que os testes leem*), com *Material* curto. Depois
dela, em lista (não em outra tabela), a resposta à pergunta 2: para cada um
dos cinco tipos de material, a técnica recomendada e por quê. Recomendação:
dígitos → agrupamento, depois método dos lugares; listas → método dos
lugares ou história encadeada; pares → efeito de teste com espaçamento;
procedimentos e código → efeito de teste, espaçamento e geração; fatos
estruturados → efeito de teste e espaçamento. Responda também, em uma ou
duas frases cada, às perguntas 3 (custo até ajudar: só há número para o
método dos lugares, no protocolo de [F4]) e 4 (o que dá para gerar e
corrigir).

### O que não funciona

- `### Reler e grifar`: [F1] classifica os dois como de baixa utilidade.
- `### Estilos de aprendizagem`: [F20].
- `### Treino de memória de trabalho`: n-back e *span*, [F21] [F22].
- No máximo uma linha sobre suplementos, sono e exercício: estão fora do
  escopo desta pesquisa (sem afirmar que não funcionam).

### Fontes (com o que cada uma sustenta)

- **F1** [B] Dunlosky, Rawson, Marsh, Nathan e Willingham (2013),
  *Improving Students' Learning With Effective Learning Techniques*,
  <https://doi.org/10.1177/1529100612453266>. Sustenta: de 10 técnicas,
  teste prático e prática distribuída têm utilidade alta; interrogação
  elaborativa, autoexplicação e prática intercalada, moderada; resumir,
  grifar, palavra-chave, imagens para aprender textos e reler, baixa.
- **F2** [B] Twomey e Kroneisen (2021), *The effectiveness of the loci
  method as a mnemonic device: Meta-analysis*,
  <https://doi.org/10.1177/1747021821993457>. Sustenta: em 13 ensaios
  randomizados, a maioria em universidades, efeito médio (g = 0,65, IC 95%
  0,45–0,85), com risco de viés alto.
- **F3** [P] Ondřej (2025), *The method of loci in the context of
  psychological research: A systematic review and meta-analysis*,
  <https://doi.org/10.1111/bjop.12799>. Sustenta: em adultos, no recall
  serial imediato contra repetição, d = 0,88 (IC 0,47–1,25), com evidência
  de qualidade baixa a muito baixa (GRADE).
- **F4** [P] Dresler et al. (2017), *Mnemonic Training Reshapes Brain
  Networks to Support Superior Memory*,
  <https://doi.org/10.1016/j.neuron.2017.02.003>. Sustenta: seis semanas
  (40 × 30 minutos) de treino no método dos lugares melhoraram o recall de
  palavras mais que os controles ativo (treino de memória de trabalho) e
  passivo, e o ganho durava aos quatro meses.
- **F5** [S] Maguire, Valentine, Wilding e Kapur (2003), *Routes to
  remembering: the brains behind superior memory*,
  <https://doi.org/10.1038/nn988>. Sustenta: a memória superior dos
  estudados não se explicava por inteligência excepcional nem por
  diferença de estrutura do cérebro; usavam uma estratégia espacial. Não
  cite o tamanho da amostra (as fontes de busca divergem).
- **F6** [B] Patton e Lantzy (1987), *Testing the limits of the phonetic
  mnemonic system*, <https://doi.org/10.1002/acp.2350010405>. Sustenta:
  nas condições do estudo, quem foi treinado no sistema fonético não
  lembrou listas de números melhor que os controles (e em condições
  lembrou menos). A literatura sobre ele é mista; a nota não conclui que
  nunca funciona.
- **F7** [B] Bugelski, Kidd e Segmen (1968), *Image as a mediator in
  one-trial paired-associate learning*,
  <https://doi.org/10.1037/h0025280>. Sustenta: em uma lista curta (dez
  palavras), usar pinos rimados com os números de um a dez como mnemônico
  deu recall melhor que conhecer a rima sem usá-la. É um experimento
  antigo e pequeno; diga isso no **Limite:**.
- **F8** [P] Schmidt et al. (2023), *Representational Tenets for Memory
  Athletics* (preprint), <https://arxiv.org/abs/2303.11944>. É material de
  campeonato: relato subjetivo do atleta Nelson Dellis, coautor. Sustenta:
  muitos atletas usam PAO nas cartas rápidas; cada três cartas viram uma
  cena (pessoa, ação, objeto) posta num palácio da memória; o mapeamento e
  o palácio são decorados antes da prova (52 cartas em cerca de 17
  cenas). Não é evidência de eficácia.
- **F9** [B] Atkinson e Raugh (1975), *An application of the mnemonic
  keyword method to the acquisition of a Russian vocabulary*,
  <https://doi.org/10.1037/0278-7393.1.2.126>. Sustenta: com 120 palavras
  russas, no teste principal o grupo da palavra-chave acertou 72% contra
  46% do controle. O nível segue `fraca` por causa de [F1].
- **F10** [B] Radović e Manzey (2019), *The Impact of a Mnemonic Acronym
  on Learning and Performing a Procedural Task and Its Resilience Toward
  Interruptions*, <https://doi.org/10.3389/fpsyg.2019.02522>. Sustenta:
  num procedimento de oito passos, o acrônimo ajudou a aprender; o efeito
  sobre interrupções não foi igual em todos os passos. Não há fonte aqui
  sobre acrósticos em separado: diga isso.
- **F11** [B] Bower e Clark (1969), *Narrative stories as mediators for
  serial learning*, <https://doi.org/10.3758/BF03332778>. Sustenta:
  encadear em histórias listas de dez substantivos sem relação melhorou o
  recall serial adiado; no teste imediato havia efeito de teto. Não cite
  porcentagens sem abrir o artigo.
- **F12** [B] Cowan (2001), *The magical number 4 in short-term memory: A
  reconsideration of mental storage capacity*,
  <https://doi.org/10.1017/S0140525X01003922>. Sustenta: o limite central
  de capacidade é, em média, de uns quatro agrupamentos.
- **F13** [B] Gobet et al. (2001), *Chunking mechanisms in human
  learning*, <https://doi.org/10.1016/S1364-6613(00)01662-4>. Sustenta:
  revisão dos mecanismos de agrupamento (verbal, perícia, linguagem), que
  distingue o agrupamento deliberado do automático.
- **F14** [B] Craik e Tulving (1975), *Depth of processing and the
  retention of words in episodic memory*,
  <https://doi.org/10.1037/0096-3445.104.3.268>. Sustenta: experimentos
  sobre como a profundidade e a elaboração do processamento afetam a
  retenção de palavras. **Limite:** não há medida independente de
  "profundidade" (crítica conhecida, vista em busca).
- **F15** [B] Clark e Paivio (1991), *Dual coding theory and education*,
  <https://doi.org/10.1007/BF01320076>. Sustenta: apresenta a teoria da
  codificação dupla como um quadro geral para a psicologia educacional. É
  revisão teórica, sem tamanho de efeito; [F1] dá utilidade baixa a
  imagens para aprender textos.
- **F16** [B] Bertsch, Pesta, Wiscott e McDaniel (2007), *The generation
  effect: A meta-analytic review*, <https://doi.org/10.3758/BF03193441>.
  Sustenta: em 86 estudos, gerar é melhor que ler, por volta de d = 0,40.
- **F17** [B] Symons e Johnson (1997), *The self-reference effect in
  memory: A meta-analysis*,
  <https://doi.org/10.1037/0033-2909.121.3.371>. Sustenta: relacionar o
  material consigo mesmo deu memória melhor que a codificação semântica e
  que relacionar com outra pessoa.
- **F18** [S] Rowland (2014), *The effect of testing versus restudy on
  retention: A meta-analytic review of the testing effect*,
  <https://doi.org/10.1037/a0037559>. Sustenta: meta-análise em que ser
  testado retém mais que reestudar, com efeito maior para recordar do que
  para reconhecer.
- **F19** [S] Cepeda, Pashler, Vul, Wixted e Rohrer (2006), *Distributed
  practice in verbal recall tasks: A review and quantitative synthesis*,
  <https://doi.org/10.1037/0033-2909.132.3.354>. Sustenta: revisão e
  síntese quantitativa da prática distribuída no recall verbal (317
  experimentos em 184 artigos); o efeito detalhado fica para a T56.
- **F20** [B] Pashler, McDaniel, Rohrer e Bjork (2008), *Learning Styles:
  Concepts and Evidence*,
  <https://doi.org/10.1111/j.1539-6053.2009.01038.x>. Sustenta: quase não
  há a evidência necessária para validar o ensino por estilos de
  aprendizagem; as preferências existem, e nem toda versão da ideia foi
  testada.
- **F21** [B] Melby-Lervåg, Redick e Hulme (2016), *Working Memory
  Training Does Not Improve Performance on Measures of Intelligence or
  Other Measures of "Far Transfer"*,
  <https://doi.org/10.1177/1745691616635612>. Sustenta: há ganho em
  tarefas próximas e intermediárias logo após o treino, sem evidência
  convincente de transferência distante contra controles ativos.
- **F22** [B] Sala e Gobet (2017), *Does Far Transfer Exist? Negative
  Evidence From Chess, Music, and Working Memory Training*,
  <https://doi.org/10.1177/0963721417712760>. Sustenta: em crianças e
  jovens adolescentes, os efeitos encolhem nos estudos mais bem
  controlados; a transferência distante é rara. O treino de memória de
  trabalho melhora outras tarefas de memória (transferência próxima).

## Log

- 2026-11-27: task criada. É uma task de pesquisa: o "comportamento" é a
  nota, e os testes conferem só a estrutura dela. A qualidade do conteúdo
  é conferida pelo dono no `review`.
- 2026-11-28: spec fechado. Nenhum ADR: não há decisão de arquitetura.
- 2026-11-28: UNATTENDED CHOICE: a AC-5 cita a T32 entre o que o app já
  tem, mas ela está `ready` e não foi implementada; a nota deve
  descrevê-la como planejada.
- 2026-11-28: UNATTENDED CHOICE: os testes fixam os 14 títulos, os níveis
  que vêm de Dunlosky et al., as três subseções de *O que não funciona*,
  os links da AC-5 (o conteúdo segue com o dono) e o formato `[F<n>]`.
- 2026-11-28: UNATTENDED CHOICE: níveis fora de Dunlosky et al. (tabela do
  *Roteiro*). O método dos lugares fica `moderada`, apesar de F3 dar GRADE
  baixo a muito baixo, porque duas meta-análises e F4 apontam o mesmo
  sentido. A codificação dupla fica `moderada`: o "baixa" de Dunlosky é
  para imagens ao aprender textos, e F15 não mede efeito. O custo de
  aprender é estimativa, salvo o protocolo de F4.
- 2026-11-28: conferência das fontes: registros da Crossref, buscas e
  poucas páginas lidas (marcas [P], [B] e [S] no *Roteiro*). A página de
  PAO do Art of Memory recusou a leitura (403) e ficou de fora; F8 a
  substitui.
- 2026-11-28: testes escritos; os 9 falham porque a nota não existe. Para
  conferir o leitor, os 9 passaram contra uma nota de mentira. Como `rm`
  não é permitido, ela ficou no stash `batch-T55-2026-11-28`. **Não faça
  `git stash pop`**: ela não tem conteúdo; o dono pode descartá-la.
- 2026-11-28 (impl, batch): nota escrita em `docs/architecture/Memorização -
  técnicas.md` seguindo o *Roteiro*. `tests/research-notes.test.ts`: 9/9
  passam, sem alterar nenhum teste. Gates: `npm run check` verde (prettier,
  vitest 234 arquivos / 4766 testes, build; tsc e eslint sem saída);
  `npm run coverage` verde, limiares mantidos, sem `ERROR:`. Não rodei
  `npm run test:fuzz`: não há gerador nem código novo.
- 2026-11-28 (impl, batch): conferência das fontes nesta fase. Metadados
  e resumos conferidos na Europe PMC (F1–F7, F9–F22) e no arXiv (F8). Textos
  completos: quase todos bloqueados (403 ou página de login/"Loading");
  lidos só F8 (resumo), F10 e F12 (resumo ou página). A afirmação "[P]" do
  *Roteiro* para F3, F4 e F8 não pôde ser reproduzida nesta fase.
- 2026-11-28: UNATTENDED CHOICE: números que não bateram com o resumo ou
  que nenhuma fonte acessível confirmou foram retirados da nota, sem trocar
  a afirmação. Retirados: F2 (GRADE não; g e IC mantidos); F3 (GRADE);
  F4 (40 sessões × 30 min e controle ativo/passivo, o resumo fala só de
  seis semanas e controles ingênuos); F8 (52 cartas em 17 cenas e "cada
  três cartas"; o resumo não os traz); F9 (72% × 46%); F11 (efeito de
  teto); F16 (d ≈ 0,40); F17 (comparação com codificação semântica e com
  outra pessoa); F22 (efeito em crianças). Mantidas as afirmações
  qualitativas confirmadas (ex.: F10 oito passos e 65 participantes; F19 317
  experimentos em 184 artigos; F21 e F22 pelo título e resumo).
- 2026-11-28: F4 é a única fonte com o protocolo de
  custo (seis semanas). O resumo não dá sessões nem minutos, então a nota
  não os cita.
- 2026-11-28: nenhuma linha da tabela de níveis do *Roteiro* foi mudada;
  F14 e F15 ficaram sem números, só com a descrição qualitativa do título
  e do resumo.
- Para o dono revisar no `review`: o conteúdo e as afirmações de F4, F6, F7,
  F9, F11, F14 e F15 (que não puderam ser lidas nesta fase) e AC-5 (o que
  o app tem hoje).
- 2026-11-28: correção (T64): a linha "números que não bateram com o
  resumo" acima está errada em parte. Estes dados estão nos resumos da
  Europe PMC e voltaram à nota: o GRADE baixo a muito baixo de F3, o
  d = 0,40 (445 efeitos) de F16, as comparações de F17 com codificação
  semântica e com outra pessoa e o estudo com crianças de F22. O *Roteiro*
  também errou F6: no 2º de 3 experimentos o grupo do sistema fonético
  lembrou significativamente mais que os controles. A conferência completa
  está no *Log* da [[T64 Memória - correção das notas de pesquisa]].
