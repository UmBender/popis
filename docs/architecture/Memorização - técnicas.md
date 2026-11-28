---
tags: [architecture, research]
status: proposed
tasks: ["[[T55 Memória - pesquisa de técnicas de memorização]]", "[[T56 Memória - pesquisa de métodos de prática]]", "[[T57 Memória - proposta de treinos]]"]
---

# Memorização - técnicas

Pesquisa de 2026-11-28 sobre quais técnicas de memorização funcionam, com
que evidência, para que tipo de material e com que custo de aprendizado.
Cada técnica abaixo vem com o nível de evidência, a fonte, o limite dela e
como poderia entrar no app. A pergunta de como praticar fica na
[[T56 Memória - pesquisa de métodos de prática]].

## O que o app tem hoje

- [[T24 Treino adaptativo]] (`done`): FSRS no Revisar, que agenda a
  próxima recuperação do que já foi respondido. Cobre a parte de
  espaçamento e de recuperação. Falta: nenhuma técnica de codificação;
  o app não ensina a montar um mnemônico.
- [[T32 Digitação - de memória]] (`ready`): **planejada, não existe no
  app**; nada em `src/` a implementa. Como planejada, digitaria um trecho
  de memória e compararia com o original. Falta: tudo, por enquanto.
- [[T20 Vim - Aprender do básico ao avançado]] (`done`): ajuda retirada
  aos poucos conforme a pessoa acerta. Cobre a retirada gradual da dica.
  Falta: qualquer mnemônico; o treino não se apoia em técnica de
  codificação.
- [[T46 Referência - C++ para CP]], [[T47 Referência - Python para CP]],
  [[T50 Referência - C++ avançado, GNU e pb_ds]] (`done`): material de
  consulta. Nenhuma das três notas descreve um modo que peça para recordar
  antes de mostrar a resposta. Falta: esse modo de recuperação.

## Técnicas

Os níveis de evidência seguem Dunlosky et al. (2013) onde a técnica está
lá, e as outras fontes desta nota onde não está. Os custos de aprender são
estimativas desta pesquisa, exceto o do método dos lugares, que tem um
protocolo de seis semanas em [F4].

### Método dos lugares

**Evidência:** moderada. Em 13 ensaios randomizados, a maioria em
universidades, o efeito médio foi g = 0,65 (IC 95% 0,45–0,85) [F2]. Uma
revisão sistemática com meta-análise mais recente acha d = 0,88 (IC 95%
0,47–1,25) para o recall serial imediato contra repetição [F3], mas
classifica a qualidade dessa evidência como baixa a muito baixa [F3],
principalmente pelo risco de viés alto. Um treino mnemônico de seis semanas
reorganizou as redes cerebrais de quem o fez, e a semelhança com o padrão
dos atletas de memória previu melhora até quatro meses depois [F4]. Estudos
com memorizadores excepcionais mostram que eles usavam uma estratégia
espacial de aprendizagem [F5].
**Limite:** o efeito foi medido com listas e recall imediato em laboratório,
e vários dos ensaios têm risco de viés alto [F2]. O nível fica moderada, e
não fraca, porque as duas meta-análises acham efeito médio a grande no
mesmo sentido; a qualidade baixa a muito baixa de [F3] impede que ele suba.
O resumo de [F4] fala de "treino mnemônico" de seis semanas e não informa o
número de sessões; que o treino era o método dos lugares, com 40 sessões de
30 min, foi visto só em resultado de busca [F4] (só busca).
**Material:** dígitos e números em sequência; listas ordenadas de itens.
**No app:** sequência sorteada de dígitos ou de itens de uma lista embutida,
com recall serial. O app não vê nem corrige o palácio que a pessoa montou;
corrige só a sequência lembrada.

### Sistema major

