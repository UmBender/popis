---
tags: [architecture, research]
status: proposed
tasks: ["[[T55 Memória - pesquisa de técnicas de memorização]]", "[[T56 Memória - pesquisa de métodos de prática]]", "[[T57 Memória - proposta de treinos]]"]
---

# Memorização - prática

Pesquisa de 2026-11-28 sobre como treinar a memória: como montar a sessão,
como agendar as revisões, como medir a evolução e como subir a dificuldade,
com a fonte de cada escolha. A pergunta de quais técnicas usar para codificar
fica em [[Memorização - técnicas]]. FSRS, Elo e a regra dos 85% estão em
[[Métricas e evolução]] (métodos 6, 7 e 8) e não são repetidos aqui.

## O que o app tem hoje

- [[T24 Treino adaptativo]] (`done`): FSRS no Revisar, que agenda a próxima
  recuperação, e Elo para escolher a dificuldade. Cobre espaçamento e
  recuperação. Falta: não há treino de memória, só de cálculo, álgebra, lógica
  e visualização.
- [[T22 Registro detalhado do treino]] (`done`) e [[T23 Painel de evolução]]
  (`done`): guardam os dados de cada tentativa e mostram as curvas. Falta: a
  curva de memória (acerto por atraso) e o tempo de codificação, que não são
  medidos.
- [[T20 Vim - Aprender do básico ao avançado]] (`done`): ajuda retirada aos
  poucos conforme a pessoa acerta. Cobre a retirada gradual da dica. Falta:
  qualquer treino de recall.
- [[T32 Digitação - de memória]] (`ready`): **planejada, não existe no app**;
  nada em `src/` a implementa. Falta: tudo, por enquanto.
- Não há nenhuma pontuação de recall serial nem de pares associados. Técnicas
  de codificação estão em [[Memorização - técnicas]].

## Métodos

### Prática de recuperação

**Evidência:** efeito de teste: testar retém mais que reestudar [F2]; testar
é mais útil que reler [F3]. As formas são recall livre, recall com pista e
reconhecimento; testes iniciais de recordar dão efeito maior que os de
reconhecer [F2].

**Limite:** no teste de 5 min o reestudo ganhou [F1]; os estudos de [F1] usam
textos em prosa, não listas.

**Parâmetros:** 1 ou 3 testes iniciais e teste final após 5 min, 2 dias ou
1 semana [F1]. Preferir recall a reconhecimento [F2].

**No app:** mostrar, esconder, pedir o recall digitado e corrigir por
comparação. Reconhecimento (múltipla escolha) só como degrau fácil
(inferência desta pesquisa).

### Espaçamento e curva de esquecimento

**Evidência:** Ebbinghaus, replicado por [F6]; [F4] e [F5] sobre prática
distribuída; agendamento expandido contra uniforme em [F7] e [F8].

**Limite:** [F6] é um só sujeito; [F4] e [F5] são recall verbal de fatos e
palavras; expandido contra uniforme não tem diferença geral [F8].

**Parâmetros:** intervalo ótimo de cerca de 20–40% de um atraso de 1 semana
a cerca de 5–10% de um atraso de 1 ano [F5]; curva medida de 20 min a 31 dias
[F6].

**No app:** o FSRS da T24 já decide o intervalo (método 8 de
[[Métricas e evolução]]). Não criar uma segunda agenda nem forçar intervalos
expandidos fixos. Isso é recomendação desta pesquisa.

### Intercalação

**Evidência:** método 9 de [[Métricas e evolução]]; na metanálise de [F9], o
efeito geral é moderado.

**Limite:** efeito mais forte em material visual (pinturas); textos
expositivos e palavras pedem cautela [F9].

**Parâmetros:** 59 estudos, g = 0,42 [F9]; quantos itens alternar é
(estimativa).

**No app:** bloco por padrão para material de palavras; comparar pelo ganho da
própria pessoa.

### Feedback

