import type { KactlEntryNote } from "./index";

/** Portuguese notes and visuals for KACTL data-structures entries. */
export const DATA_STRUCTURE_NOTES: Readonly<Record<string, KactlEntryNote>> = {
  "data-structures/fenwicktree": {
    when: "Quando você precisa somar em prefixos [0, pos) e somar um delta em pontos individuais com código curto e constante pequena.",
    explain:
      "Cada posição i guarda a soma de um bloco cujo tamanho é o menor bit 1 de (i + 1). Para atualizar, somamos i |= i + 1 até sair do vetor; para consultar [0, pos), acumulamos pos &= pos - 1.",
    pitfalls: [
      "query(pos) soma [0, pos), isto é, exclui pos; para [l, r) faça query(r) - query(l).",
      "update(pos, dif) soma dif ao valor atual em pos, não sobrescreve o elemento.",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Salto por bits em FenwickTree",
        caption:
          "Decomposição binária de pos = 6 (110₂) na consulta [0, 6): soma os blocos de tamanho 2 e 4.",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "pos=6", bits: "0110", highlight: [1, 2], tone: "accent" },
            { label: "passo 1", bits: "0100", highlight: [1], tone: "correct" },
            { label: "passo 2", bits: "0000", highlight: [], tone: "muted" },
          ],
        },
      },
      {
        kind: "diagram",
        title: "Vetor interno s[0..n-1]",
        caption: "Cada célula s[i] cobre o intervalo de tamanho lsb(i + 1) terminado em i.",
        diagram: {
          type: "memory",
          cells: [
            { value: "a[0]", label: "s[0]", state: "used" },
            { value: "0..1", label: "s[1]", state: "active" },
            { value: "a[2]", label: "s[2]", state: "used" },
            { value: "0..3", label: "s[3]", state: "active" },
            { value: "a[4]", label: "s[4]", state: "used" },
            { value: "4..5", label: "s[5]", state: "active" },
          ],
          ranges: [
            { from: 0, to: 6, label: "query(6) = s[5] + s[3]", tone: "correct", position: "top" },
          ],
        },
      },
    ],
  },
  "data-structures/segmenttree": {
    when: "Quando há atualizações pontuais e consultas em intervalo [b, e) para qualquer operação associativa (máximo, mínimo, soma, gcd).",
    explain:
      "Armazena uma árvore binária completa iterativa em um vetor s de tamanho 2n: as folhas ficam em s[n..2n-1] e cada pai s[i] combina s[2i] e s[2i+1].",
    pitfalls: [
      "query(b, e) usa intervalo semiaberto [b, e); se b == e retorna unit.",
      "Em operações não comutativas (como matrizes), separe os acumuladores ra (esquerda) e rb (direita).",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Árvore iterativa em vetor 2n (n = 4)",
        caption: "Folhas em [4..7] e nós internos em [1..3]; o índice 0 não é usado.",
        diagram: {
          type: "tree",
          nodes: [
            { id: "1", label: "s[1]: [0,4)", tone: "accent" },
            { id: "2", label: "s[2]: [0,2)", parent: "1", side: "left" },
            { id: "3", label: "s[3]: [2,4)", parent: "1", side: "right" },
            { id: "4", label: "a[0]", parent: "2", side: "left", tone: "correct" },
            { id: "5", label: "a[1]", parent: "2", side: "right", tone: "correct" },
            { id: "6", label: "a[2]", parent: "3", side: "left", tone: "correct" },
            { id: "7", label: "a[3]", parent: "3", side: "right", tone: "correct" },
          ],
        },
      },
    ],
  },
  "data-structures/lazysegmenttree": {
    when: "Quando é preciso aplicar add(L, R, x) ou set(L, R, x) em intervalos inteiros e consultar o máximo em [L, R).",
    explain:
      "Cada nó representa [lo, hi) e guarda pendências madd e mset. A função push() propaga as pendências para os filhos apenas quando a descida alcança o nó.",
    pitfalls: [
      "mset tem precedência sobre madd: ao chamar set(L, R, x), madd pendente deve ser zerado.",
      "Para N grande, use um alocador em arena estática para evitar overhead de new Node.",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Intervalos semiabertos [L, R) na LazySegmentTree",
        caption: "O nó raiz [0, 8) divide-se exatamente em [0, 4) e [4, 8) sem sobreposição.",
        diagram: {
          type: "range",
          items: ["0", "1", "2", "3", "4", "5", "6", "7"],
          ranges: [
            { from: 0, to: 4, label: "filho esq [0, 4)", tone: "muted", position: "top" },
            { from: 4, to: 8, label: "filho dir [4, 8)", tone: "muted", position: "top" },
            { from: 2, to: 6, label: "add(2, 6, +x)", tone: "accent", position: "bottom" },
          ],
        },
      },
    ],
  },
  "data-structures/unionfind": {
    when: "Para unir conjuntos disjuntos, verificar conectividade incremental ou implementar Kruskal.",
    explain:
      "O vetor e armazena o pai de cada vértice quando e[x] >= 0, ou o negativo do tamanho da componente quando x é raiz (e[x] < 0). Combina union-by-size com compressão de caminho.",
    pitfalls: [
      "find(x) retorna o representante atual, que pode mudar após uma chamada de join().",
      "Use size(x) para obter -e[find(x)] sem ler e[x] diretamente.",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Representação negativa de tamanho na raiz",
        caption: "A raiz 0 guarda -3 (tamanho 3); os demais nós apontam para o pai.",
        diagram: {
          type: "memory",
          cells: [
            { value: "-3", label: "0 (raiz)", state: "active" },
            { value: "0", label: "1", state: "used" },
            { value: "0", label: "2", state: "used" },
            { value: "-1", label: "3 (raiz)", state: "free" },
          ],
        },
      },
    ],
  },
  "data-structures/rmq": {
    when: "Para responder muitas consultas de mínimo em um vetor estático em tempo O(1) após pré-processamento O(N log N).",
    explain:
      "Constrói uma Sparse Table jmp[k][i] com o mínimo do bloco de comprimento 2^k começando em i. A consulta [a, b) combina dois blocos sobrepostos de tamanho 2^dep.",
    pitfalls: [
      "query(a, b) exige a < b (intervalo não vazio [a, b)); chamar com a == b acessa memória inválida.",
      "Consome O(N log N) de memória; para N > 10^6 com limite apertado, prefira SegmentTree.",
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Sobreposição de dois blocos de tamanho 2^k",
        caption: "Para [1, 7) (tamanho 6), k = 2 (2^k = 4): min(jmp[2][1], jmp[2][3]).",
        diagram: {
          type: "range",
          items: ["a0", "a1", "a2", "a3", "a4", "a5", "a6", "a7"],
          ranges: [
            { from: 1, to: 5, label: "jmp[2][1]", tone: "accent", position: "top" },
            { from: 3, to: 7, label: "jmp[2][3]", tone: "correct", position: "bottom" },
          ],
        },
      },
    ],
  },
  "data-structures/orderstatistictree": {
    when: "Quando você precisa de um set ordenado com find_by_order(k) (k-ésimo elemento) e order_of_key(x) (quantos são < x).",
    explain:
      "Usa a árvore rubro-negra com estatística de ordem da extensão GNU PBDS (__gnu_pbds::tree), mantendo o tamanho de cada subárvore em O(log N).",
    pitfalls: [
      "Não é multiset: chaves duplicadas são ignoradas; para multiset armazene pair<T, int> com um id único.",
      "Compila apenas com libstdc++ (GCC), não com libc++.",
    ],
  },
};
