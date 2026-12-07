import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python performance section. */
export const PERF_META: SectionMeta = {
  summary: "Como evitar TLE e MLE em Python 3.9 e PyPy3 reduzindo alocações e acessos globais.",
  intro:
    "Em juízes online, o mesmo algoritmo em Python pode passar com folga ou tomar TLE conforme o interpretador e a estrutura de memória. O JIT do PyPy3 acelera laços homogêneos em função local (`def main()`), mas penaliza listas heterogêneas, alocação excessiva de tuplas e matrizes de listas. Já no CPython, operações em C (`join`, `sum`, list comprehensions) e `array` costumam dominar.",
  comparison: {
    caption: "Escolhas de desempenho entre CPython e PyPy3",
    head: ["Cenário", "Alternativa lenta", "Alternativa rápida", "Ganho principal"],
    rows: [
      [
        "Laços numéricos",
        "Código no escopo global",
        "Laços dentro de def main() no PyPy3",
        "Acesso local (LOAD_FAST) + JIT",
      ],
      [
        "Grade n × m",
        "[[0] * m for _ in range(n)]",
        "[0] * (n * m) com g[i * m + j]",
        "Menos indireção e metade da RAM",
      ],
      ["Montar string", "s += pedaco em laço", '"".join(partes)', "Evita O(n^2) cópias"],
      [
        "Chaves em heap/BFS",
        "Tuplas (dist, u)",
        "Inteiro empacotado (dist << B) | u",
        "Zero alocação de tuplas",
      ],
    ],
  },
};