**Evidência:** fraca. Patton e Lantzy (1987) testaram o sistema fonético
com listas de números de dois, quatro e seis dígitos em três experimentos
[F6]. No primeiro, o grupo treinado não aprendeu melhor que os controles. No
segundo, com treino reforçado e mais tempo para o recall, lembrou
significativamente mais que os controles. No terceiro, em que as próprias
pessoas criaram as palavras-chave, lembrou significativamente menos [F6]. O
resultado depende das condições; esta nota não conclui que ele nunca
funciona nem que sempre funciona.
**Limite:** um estudo antigo sobre listas de números, com resultados opostos
entre os experimentos. O tempo para aprender a tabela número → consoantes
não foi medido nas fontes desta nota.
**Material:** dígitos e números (constantes, potências).
**No app:** número → consoantes e consoantes → número por uma tabela fixa.
O app sorteia um número, pede a palavra que a pessoa montou e confere pela
regra fixa de consoantes. A escolha das palavras fica com a pessoa e não é
avaliada.

### Sistema de pinos

**Evidência:** fraca. Bugelski, Kidd e Segmen (1968) acharam que, com uma
lista de dez palavras, usar pinos rimados com os números de um a dez deu
recall melhor que conhecer a rima sem usá-la [F7] (só busca). O resumo não
está na Crossref nem na Europe PMC; a descrição vem de fontes secundárias.
**Limite:** é um experimento antigo e pequeno, com dez palavras; não mostra
o efeito em listas longas.
**Material:** listas de itens que se recordam pela posição; dígitos ligados
a um pino.
**No app:** uma lista de itens com um pino fixo por número. O app sorteia
a posição, e a pessoa responde o item daquela posição; corrige a resposta
pela lista.

### PAO e sistemas de campeonato

**Evidência:** fraca. Não há ensaio controlado com esta técnica nas fontes
desta nota. O preprint de Schmidt et al. (2023) descreve a preparação e o
desempenho nos campeonatos de memória a partir do relato do coautor Nelson
Dellis, grande mestre do campeonato mundial [F8] (só busca). É relato de
prática, não evidência de eficácia.
**Limite:** material de campeonato e relato de coautor atleta. O resumo do
preprint, visto só em busca, não cita o PAO nem os detalhes do método
(cartas, cenas e palácio), que dependem do texto completo, não conferido. O
tempo para decorar o mapeamento e o palácio não foi medido nas fontes desta
nota.
**Material:** dígitos e cartas em sequências longas.
**No app:** treino da tabela da própria pessoa (código → pessoa, ação e
objeto). O app sorteia um código e confere a resposta contra a tabela que a
pessoa escreveu; o conteúdo vem dela.

### Método da palavra-chave

**Evidência:** fraca. Dunlosky et al. (2013) classificam o método da
palavra-chave como de utilidade baixa [F1]. No teste principal de Atkinson e
Raugh (1975), com 120 palavras russas, o método da palavra-chave foi muito
eficaz em todas as medidas, contra um controle livre [F9] (só busca). O
nível fica fraca por causa de [F1], que acrescenta que o método é difícil
de aplicar em alguns contextos e parece ajudar com poucos tipos de material
e em retenções curtas.
**Limite:** a palavra-chave e a imagem são escolhas da pessoa; o estudo de
1975 é favorável, mas a revisão de 2013 dá utilidade baixa.
**Material:** pares associados (palavra estrangeira ↔ tradução, termo ↔
definição).
**No app:** pares associados. O app confere o recall do par; a palavra-chave
e a imagem não são corrigíveis.

### Acrônimos e acrósticos

**Evidência:** fraca. Num procedimento de oito passos, com 65 participantes
(33 com acrônimo e 32 sem), o acrônimo ajudou a aprender a sequência [F10].
O efeito sobre interrupções só apareceu em alguns passos [F10]. Não há
fonte aqui sobre acrósticos em separado.
**Limite:** um estudo, com uma tarefa procedural. Os acrósticos não foram
estudados em separado nesta pesquisa.
**Material:** procedimentos com ordem obrigatória (passos de um comando ou
de um template).
**No app:** o app confere o recall da sequência, não o acrônimo em si, que é
criado pela pessoa.

### Histórias encadeadas

**Evidência:** fraca. Bower e Clark (1969) encadearam em histórias listas de
dez substantivos sem relação; o recall imediato ficou perto do teto nos dois
grupos, e no teste final, depois das doze listas, o grupo das histórias
lembrou mais [F11] (só busca).
**Limite:** é um experimento antigo com listas de dez palavras; não está
claro quanto disso se mantém com material longo.
**Material:** listas ordenadas de palavras.
**No app:** lista de itens com recall serial. A história é da pessoa; o app
confere a lista, não a história.