**Evidência:** mostrar a resposta correta ajuda; feedback só de certo ou
errado não foi melhor que nenhum feedback [F10]; em múltipla escolha, o
feedback aumentou o efeito positivo do teste e reduziu o negativo [F11];
feedback atrasado superou o imediato num teste adiado [F12].

**Limite:** material específico (pares de vocabulário, textos com múltipla
escolha). A literatura sobre o momento do feedback é mista; esta é uma
ressalva desta pesquisa.

**Parâmetros:** em [F12], atraso de 10 min; mostrar a resposta correta em
todo item errado.

**No app:** correção ao fim do bloco (feedback atrasado de segundos, não o de
[F12]), sempre com a resposta correta e a posição do erro.

### Protocolos de campeonato

**Evidência:** é descrição de regras e prática, **não** evidência de eficácia.
O formato clássico é um decatlo (dígitos decimais, binários e falados, cartas,
palavras, imagens, nomes e datas históricas) [F13]. A memorização vai de 5 a
60 min, com recall duas a três vezes mais longo [F14]. O Memory League tem seis
disciplinas digitais (dígitos, cartas, palavras, imagens, nomes e nomes
internacionais), com até 1 min de memorização e 4 min de recall [F13]. A folha
de números do regulamento IAM de 2019 tem 40 dígitos por linha; binários e
nomes têm versões de 5 e 15 min; no regulamento IAM as palavras são
memorizadas de cima para baixo [F15].

**Limite:** pontuação. Os campeonatos pontuam por linha ou por item. As fontes
consultadas divergem ou ficaram ilegíveis, e esta pesquisa **não** reproduz as
fórmulas oficiais. Não há valores de pontos aqui. O regulamento do Memory
League sem ano ficou de fora.

**Parâmetros:** memorização de 5 e 15 min (binários e nomes, [F15]) e até 60
min [F14]; no Memory League, 1 min de memorização e 4 min de recall [F13];
folha de 40 dígitos por linha [F15].

**No app:** o que é gerável por código: sim para dígitos decimais e binários,
cartas, palavras (com lista embutida) e datas inventadas. Nomes, rostos e
imagens abstratas pedem um acervo, e dígitos falados pedem áudio (inferência
desta pesquisa). Rodada curta no formato do Memory League (inferência).

### Prática deliberada aplicada à memória

**Evidência:** S.F., de 7 para 79 dígitos com mais de 230 h de prática [F17];
memória de trabalho de longo prazo, que guarda informação na memória de longo
prazo em quem tem perícia [F18]; o ganho de S.F. ficou nos dígitos, com o
span de letras em cerca de 7 [F19]; memorizadores superiores não se explicavam
por inteligência nem por estrutura do cérebro, e usavam estratégia espacial
[F20]; seis semanas de treino diário online no método dos lugares, com 51
adultos em três grupos, melhoraram a memória, ao contrário do treino de
memória de trabalho e do grupo sem treino, e o ganho durava cerca de quatro
meses [F21].

**Limite:** [F17] é um caso; [F20] é observacional; [F21] tem amostra pequena
e não mostra transferência para capacidades gerais. Ver o método 10 de
[[Métricas e evolução]].

**Parâmetros:** mais de 230 h [F17]; seis semanas diárias [F21].

**No app:** meta por rodada, feedback e foco no ponto fraco; sem promessa de
chegar a marcas de atleta.

### Treino de memória de trabalho e transferência

**Evidência:** em 23 estudos, ganho de curto prazo em memória de trabalho,
sem generalização para capacidade verbal, decodificação de palavras ou
aritmética [F22]; ganho próximo sem evidência convincente de transferência
distante contra controles ativos [F23]; em crianças e adolescentes, efeitos de
pequenos a moderados, que diminuem com o rigor do desenho [F24]; em n-back, 33
ensaios randomizados controlados e 203 efeitos: transferência média para
n-back não treinado, pequena para inteligência fluida e controle cognitivo
[F25]. A capacidade da memória de trabalho em agrupamentos é de uns quatro
itens [F29].