/** Section 2: performance in PyPy3 vs CPython. */
export const PERF: readonly EntryDraft[] = [
  {
    id: "pypy_vs_cpython",
    title: "PyPy contra CPython",
    signature: "PyPy3 (JIT): laços ~5-15x mais rápidos; CPython: menos memória e C nativo",
    complexity: "laços simples em PyPy aguentam ~5·10^7 iterações/s",
    example: p`n = 1000
s = 0
for i in range(n):
    s += i * i
print(s)`,
    pitfalls: [
      "O PyPy acelera laços numéricos com tipos homogêneos, mas gasta mais memória e demora ~50 ms para aquecer.",
      "Evite misturar int e None na mesma lista no PyPy, porque perde a lista especializada de inteiros.",
      "Para muita recursão ou muitas strings/regex pesadas, o CPython às vezes ganha ou usa menos RAM.",
    ],
    tags: ["pypy", "cpython", "jit", "velocidade", "tle", "memória"],
    link: `${REF}glossary.html#term-CPython`,
    when: "Consulte na hora de escolher o interpretador no envio: laços puros ou bibliotecas nativas.",
    examples: [
      {
        title: "Crivo em laços puros",
        code: c`n = 200000
primo = bytearray([1]) * n
primo[0] = primo[1] = 0
i = 2
while i * i < n:
    if primo[i]:
        for j in range(i * i, n, i):
            primo[j] = 0
    i += 1
print(sum(primo))`,
      },
    ],
    explain:
      "O resultado é igual nos dois interpretadores: 17984 primos abaixo de 200000. A diferença está no tempo, porque o JIT do PyPy compila o laço interno, enquanto o CPython interpreta cada volta.",
  },
  {
    id: "local_scope_main",
    title: "Laço em função local (def main)",
    signature: "def main(): ...  # LOAD_FAST em vez de LOAD_GLOBAL",
    complexity: "reduz constante dos laços em ~20-40%",
    example: p`def main():
    total = 0
    for i in range(1, 101):
        total += i
    print(total)
main()`,
    pitfalls: [
      "Variáveis no escopo global viram buscas em dicionário a cada iteração, enquanto locais usam índice fixo.",
      "Coloque sempre a solução dentro de def main() e chame main() no fim.",
    ],
    tags: ["main", "escopo local", "global", "otimização", "load_fast"],
    link: `${REF}reference/executionmodel.html#resolution-of-names`,
    when: "Use em toda solução em Python com laços pesados.",
    examples: [
      {
        title: "Solução inteira dentro de main",
        code: c`import sys

def main():
    n = int(sys.stdin.readline())
    a, b, mod = 0, 1, 10 ** 9 + 7
    for _ in range(n):
        a, b = b, (a + b) % mod
    print(a)

if __name__ == "__main__":
    main()`,
        input: "90\n",
      },
    ],
    explain:
      "Dentro de uma função os nomes são variáveis locais, acessadas por índice, e o laço fica bem mais rápido que no nível do módulo. A resposta é o 90º Fibonacci módulo 10^9 + 7.",
  },
  {
    id: "avoid_str_plus",
    title: "Evitar += em string",
    signature: p`parts = []; parts.append(x); "".join(parts)`,
    complexity: "O(total) com join, até O(n²) com += em laço",
    example: p`parts = []
for i in range(5):
    parts.append(chr(ord("a") + i))
print("".join(parts))`,
    pitfalls: [
      "str é imutável, então s += c num laço pode copiar tudo a cada passo, principalmente no PyPy.",
      "Acumule pedaços numa lista e junte uma única vez com ''.join(parts).",
    ],
    tags: ["concatenar", "string", "join", "quadrático", "tle"],
    pair: "cpp/string_append",
    link: `${REF}library/stdtypes.html#str.join`,
    when: "Use quando uma string é construída aos poucos num laço grande.",
    examples: [
      {
        title: "Codificar corridas de caracteres",
        code: c`s = "aaabccccd"
partes = []
i = 0
while i < len(s):
    j = i
    while j < len(s) and s[j] == s[i]:
        j += 1
    partes.append(f"{s[i]}{j - i}")
    i = j
print("".join(partes), len(partes))`,
      },
    ],
    explain:
      "Os pedaços vão para uma lista e são unidos uma única vez, em tempo linear. Com += a cada passo, a string poderia ser copiada várias vezes, em especial no PyPy.",
  },
  {
    id: "preallocate_list",
    title: "Pré-alocar lista",
    signature: "a = [0] * n",
    complexity: "O(n) em C, sem realocações",
    example: p`n = 5
dp = [0] * n
dp[0] = 1
for i in range(1, n):
    dp[i] = dp[i - 1] * 2
print(dp)`,
    pitfalls: [
      "[0] * n só é seguro para valores imutáveis (int, float, str, None), nunca para listas ou dicts.",
      "Usar -1 como sentinela no lugar de None mantém a lista de inteiros compacta no PyPy.",
    ],
    tags: ["lista", "inicializar", "pré-alocar", "dp", "preencher"],
    pair: "cpp/fill",
    link: `${REF}library/stdtypes.html#common-sequence-operations`,
    when: "Use quando o tamanho final é conhecido, como numa tabela de DP.",
    examples: [
      {
        title: "Troco mínimo",
        code: c`moedas, alvo = [1, 5, 11], 15
INF = 10 ** 9
dp = [INF] * (alvo + 1)
dp[0] = 0
for v in range(1, alvo + 1):
    for m in moedas:
        if m <= v and dp[v - m] + 1 < dp[v]:
            dp[v] = dp[v - m] + 1
print(dp[alvo], dp[10], dp[11])`,
      },
    ],
    explain:
      "A lista é criada no tamanho certo com um valor infinito e preenchida por índice, sem append. Para 15 bastam 3 moedas de 5, enquanto o guloso pegaria 11 e quatro de 1.",
  },
  {
    id: "array_module",
    title: "array.array (compacto)",
    signature: "from array import array;  a = array('i', [0]) * n",
    complexity: "4 bytes por int ('i') ou 8 bytes ('q')",
    example: p`from array import array
a = array("i", [10, 20, 30])
a.append(40)
print(a.itemsize, list(a))`,
    pitfalls: [
      "Usa muito menos memória que list quando você precisa guardar milhões de inteiros de 32 ou 64 bits.",
      "Overflow de 32 bits em array('i') lança OverflowError, então use 'q' para 64 bits com sinal.",
    ],
    tags: ["array", "memória", "mle", "compacto", "int32"],
    link: `${REF}library/array.html#array.array`,
    when: "Use quando há milhões de inteiros do mesmo tipo e a memória aperta.",
    examples: [
      {
        title: "Contagem compacta",
        code: c`from array import array

freq = array("l", [0]) * 10
x = 1
for _ in range(1000):
    x = (x * 7 + 3) % 1009
    freq[x % 10] += 1
print(sum(freq), len(freq))
b = array("b", [127])
try:
    b[0] = 128
except OverflowError:
    print("estourou")`,
      },
    ],
    explain:
      "O array guarda os números crus, sem um objeto por elemento. O tipo é fixo: um byte com sinal vai até 127, e passar disso levanta OverflowError.",
  },
  {
    id: "flat_list_2d",
    title: "Lista plana no lugar de 2D",
    signature: "g = [0] * (n * m);  g[i * m + j]",
    complexity: "O(n · m) com muito menos memória e melhor cache",
    example: p`n, m = 2, 3
g = [0] * (n * m)
g[1 * m + 2] = 7
print(g[5], len(g))`,
    pitfalls: [
      "Uma matriz n x m de listas cria n listas separadas e dobra o custo de acesso em DP 2D no PyPy.",
      "Em grids grandes (10^6 células), uma lista plana economiza dezenas de megabytes e evita MLE.",
    ],
    tags: ["matriz", "grid", "2d", "lista plana", "dp", "mle"],
    pair: "cpp/vector_2d",
    link: `${REF}library/stdtypes.html#lists`,
    when: "Use para grades grandes, em que uma lista de listas custa caro em memória e acesso.",
    examples: [
      {
        title: "BFS numa grade achatada",
        code: c`n, m = 3, 4
g = "..#." ".##." "...."
dist = [-1] * (n * m)
dist[0] = 0
fila = [0]
for u in fila:
    i, j = divmod(u, m)
    for a, b in ((i - 1, j), (i + 1, j), (i, j - 1), (i, j + 1)):
        v = a * m + b
        if 0 <= a < n and 0 <= b < m and g[v] == "." and dist[v] < 0:
            dist[v] = dist[u] + 1
            fila.append(v)
print(dist[3], dist[n * m - 1])`,
        explain:
          "Transformar (i, j) no índice único `i * m + j` permite guardar toda a grade em um único vetor contíguo de inteiros.",
        annotations: [
          {
            code: "i, j = divmod(u, m)",
            note: "Recupera linha e coluna a partir do índice plano.",
          },
          { code: "v = a * m + b", note: "Mapeia a célula vizinha (a, b) para o vetor 1D." },
        ],
      },
    ],
    visuals: [
      {
        kind: "diagram",
        title: "Mapeamento de matriz 2×3 para lista plana",
        caption: "Cada linha de tamanho m=3 ocupa um bloco contíguo em g[i * m + j].",
        diagram: {
          type: "memory",
          cells: [
            { value: "(0,0)", label: "idx 0", state: "used" },
            { value: "(0,1)", label: "idx 1", state: "used" },
            { value: "(0,2)", label: "idx 2", state: "used" },
            { value: "(1,0)", label: "idx 3", state: "active" },
            { value: "(1,1)", label: "idx 4", state: "active" },
            { value: "(1,2)", label: "idx 5", state: "active" },
          ],
          ranges: [
            { from: 0, to: 3, label: "linha i=0", tone: "accent", position: "top" },
            { from: 3, to: 6, label: "linha i=1", tone: "correct", position: "top" },
          ],
        },
      },
    ],
    explain:
      "A célula (i, j) vira o índice i * m + j, e divmod faz o caminho de volta. O teste dos limites usa as coordenadas, não o índice. O canto superior direito fica a 7 passos, dando a volta pela parede.",
  },
  {
    id: "list_comprehension",
    title: "List comprehension e gerador",
    signature: "[f(x) for x in a if cond];  sum(x * x for x in a)",
    complexity: "O(n); gerador usa O(1) de memória extra",
    example: p`a = [1, 2, 3, 4, 5]
evens = [x * 10 for x in a if x % 2 == 0]
s = sum(x * x for x in a)
print(evens, s)`,
    pitfalls: [
      "List comprehension é mais rápida que um laço com .append() porque evita buscar o método a cada passo.",
      "Dentro de sum(), min(), max() e any(), prefira gerador sem colchetes para não alocar uma lista.",
    ],
    tags: ["comprehension", "gerador", "laço", "memória", "sum"],
    link: `${REF}tutorial/datastructures.html#list-comprehensions`,
    when: "Use para filtrar e transformar sequências de forma curta e mais rápida que um laço com append.",
    examples: [
      {
        title: "Grade, achatamento e soma preguiçosa",
        code: c`g = [[i * j for j in range(4)] for i in range(3)]
print(g[2])
plano = [x for linha in g for x in linha if x % 2 == 0]
print(plano)
print(sum(x * x for x in range(1000) if x % 3 == 0))`,
      },
    ],
    explain:
      "Na comprehension dupla os for são lidos na ordem de laços aninhados. A expressão geradora dentro do sum não monta lista nenhuma, e soma os valores à medida que são produzidos.",
  },
  {
    id: "bitpack_int",
    title: "Empacotar pares em um int",
    signature: "key = (a << 20) | b;  a, b = key >> 20, key & ((1 << 20) - 1)",
    complexity: "O(1) sem alocar tuplas",
    example: p`MASK = (1 << 20) - 1
a, b = 123, 456
packed = (a << 20) | b
print(packed >> 20, packed & MASK)`,
    pitfalls: [
      "Em Dijkstra ou BFS com 10^6 estados no PyPy, empacotar (dist, nó) num int evita alocar milhões de tuplas.",
      "Só funciona com b não negativo menor que 2^20; ajuste o deslocamento para o limite do problema.",
    ],
    tags: ["tupla", "empacotar", "bitpack", "dijkstra", "memória", "pypy"],
    link: `${REF}reference/expressions.html#shifting-operations`,
    when: "Use para guardar um estado de vários campos pequenos num só inteiro, mais leve que uma tupla.",
    examples: [
      {
        title: "Fila de prioridade com chave empacotada",
        code: c`import heapq

B = 20
MASK = (1 << B) - 1
h = []
for dist, v in [(7, 3), (2, 9), (7, 1), (4, 5)]:
    heapq.heappush(h, (dist << B) | v)
while h:
    x = heapq.heappop(h)
    print(x >> B, x & MASK, end="; ")
print()`,
      },
    ],
    explain:
      "Com a distância nos bits altos, comparar os inteiros ordena primeiro por ela e depois pelo vértice. O deslocamento recupera a distância e a máscara, o vértice.",
    visuals: [
      {
        kind: "diagram",
        title: "Empacotamento de (a, b) em um inteiro (B=4 bits)",
        caption:
          "Os bits altos guardam a (deslocado << 4) e os bits baixos guardam b (mascarado com & 0b1111).",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "a = 5 << 4", bits: "01010000", highlight: [7, 6, 5, 4], tone: "accent" },
            { label: "b = 3", bits: "00000011", highlight: [3, 2, 1, 0], tone: "correct" },
            {
              label: "(a << 4) | b",
              bits: "01010011",
              highlight: [7, 6, 5, 4, 3, 2, 1, 0],
              tone: "warning",
            },
          ],
        },
      },
    ],
  },
  {
    id: "perf_counter_cutoff",
    title: "Cortar busca com time.perf_counter",
    signature: "t0 = time.perf_counter();  time.perf_counter() - t0 < limite",
    complexity: "O(1) por consulta",
    example: p`import time
t0 = time.perf_counter()
it = 0
while time.perf_counter() - t0 < 0.02:
    it += 1
print(it > 0)`,
    pitfalls: [
      "Consulte o relógio a cada 1000 iterações, nunca dentro do laço interno mais quente.",
      "Deixe margem para o tempo de leitura, escrita e aquecimento do PyPy.",
    ],
    tags: ["tempo", "relógio", "timer", "heurística", "perf_counter"],
    pair: "cpp/time_cutoff",
    link: `${REF}library/time.html#time.perf_counter`,
    when: "Use em buscas aleatórias que precisam responder antes do limite de tempo.",
    examples: [
      {
        title: "Procurar uma divisão equilibrada até o tempo acabar",
        code: c`import random
import time

random.seed(1)
w = [31, 27, 22, 19, 15, 11, 8, 6, 5, 3]
total = sum(w)
melhor = total
t0 = time.perf_counter()
while time.perf_counter() - t0 < 0.2:
    s = sum(x for x in w if random.random() < 0.5)
    melhor = min(melhor, abs(total - 2 * s))
print(total, melhor)`,
      },
    ],
    explain:
      "perf_counter é um relógio monotônico, próprio para medir intervalos. Em 0,2 s há tentativas de sobra para achar a melhor das 1024 divisões, cuja diferença é 1.",
  },
];