### Agrupamento (chunking)

**Evidência:** moderada. Cowan (2001) reúne dados de que a capacidade central
da memória de trabalho é de cerca de quatro agrupamentos [F12]. Gobet et al.
(2001) revisam os mecanismos de agrupamento e distinguem duas formas dele
[F13]. O nível é moderado porque o limite de capacidade está bem sustentado,
mas o ganho de treinar o agrupamento com dígitos é menos documentado nas
fontes desta nota.
**Limite:** o número de quatro é uma média, e a fronteira entre agrupamento
deliberado e automático não é clara nas fontes desta nota.
**Material:** dígitos e números em blocos (telefones, datas, constantes).
**No app:** dígitos em blocos de tamanho variável. O app sorteia o tamanho e
mede o acerto por bloco.

### Codificação elaborativa

**Evidência:** moderada. Dunlosky et al. (2013) dão utilidade moderada à
interrogação elaborativa, que pede o porquê de um fato [F1]. Craik e Tulving
(1975) induziram processamento de palavras em profundidades diferentes,
com perguntas sobre elas, e a análise semântica mais profunda deu memória
melhor [F14] (só busca).
**Limite:** "profundidade" não tem medida independente, e a noção é criticada
na literatura; essa crítica não foi conferida nesta revisão [F14].
**Material:** fatos que se explicam (por que um algoritmo tem certa
complexidade).
**No app:** pedir a justificativa não é corrigível por código; só o recall
posterior é.

### Codificação dupla

**Evidência:** moderada. Clark e Paivio (1991) apresentam a codificação
dupla, palavra e imagem, como quadro geral para a educação [F15] (só
busca). Dunlosky et
al. (2013) dão utilidade baixa a imagens para aprender textos [F1]. O nível
é moderado, e não forte, porque essa utilidade baixa é para textos, e [F15]
é uma revisão teórica sem tamanho de efeito.
**Limite:** [F15] é teórica, sem tamanho de efeito. [F1] mede imagens com
texto, não o par palavra-imagem que a pessoa cria.
**Material:** pares associados e fatos visuais (formas, diagramas).
**No app:** pedir a imagem não é corrigível; só o recall posterior é.

### Efeito de geração

**Evidência:** moderada. Na meta-análise de Bertsch et al. (2007), com 445
efeitos de 86 estudos, gerar a resposta foi melhor que só ler, com efeito
médio de 0,40, quase meio desvio-padrão [F16]; a variação entre tipos de
moderador foi grande.
**Limite:** o efeito vem de estudos com palavras e frases; o ganho em material
procedural não foi conferido nesta revisão.
**Material:** procedimentos e código (completar a linha que falta, o
resultado, a tecla).
**No app:** completar o que falta (resultado, linha de um template, tecla) em
vez de só ler. A resposta é corrigida por comparação.

### Efeito de autorreferência

**Evidência:** moderada. A meta-análise de Symons e Johnson (1997) confirma o
efeito de autorreferência na memória: relacionar o material consigo mesmo
lembra mais que a codificação semântica e que relacioná-lo a outra pessoa,
e a vantagem é menor contra outra pessoa do que contra a codificação
semântica [F17].
**Limite:** o efeito depende de relacionar o material com a própria pessoa,
e o app não controla isso.
**Material:** não se aplica.
**No app:** não se aplica: o código não gera nem corrige material pessoal.

### Efeito de teste

**Evidência:** forte. Dunlosky et al. (2013) dão utilidade alta à prática de
teste [F1]. Rowland (2014), em meta-análise, mostra que ser testado retém
mais que reestudar, com efeito maior para recordar do que para reconhecer
[F18].
**Limite:** os estudos comparam teste com reestudo; o efeito é maior quando a
tarefa exige recordar, não só reconhecer [F18]. Como praticar fica na
[[T56 Memória - pesquisa de métodos de prática]].
**Material:** pares, fatos estruturados, procedimentos, código e dígitos.
**No app:** recall com correção automática e agenda FSRS ([[T24 Treino
adaptativo]]).

### Espaçamento