**Limite:** as populações e as tarefas variam; "pequena" não é zero [F25].

**Parâmetros:** 23 estudos [F22]; 33 ensaios e 203 efeitos [F25]; em crianças
e adolescentes, efeitos de pequenos a moderados [F24].

**No app:** n-back e *span* adaptativo, se existirem, são treino **da própria
tarefa**, sem promessa.

## Parâmetros de sessão

Os valores abaixo são o ponto de partida desta pesquisa. A coluna *Fonte*
diz de onde vem cada número ou a regra adotada.

| Parâmetro | Valor recomendado | Fonte |
|-----------|-------------------|-------|
| Duração da rodada | até 5 min (estimativa) | [F13] |
| Tempo de estudo | até 60 s por bloco | [F13] |
| Atraso até o recall | 0 s no treino; repetir o teste após 2 dias (estimativa) | [F1] [F5] |
| Número inicial de itens | 4 | [F29] |
| Passo de aumento | 1 item (estimativa) | [F17] |
| Critério de subir ou descer | alvo de cerca de 85% de acerto | [[Métricas e evolução]] |

A fonte da coluna é o **ponto de partida** e não prova o valor exato. [F13]
dá os tempos do Memory League (1 min e 4 min), não a duração ótima de treino.
[F29] é a capacidade da memória de trabalho em agrupamentos, não um protocolo.
[F17] é o caso em que o span cresceu com a prática; o passo de 1 item é
(estimativa). O alvo de 85% vem com a ressalva do método 7 de
[[Métricas e evolução]]. O feedback vai ao fim do bloco, com a resposta correta
([F10] [F12]).

## Medida

Pontuações puras e determinísticas: a mesma entrada dá sempre o mesmo número.
A revisão dos testes de *span* sobre administração e pontuação é [F26]. A
pontuação por posição (crédito parcial) é o padrão atual, e é frágil a
deslocamentos; a distância de edição dá resultados próximos sem essa
fragilidade [F27].

Para medir sem ruído, medir:

- o *span* (maior tamanho recordado sem erro);
- o acerto por posição;
- o recall livre (a ordem não conta) contra o serial;
- o tempo de codificação (do início da exibição até a pessoa pedir o recall);
- a curva de esquecimento (acerto por atraso) [F6].

Definições em pseudocódigo (sem código em `src/`). A entrada é `mostrado` e
`digitado`, duas listas de itens (um dígito ou uma palavra). Os itens são
comparados por igualdade exata; o app normaliza antes (aparar espaços,
minúsculas). Nas tabelas, itens são separados por espaço; `?` marca uma posição
que a pessoa deixou em branco (nunca é igual a um item mostrado); `(vazio)` é
resposta sem itens. `n` é o tamanho de `mostrado`.

```text
posicao(mostrado, digitado)
  = número de índices i menores que min(n, |digitado|)
    com digitado[i] == mostrado[i]                    (de 0 a n)
    Itens a mais não descontam.

prefixo(mostrado, digitado)
  = tamanho do maior prefixo comum                    (de 0 a n)

edicao(mostrado, digitado)
  = max(0, n − d), onde d é a distância de Levenshtein
    entre as listas (inserir, apagar e substituir custam 1;
    troca de vizinhos custa 2)                        (de 0 a n)

pares(mostrado, respostas)
  = número de pistas mostradas cuja última resposta é igual ao alvo
    (pista sem resposta vale 0; resposta a pista não mostrada é
    ignorada; a ordem das respostas não importa)
```

Uso, recomendação desta pesquisa: posição para material com lugar fixo;
prefixo para medir *span* e a regra de campeonato de "até o primeiro erro"
(sem afirmar que é a regra oficial); edição quando um item omitido ou inserido
não deve zerar o resto [F27]; pares para pares associados. Mostrar a razão
`pontos / n` é opcional.

### Recall serial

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