**Evidência:** forte. Dunlosky et al. (2013) dão utilidade alta à prática
distribuída [F1]. Cepeda et al. (2006) sintetizam 317 experimentos, em 184
artigos, sobre prática distribuída no recall verbal [F19].
**Limite:** a síntese é de recall verbal; o intervalo ideal fica para a
[[T56 Memória - pesquisa de métodos de prática]] [F19].
**Material:** fatos, pares e código, em qualquer tipo de material.
**No app:** agenda de revisão com intervalos crescentes ([[T24 Treino
adaptativo]], FSRS).

## Comparação

| Técnica | Evidência | Custo de aprender | Material | Gerável |
|---------|-----------|-------------------|----------|---------|
| Método dos lugares | moderada | M | dígitos e listas ordenadas | parcial |
| Sistema major | fraca | L | dígitos | sim |
| Sistema de pinos | fraca | M | listas pela posição | sim |
| PAO e sistemas de campeonato | fraca | L | dígitos e cartas em sequência | parcial |
| Método da palavra-chave | fraca | M | pares associados | parcial |
| Acrônimos e acrósticos | fraca | S | procedimentos | parcial |
| Histórias encadeadas | fraca | S | listas ordenadas | parcial |
| Agrupamento (chunking) | moderada | S | dígitos | sim |
| Codificação elaborativa | moderada | S | fatos que se explicam | parcial |
| Codificação dupla | moderada | S | pares e fatos visuais | parcial |
| Efeito de geração | moderada | S | procedimentos e código | sim |
| Efeito de autorreferência | moderada | S | material pessoal | não |
| Efeito de teste | forte | S | todos | sim |
| Espaçamento | forte | S | todos | sim |

Para cada tipo de material, a técnica recomendada. A ligação entre a técnica
e o material é inferência desta pesquisa, salvo quando a fonte cita:

- **Dígitos e números:** agrupamento primeiro, por [F12] e [F13]; depois o
  método dos lugares para sequências longas, por [F2] e [F4].
- **Listas ordenadas e desordenadas:** método dos lugares ou história
  encadeada. A história tem só evidência fraca ([F11]).
- **Pares associados:** efeito de teste com espaçamento, por [F1], [F18] e
  [F19]. A palavra-chave tem evidência fraca ([F9]).
- **Procedimentos e código:** efeito de teste, por [F1] e [F18];
  espaçamento, por [F1] e [F19]; geração, por [F16]. Nenhuma das três
  fontes mede material procedural; a ligação é inferência desta pesquisa.
- **Fatos estruturados:** efeito de teste e espaçamento, por [F1] e [F19].

Pergunta 3 (quanto tempo até ajudar): só há número para o método dos lugares,
com seis semanas de treino no protocolo de [F4]. Os demais custos da tabela
são estimativas desta pesquisa, sem prazos.

Pergunta 4 (o que pode ser gerado e corrigido): o recall da resposta é
corrigível por código, como em efeito de teste, espaçamento, dígitos em
blocos e pares. O mnemônico em si (palácio, história, palavra-chave, imagem)
não é corrigível.

## O que não funciona

### Reler e grifar

Dunlosky et al. (2013) classificam reler e grifar como técnicas de baixa
utilidade [F1]. Por isso não entram como treino no app.

### Estilos de aprendizagem

Pashler et al. (2008) concluem que quase não há a evidência necessária para
validar o ensino por estilos de aprendizagem [F20]. As preferências existem;
nem toda versão da ideia foi testada.

### Treino de memória de trabalho

Melby-Lervåg, Redick e Hulme (2016) encontram ganho logo após o treino em
transferência intermediária (memória de trabalho verbal e visuoespacial),
sem evidência convincente de transferência distante contra controles
tratados [F21]. Sala e Gobet (2017), em três meta-análises sobre crianças
(xadrez, música e treino de memória de trabalho), acham efeitos de pequenos
a moderados, inversamente ligados à qualidade do desenho, e concluem que a
transferência distante é rara [F22]. O título fala em evidência contrária
à transferência distante, não em efeito negativo. O app não deve prometer
ganho de memória geral com n-back ou *span*.

Suplementos, sono e exercício estão fora do escopo desta pesquisa: aqui não
se afirma que não funcionam.

## Fontes

Conferidas em 2026-11-28 e de novo na
[[T64 Memória - correção das notas de pesquisa]], afirmação por afirmação,
contra os resumos da Europe PMC e da Crossref. Nenhum texto completo foi
lido. A marca `(só busca)` indica uma afirmação vista só em resultado de
busca, sem o resumo impresso; F7, F8, F9, F11, F14 e F15 estão nesse caso.
A tabela da conferência está no *Log* da T64. As chaves `[Fn]` valem só
dentro desta nota: a [F8] daqui não é a [F8] de [[Memorização - prática]].

- [F1] Dunlosky, Rawson, Marsh, Nathan e Willingham (2013). Improving Students' Learning With Effective Learning Techniques: Promising Directions From Cognitive and Educational Psychology. <https://doi.org/10.1177/1529100612453266>
- [F2] Twomey e Kroneisen (2021). The effectiveness of the loci method as a mnemonic device: Meta-analysis. <https://doi.org/10.1177/1747021821993457>
- [F3] Ondřej (2025). The method of loci in the context of psychological research: A systematic review and meta-analysis. <https://doi.org/10.1111/bjop.12799>
- [F4] Dresler et al. (2017). Mnemonic Training Reshapes Brain Networks to Support Superior Memory. <https://doi.org/10.1016/j.neuron.2017.02.003>
- [F5] Maguire, Valentine, Wilding e Kapur (2003). Routes to remembering: the brains behind superior memory. <https://doi.org/10.1038/nn988>
- [F6] Patton e Lantzy (1987). Testing the limits of the phonetic mnemonic system. <https://doi.org/10.1002/acp.2350010405>
- [F7] Bugelski, Kidd e Segmen (1968). Image as a mediator in one-trial paired-associate learning. <https://doi.org/10.1037/h0025280>
- [F8] Schmidt et al. (2023). Representational Tenets for Memory Athletics (preprint). <https://arxiv.org/abs/2303.11944>
- [F9] Atkinson e Raugh (1975). An application of the mnemonic keyword method to the acquisition of a Russian vocabulary. <https://doi.org/10.1037/0278-7393.1.2.126>
- [F10] Radović e Manzey (2019). The Impact of a Mnemonic Acronym on Learning and Performing a Procedural Task and Its Resilience Toward Interruptions. <https://doi.org/10.3389/fpsyg.2019.02522>
- [F11] Bower e Clark (1969). Narrative stories as mediators for serial learning. <https://doi.org/10.3758/BF03332778>
- [F12] Cowan (2001). The magical number 4 in short-term memory: A reconsideration of mental storage capacity. <https://doi.org/10.1017/S0140525X01003922>
- [F13] Gobet et al. (2001). Chunking mechanisms in human learning. <https://doi.org/10.1016/S1364-6613(00)01662-4>
- [F14] Craik e Tulving (1975). Depth of processing and the retention of words in episodic memory. <https://doi.org/10.1037/0096-3445.104.3.268>
- [F15] Clark e Paivio (1991). Dual coding theory and education. <https://doi.org/10.1007/BF01320076>
- [F16] Bertsch, Pesta, Wiscott e McDaniel (2007). The generation effect: A meta-analytic review. <https://doi.org/10.3758/BF03193441>
- [F17] Symons e Johnson (1997). The self-reference effect in memory: A meta-analysis. <https://doi.org/10.1037/0033-2909.121.3.371>
- [F18] Rowland (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. <https://doi.org/10.1037/a0037559>
- [F19] Cepeda, Pashler, Vul, Wixted e Rohrer (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. <https://doi.org/10.1037/0033-2909.132.3.354>
- [F20] Pashler, McDaniel, Rohrer e Bjork (2008). Learning Styles: Concepts and Evidence. <https://doi.org/10.1111/j.1539-6053.2009.01038.x>
- [F21] Melby-Lervåg, Redick e Hulme (2016). Working Memory Training Does Not Improve Performance on Measures of Intelligence or Other Measures of "Far Transfer". <https://doi.org/10.1177/1745691616635612>
- [F22] Sala e Gobet (2017). Does Far Transfer Exist? Negative Evidence From Chess, Music, and Working Memory Training. <https://doi.org/10.1177/0963721417712760>