### Pares associados

| Pares mostrados | Respostas | Acertos |
|-----------------|-----------|---------|
| gato=cat; sol=sun; mar=sea | mar=sea; gato=cat; sol=sun | 3 |
| gato=cat; sol=sun; mar=sea | gato=sun; sol=cat; mar=sea | 1 |
| gato=cat; sol=sun; mar=sea | gato=cat | 1 |
| gato=cat; sol=sun; mar=sea | (vazio) | 0 |
| gato=cat; sol=sun; mar=sea | gato=cat; lua=moon | 1 |
| gato=cat; sol=sun; mar=sea | gato=dog; gato=cat | 1 |
| gato=cat; sol=sun; mar=sea | gato=cat; gato=dog | 0 |

## Limites honestos

- o app **não** promete melhora de inteligência, atenção ou "memória em geral"
  [F22] [F23] [F24] [F25];
- o ganho esperado é no material e na tarefa treinados: os dígitos de S.F. não
  passaram para letras [F19]; transferência próxima (outras tarefas parecidas)
  pode aparecer [F25], a distante não tem evidência convincente [F23];
- as fontes não foram lidas na íntegra; parte dos parâmetros é estimativa;
- como falar disso, no espírito do método 10 de [[Métricas e evolução]]:
  "treinar X deve ajudar em X", nunca "vai melhorar sua memória" nem "+Y%";
  mostrar o ganho medido da própria pessoa, na própria tarefa.

## Fontes

Marca de conferência: todas as fontes são **[S]**: URL, dados e afirmação
vistos em resultado de busca em 2026-11-28, sem leitura do texto completo.
F23 e F29 também se apoiam no que a T55 conferiu no mesmo lote. Muitas editoras
recusam a leitura automática, e a conferência não insistiu nisso.

- [F1] Roediger e Karpicke (2006). *Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention*. <https://pubmed.ncbi.nlm.nih.gov/16507066/>. Sustenta: em dois experimentos com textos em prosa, 1 ou 3 testes de recall livre sem feedback contra reestudo; no teste de 5 min o reestudo foi melhor; aos 2 dias e 1 semana, o teste reteve bem mais.
- [F2] Rowland (2014). *The effect of testing versus restudy on retention: A meta-analytic review of the testing effect*. <https://doi.org/10.1037/a0037559>. Sustenta: meta-análise em que testar retém mais que reestudar; testes iniciais de recordar dão efeito maior que os de reconhecer.
- [F3] Dunlosky, Rawson, Marsh, Nathan e Willingham (2013). *Improving Students' Learning With Effective Learning Techniques*. <https://doi.org/10.1177/1529100612453266>. Sustenta: teste prático e prática distribuída têm utilidade alta; reler tem utilidade baixa.
- [F4] Cepeda, Pashler, Vul, Wixted e Rohrer (2006). *Distributed practice in verbal recall tasks: A review and quantitative synthesis*. <https://pubmed.ncbi.nlm.nih.gov/16719566/>. Sustenta: 839 medidas em 317 experimentos de 184 artigos; o intervalo entre estudos e o atraso do teste agem juntos, e o melhor intervalo cresce com o atraso.
- [F5] Cepeda, Vul, Rohrer, Wixted e Pashler (2008). *Spacing effects in learning: a temporal ridgeline of optimal retention*. <https://pubmed.ncbi.nlm.nih.gov/19076480/>. Sustenta: mais de 1.350 pessoas aprenderam fatos, com intervalos de até 3,5 meses e teste até 1 ano; o desempenho sobe e depois cai com o intervalo; o melhor intervalo vai de cerca de 20–40% de um atraso de 1 semana a 5–10% de um de 1 ano.
- [F6] Murre e Dros (2015). *Replication and Analysis of Ebbinghaus' Forgetting Curve*. <https://pmc.ncbi.nlm.nih.gov/articles/PMC4492928>. Sustenta: replicação com o método de economia, um sujeito, intervalos de 20 min a 31 dias, resultado próximo do de Ebbinghaus (1880s), com provável salto na marca de 24 h.
- [F7] Karpicke e Roediger (2007). *Expanding retrieval practice promotes short-term retention, but equally spaced retrieval enhances long-term retention*. <https://profiles.wustl.edu/en/publications/expanding-retrieval-practice-promotes-short-term-retention-but-eq/>. Sustenta: com pares de vocabulário, o agendamento expandido foi melhor aos 10 min e o uniforme no longo prazo; os autores apontam o atraso da primeira recuperação como o fator.
- [F8] Latimier, Peyre e Ramus (2021). *A Meta-Analytic Review of the Benefit of Spacing out Retrieval Practice Episodes on Retention*. <https://link.springer.com/10.1007/s10648-020-09572-8>. Sustenta: 29 estudos; recuperação espaçada contra massada, g = 0,74; expandido contra uniforme sem diferença significativa (g = 0,034); o número de exposições ajuda a explicar as diferenças entre estudos.
- [F9] Brunmair e Richter (2019). *Similarity matters: A meta-analysis of interleaved learning and its moderators*. <https://pubmed.ncbi.nlm.nih.gov/31556629/>. Sustenta: 59 estudos; efeito geral moderado da intercalação (g = 0,42); mais forte em pinturas; textos expositivos e palavras pedem cautela.
- [F10] Pashler, Cepeda, Wixted e Rohrer (2005). *When does feedback facilitate learning of words?* <https://www.yorku.ca/ncepeda/publications/PCWR2005.html>. Sustenta: em pares de vocabulário estrangeiro, feedback só de certo/errado não foi melhor que nenhum; mostrar a resposta correta ajudou.
- [F11] Butler e Roediger (2008). *Feedback enhances the positive effects and reduces the negative effects of multiple-choice testing*. <https://pubmed.ncbi.nlm.nih.gov/18491500/>. Sustenta: o título; estudo de textos com teste de múltipla escolha e feedback imediato, atrasado ou nenhum.
- [F12] Butler, Karpicke e Roediger (2007). *The effect of type and timing of feedback on learning from multiple-choice tests*. <https://learninglab.psych.purdue.edu/downloads/2007/2007_Butler_Karpicke_Roediger_JEPA.pdf>. Sustenta: feedback após uma tarefa distratora de 10 min deu melhor teste adiado de recall com pista que o imediato; responder até acertar foi equivalente ao feedback comum.
- [F13] Wiederhold (2025). *An introduction to memory competitions, records and techniques* (preprint). <https://arxiv.org/abs/2504.06747>. Sustenta: o formato clássico é um decatlo (dígitos decimais, binários e falados, cartas, palavras, imagens, nomes e datas históricas) desde o primeiro mundial, de 1991; o Memory League condensa em seis disciplinas digitais, com no máximo 1 min de memorização e 4 min de recall, em duelos.
- [F14] Wiederhold (2025). *The speed of information processing at memory competitions* (preprint). <https://www.biorxiv.org/content/10.1101/2025.03.31.646314v2.full.pdf>. Sustenta: memorização de 5 a 60 min, com recall duas a três vezes mais longo.
- [F15] International Association of Memory (2019). *IAM Rulebook*. <https://www.iam-memory.org/wp-content/uploads/2019/11/IAM_Rulebook_Nov2019.pdf>. Material de campeonato; pode ter sido substituído. Sustenta: folhas de números com 40 dígitos por linha; binários e nomes e rostos com versões de 5 e 15 min de memorização; palavras memorizadas de cima para baixo.
- [F17] Ericsson, Chase e Faloon (1980). *Acquisition of a Memory Skill*. <https://www.science.org/doi/10.1126/science.7375930>. Sustenta: um sujeito, após mais de 230 h de prática no laboratório, foi de 7 para 79 dígitos de span.
- [F18] Ericsson e Kintsch (1995). *Long-term working memory*. <https://doi.org/10.1037/0033-295x.102.2.211>. Sustenta: o desempenho de especialistas pede que a memória de longo prazo funcione como parte da memória de trabalho. Há crítica à teoria (Gobet, 2000), não listada como fonte.
- [F19] Norris, Hall e Gathercole (2019). *Can short-term memory be trained?* <https://link.springer.com/article/10.3758/s13421-019-00901-z>. Sustenta: os ganhos de S.F. ficaram restritos a sequências de dígitos; o span de letras ficou em sete durante o treino.
- [F20] Maguire, Valentine, Wilding e Kapur (2003). *Routes to remembering: the brains behind superior memory*. <https://pubmed.ncbi.nlm.nih.gov/12483214/>. Sustenta: a vantagem não vinha de inteligência maior nem de estrutura cerebral incomum; usavam uma estratégia espacial. Não cite o tamanho da amostra.
- [F21] Dresler et al. (2017). *Mnemonic Training Reshapes Brain Networks to Support Superior Memory*. <https://pmc.ncbi.nlm.nih.gov/articles/PMC5439266>. Sustenta: 51 adultos sem treino em três grupos (método dos lugares, memória de trabalho, sem treino); seis semanas de sessões diárias online; só o método dos lugares mostrou ganho de memória, ainda presente cerca de quatro meses depois.
- [F22] Melby-Lervåg e Hulme (2013). *Is working memory training effective? A meta-analytic review*. <https://pubmed.ncbi.nlm.nih.gov/22612437/>. Sustenta: 23 estudos; ganho de curto prazo em memória de trabalho; sem evidência de generalização para capacidade verbal, decodificação de palavras ou aritmética; vários estudos com desenho fraco.
- [F23] Melby-Lervåg, Redick e Hulme (2016). *Working Memory Training Does Not Improve Performance on Measures of Intelligence or Other Measures of "Far Transfer"*. <https://doi.org/10.1177/1745691616635612>. Sustenta: o título; sem evidência convincente de ganho cognitivo geral.
- [F24] Sala e Gobet (2017). *Does Far Transfer Exist? Negative Evidence From Chess, Music, and Working Memory Training*. <https://journals.sagepub.com/doi/10.1177/0963721417712760>. Sustenta: três meta-análises com crianças e jovens adolescentes; efeitos de pequenos a moderados, menores com desenho melhor; transferência distante é rara.
- [F25] Soveri, Antfolk, Karlsson, Salo e Laine (2017). *Working memory training revisited: A multi-level meta-analysis of n-back training studies*. <https://doi.org/10.3758/s13423-016-1217-0>. Sustenta: adultos saudáveis, 203 efeitos de 33 ensaios randomizados controlados; transferência média para n-back não treinado, pequena para inteligência fluida e controle cognitivo.
- [F26] Conway, Kane, Bunting, Hambrick, Wilhelm e Engle (2005). *Working memory span tasks: A methodological review and user's guide*. <https://doi.org/10.3758/BF03196772>. Sustenta: revisão metodológica de três tarefas de span complexo (contagem, operação, leitura), com administração e pontuação. Não cite regras de pontuação dela.
- [F27] Gonthier (2022). *An easy way to improve scoring of memory span tasks: The edit distance, beyond "correct recall in the correct serial position"*. <https://www.pubmed.gov/35882750/>. Sustenta: o crédito parcial (acertos na posição serial correta) é o padrão atual; ex.: para ABCDE, "ABCD" vale 4 e "BCDE" vale 0; a distância de edição dá resultados próximos sem essa vulnerabilidade a deslocamentos, com propriedades psicométricas iguais ou melhores em dois conjuntos de dados (N = 1093 e N = 758).
- [F29] Cowan (2001). *The magical number 4 in short-term memory: A reconsideration of mental storage capacity*. <https://doi.org/10.1017/S0140525X01003922>. Sustenta: o limite central de capacidade é, em média, de uns quatro agrupamentos.
