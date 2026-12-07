import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python structures section. */
export const STRUCTURES_META: SectionMeta = {
  summary:
    "Estruturas da biblioteca padrão (`list`, `deque`, `heapq`, `bisect`, `set`, `dict`) e seus custos reais.",
  intro:
    "Diferente de C++, a `list` em Python é um vetor dinâmico com `pop(0)` em O(n), enquanto `deque` dá O(1) nas duas pontas e `heapq` opera sempre como heap de mínimo sobre listas comuns. Para busca binária sem árvore balanceada nativa, `bisect_left` e `bisect_right` funcionam em O(log n) sobre listas já ordenadas; já em `set` e `dict` no PyPy3/CPython, inteiros sequenciais podem sofrer anti-hash em alguns juízes.",
  comparison: {
    caption: "Quando usar cada estrutura padrão em Python 3.9",
    head: ["Estrutura", "Acesso / Busca", "Inserção / Remoção", "Uso típico em maratona"],
    rows: [
      [
        "list",
        "O(1) por índice / O(n) busca",
        "O(1) no fim / O(n) no início",
        "Vetor padrão e pilha",
      ],
      [
        "collections.deque",
        "O(1) pontas / O(n) meio",
        "O(1) em ambas as pontas",
        "BFS, BFS 0-1 e janela deslizante",
      ],
      [
        "heapq (sobre list)",
        "O(1) no mínimo h[0]",
        "O(log n) push/pop, O(n) heapify",
        "Dijkstra e fila de prioridade",
      ],
      [
        "bisect_left / right",
        "O(log n) em lista ordenada",
        "O(n) se inserir no meio",
        "Lower/upper bound e LIS",
      ],
      ["set / dict", "O(1) esperado", "O(1) esperado", "Pertinência, frequência e grafo esparso"],
    ],
  },
};

/** Section 4: core data structures and their complexities. */
export const STRUCTURES: readonly EntryDraft[] = [
  {
    id: "list",
    title: "list",
    signature: "a = [];  a.append(x);  a.pop();  a[i]",
    complexity: [
      ["append / pop() no fim", "O(1) amortizado"],
      ["a[i] / len(a)", "O(1)"],
      ["pop(0) / insert(0, x)", "O(n)"],
      ["x in a", "O(n)"],
      ["a[l:r]", "O(r - l)"],
    ],
    example: p`a = [1, 2, 3]
a.append(4)
last = a.pop()
print(last, a[0], a[-1], len(a))`,
    pitfalls: [
      "pop(0) e insert(0, x) deslocam a lista inteira e custam O(n), então use deque para filas.",
      "x in a faz busca linear O(n); para consultas repetidas use set ou dict.",
    ],
    tags: ["lista", "vetor", "array dinâmico", "append", "pop(0)"],
    pair: "cpp/vector",
    link: `${REF}library/stdtypes.html#lists`,
    when: "Use como o vetor padrão: acesso por índice e inserção no fim.",
    examples: [
      {
        title: "Operações no fim e no meio",
        code: c`a = [5, 2, 8]
a.append(1)
a.insert(1, 7)
print(a, a.index(8))
a.remove(2)
x = a.pop(0)
print(x, a)
a[1:2] = [0, 0, 0]
print(a, len(a))`,
      },
    ],
    explain:
      "append e pop no fim são O(1), mas insert, remove e pop(0) deslocam os elementos. A atribuição a uma fatia pode mudar o tamanho: um item vira três.",
  },
  {
    id: "deque",
    title: "deque (collections)",
    signature: "from collections import deque;  d.append(x);  d.appendleft(x);  d.popleft()",
    complexity: [
      ["append / appendleft / pop / popleft", "O(1)"],
      ["d[0] / d[-1]", "O(1)"],
      ["d[i] no meio", "O(n)"],
    ],
    example: p`from collections import deque
d = deque([2, 3])
d.appendleft(1)
d.append(4)
print(d.popleft(), d.pop(), list(d))`,
    pitfalls: [
      "Indexar o meio com d[i] é O(n) no deque do Python, ao contrário do std::deque do C++.",
      "É a estrutura certa para BFS, BFS 0-1 e janela deslizante monotônica.",
    ],
    tags: ["fila dupla", "collections", "bfs 0-1", "popleft", "duas pontas"],
    pair: "cpp/deque",
    link: `${REF}library/collections.html#collections.deque`,
    when: "Use quando precisa inserir e remover nas duas pontas em O(1).",
    examples: [
      {
        title: "Janela com os últimos k valores",
        code: c`from collections import deque

ult = deque(maxlen=3)
for x in [4, 8, 15, 16, 23]:
    ult.append(x)
    print(sum(ult), end=" ")
print()
ult.rotate(1)
print(list(ult), ult[0])`,
        explain:
          "`deque(maxlen=3)` descarta automaticamente o elemento mais antigo quando um novo é inserido, mantendo sempre a janela de tamanho 3.",
        annotations: [
          {
            code: "ult = deque(maxlen=3)",
            note: "Limita a fila dupla aos últimos 3 elementos em O(1).",
          },
          { code: "ult.rotate(1)", note: "Move o último elemento para a frente sem realocar." },
        ],
      },
    ],
    explain:
      "Com maxlen, cada append além do limite descarta o item mais antigo sozinho. As somas são das últimas três entradas, e rotate(1) leva o último para a frente.",
    visuals: [
      {
        kind: "diagram",
        title: "Operações nas duas pontas do deque",
        caption:
          "Inserir e remover no início ou no fim custa O(1); indexar o meio d[i] custa O(n).",
        diagram: {
          type: "sequence",
          mode: "deque",
          items: ["1", "2", "3", "4"],
          ops: [
            { label: "appendleft(1) / popleft()", side: "front", tone: "correct" },
            { label: "append(4) / pop()", side: "back", tone: "accent" },
          ],
        },
      },
    ],
  },
  {
    id: "stack_list",
    title: "Pilha com list",
    signature: "st = [];  st.append(x);  st[-1];  st.pop()",
    complexity: "O(1) amortizado por operação",
    example: p`st = []
for x in (1, 2, 3):
    st.append(x)
top = st.pop()
print(top, st[-1], len(st))`,
    pitfalls: [
      "Chamar pop() ou ler st[-1] numa lista vazia lança IndexError.",
      "Não use queue.LifoQueue em contest porque tem travas de thread e é muito mais lenta.",
    ],
    tags: ["pilha", "stack", "lifo", "append", "pop"],
    pair: "cpp/stack",
    link: `${REF}tutorial/datastructures.html#using-lists-as-stacks`,
    when: "Use uma lista como pilha: o topo é o último elemento.",
    examples: [
      {
        title: "Avaliar uma expressão pós-fixa",
        code: c`st = []
for tok in "5 1 2 + 4 * + 3 -".split():
    if tok in "+-*":
        b, a = st.pop(), st.pop()
        st.append(a + b if tok == "+" else a - b if tok == "-" else a * b)
    else:
        st.append(int(tok))
print(st)`,
      },
    ],
    explain:
      "Números são empilhados e cada operador consome os dois do topo; o primeiro a sair é o operando da direita. A pilha termina só com o resultado, 14.",
  },
  {
    id: "queue_deque",
    title: "Fila com deque",
    signature: "q = deque([raiz]);  q.append(v);  u = q.popleft()",
    complexity: "O(1) por enqueue e dequeue",
    example: p`from collections import deque
q = deque([10, 20])
q.append(30)
first = q.popleft()
print(first, q[0], len(q))`,
    pitfalls: [
      "Nunca use queue.Queue em BFS porque tem sincronização de threads e estoura o tempo.",
      "Nunca simule fila com list.pop(0), que vira O(n²).",
    ],
    tags: ["fila", "queue", "fifo", "bfs", "popleft"],
    pair: "cpp/queue",
    link: `${REF}tutorial/datastructures.html#using-lists-as-queues`,
    when: "Use deque como fila em BFS e simulações; list.pop(0) é lento.",
    examples: [
      {
        title: "Rodada de processos",
        code: c`from collections import deque

q = deque([("a", 3), ("b", 6), ("c", 2)])
t = 0
while q:
    nome, resta = q.popleft()
    gasto = min(resta, 3)
    t += gasto
    if resta > gasto:
        q.append((nome, resta - gasto))
    else:
        print(nome, t)`,
      },
    ],
    explain:
      "Quem não termina volta para o fim da fila. a acaba no tempo 3, c logo depois no 8, e b precisa de uma segunda fatia e termina no 11.",
  },
  {
    id: "counter",
    title: "collections.Counter",
    signature: "from collections import Counter;  c = Counter(iterável)",
    complexity: [
      ["construir de n itens", "O(n)"],
      ["c[k] / c[k] += 1", "O(1) médio"],
      ["most_common(k)", "O(n log k)"],
    ],
    example: p`from collections import Counter
c = Counter("abacaba")
print(c["a"], c["z"], c.most_common(2))`,
    pitfalls: [
      "Ler uma chave ausente devolve 0 sem inserir a chave no Counter.",
      "Por baixo é um dict, então sofre do mesmo problema anti-hash com chaves inteiras no Codeforces.",
    ],
    tags: ["frequência", "contar", "histograma", "collections", "multiset"],
    link: `${REF}library/collections.html#collections.Counter`,
    when: "Use para contar frequências e comparar multiconjuntos.",
    examples: [
      {
        title: "Quanto falta para formar uma palavra",
        code: c`from collections import Counter

tem = Counter("banana")
quer = Counter("cabana")
print(quer - tem)
print(sum((tem & quer).values()), tem["z"])
tem.update("zz")
print(tem.most_common(1)[0], tem["z"])`,
      },
    ],
    explain:
      "A subtração mantém só as contagens positivas, o que falta: um c. A interseção pega o mínimo de cada letra, 5 aproveitadas. Uma chave ausente vale 0 sem ser criada.",
  },
  {
    id: "defaultdict",
    title: "collections.defaultdict",
    signature: "from collections import defaultdict;  d = defaultdict(list)",
    complexity: [
      ["d[k] / d[k] = v", "O(1) médio"],
      ["k in d", "O(1) médio"],
    ],
    example: p`from collections import defaultdict
g = defaultdict(list)
for u, v in [(1, 2), (1, 3), (2, 4)]:
    g[u].append(v)
print(g[1], 9 in g, g[9])`,
    pitfalls: [
      "Apenas ler d[k] cria a chave com o valor padrão, então teste pertinência com k in d.",
      "Para grafos com vértices de 0 a n - 1, [[] for _ in range(n)] é bem mais rápido que defaultdict.",
    ],
    tags: ["dicionário", "padrão", "collections", "adjacência", "grafo"],
    link: `${REF}library/collections.html#collections.defaultdict`,
    when: "Use para agrupar ou acumular sem testar se a chave já existe.",
    examples: [
      {
        title: "Agrupar anagramas",
        code: c`from collections import defaultdict

grupos = defaultdict(list)
for w in ["roma", "gato", "amor", "toga", "sol"]:
    grupos["".join(sorted(w))].append(w)
print(sorted(grupos.values()))
total = defaultdict(int)
for ch in "abba":
    total[ch] += 1
print(dict(total), len(total))`,
      },
    ],
    explain:
      "A primeira consulta a uma chave nova chama a fábrica, list ou int, e já insere o valor. Anagramas têm a mesma chave de letras ordenadas, e formam três grupos.",
  },
  {
    id: "heapq_min",
    title: "heapq (mínimo)",
    signature: "import heapq;  heapq.heappush(h, x);  heapq.heappop(h);  heapq.heapify(h)",
    complexity: [
      ["heappush / heappop", "O(log n)"],
      ["h[0] (mínimo)", "O(1)"],
      ["heapify(h)", "O(n)"],
    ],
    example: p`import heapq
h = [5, 1, 4]
heapq.heapify(h)
heapq.heappush(h, 2)
print(h[0], heapq.heappop(h), heapq.heappop(h))`,
    pitfalls: [
      "heapq é sempre heap de mínimo, ao contrário da priority_queue do C++.",
      "No Dijkstra, cheque if d > dist[u]: continue ao tirar do heap para ignorar entradas velhas.",
    ],
    tags: ["heap", "heap de mínimo", "fila de prioridade", "dijkstra", "heapify"],
    pair: "cpp/priority_queue_min",
    link: `${REF}library/heapq.html`,
    when: "Use para tirar sempre o menor de um conjunto que muda.",
    examples: [
      {
        title: "Juntar cordas com custo mínimo",
        code: c`import heapq

h = [8, 4, 6, 12]
heapq.heapify(h)
custo = 0
while len(h) > 1:
    a = heapq.heappop(h)
    b = heapq.heappop(h)
    custo += a + b
    heapq.heappush(h, a + b)
print(custo, h)`,
      },
    ],
    explain:
      "heapify arruma a lista em O(n). Juntar sempre as duas menores é o guloso de Huffman: as somas são 10, 18 e 30, num custo total de 58.",
    visuals: [
      {
        kind: "diagram",
        title: "Árvore implícita de heap de mínimo em heapq",
        caption:
          "Representação em árvore do vetor [1, 2, 4, 5]: todo pai é menor ou igual aos filhos.",
        diagram: {
          type: "tree",
          nodes: [
            { id: "n0", label: "1", note: "h[0] mín", tone: "correct" },
            { id: "n1", label: "2", parent: "n0", side: "left", note: "h[1]", tone: "accent" },
            { id: "n2", label: "4", parent: "n0", side: "right", note: "h[2]", tone: "accent" },
            { id: "n3", label: "5", parent: "n1", side: "left", note: "h[3]", tone: "muted" },
          ],
        },
      },
    ],
  },
  {
    id: "heapq_max_tuples",
    title: "heapq (máximo e tuplas)",
    signature: "heapq.heappush(h, -x);  -heapq.heappop(h)",
    complexity: "O(log n) por push e pop",
    example: p`import heapq
h = []
for w, name in [(3, "b"), (7, "a"), (7, "c")]:
    heapq.heappush(h, (-w, name))
w, name = heapq.heappop(h)
print(-w, name)`,
    pitfalls: [
      "Para heap de máximo negue o valor numérico; em Python inteiros não estouram com -x.",
      "Com tuplas (prio, obj), em empate o Python compara obj, o que falha se obj não for comparável.",
    ],
    tags: ["heap de máximo", "max heap", "priority_queue", "tupla", "negativo"],
    pair: "cpp/priority_queue",
    link: `${REF}library/heapq.html#priority-queue-implementation-notes`,
    when: "Use negando a chave para ter um heap de máximo, com tuplas para os desempates.",
    examples: [
      {
        title: "Os dois mais frequentes, empate pelo nome",
        code: c`import heapq
from collections import Counter

c = Counter("ccaabbbd")
h = [(-n, ch) for ch, n in c.items()]
heapq.heapify(h)
for _ in range(3):
    n, ch = heapq.heappop(h)
    print(ch, -n)`,
      },
    ],
    explain:
      "A contagem negada faz o maior sair primeiro, e o segundo campo, em ordem normal, resolve o empate pelo menor caractere: b com 3, depois a e c com 2.",
  },
  {
    id: "bisect_left",
    title: "bisect_left",
    signature: "from bisect import bisect_left;  bisect_left(a, x)  # primeiro >= x",
    complexity: "O(log n)",
    example: p`from bisect import bisect_left
a = [1, 3, 3, 5, 8]
print(bisect_left(a, 3), bisect_left(a, 6), bisect_left(a, 9))`,
    pitfalls: [
      "A lista precisa estar ordenada; se todos forem < x devolve len(a).",
      "bisect.insort mantém a lista ordenada mas custa O(n) pela inserção na lista.",
    ],
    tags: ["busca binária", "lower_bound", "bisect", "primeiro maior ou igual"],
    pair: "cpp/lower_bound",
    link: `${REF}library/bisect.html#bisect.bisect_left`,
    when: "Use numa lista ordenada para achar a primeira posição com valor maior ou igual a x.",
    examples: [
      {
        title: "Maior subsequência crescente",
        code: c`from bisect import bisect_left

v = [10, 9, 2, 5, 3, 7, 101, 18]
fim = []
for x in v:
    i = bisect_left(fim, x)
    if i == len(fim):
        fim.append(x)
    else:
        fim[i] = x
print(len(fim), fim)`,
        explain:
          "`bisect_left(fim, x)` encontra o primeiro elemento `>= x` para manter `fim` estritamente crescente.",
        annotations: [
          {
            code: "i = bisect_left(fim, x)",
            note: "Busca binária O(log n) pelo primeiro valor >= x.",
          },
          {
            code: "if i == len(fim): fim.append(x)",
            note: "Estende a LIS se x é maior que todos os finais.",
          },
        ],
      },
    ],
    explain:
      "fim[i] guarda o menor final de uma subsequência crescente de tamanho i + 1. bisect_left acha quem x substitui, e o comprimento final é 4.",
    visuals: [
      {
        kind: "diagram",
        title: "Posição retornada por bisect_left([1, 3, 3, 5, 8], x)",
        caption:
          "Aponta para o primeiro índice cujo valor é maior ou igual a x (ou len(a) se todos forem menores).",
        diagram: {
          type: "range",
          items: ["1", "3", "3", "5", "8"],
          ranges: [
            {
              from: 1,
              to: 5,
              label: "a[i] >= 3",
              tone: "correct",
              position: "bottom",
              halfOpen: true,
            },
          ],
          markers: [
            { index: 1, label: "bisect_left(3)=1", tone: "correct", position: "top" },
            { index: 5, label: "bisect_left(9)=5", tone: "warning", position: "top" },
          ],
        },
      },
    ],
  },
  {
    id: "bisect_right",
    title: "bisect_right",
    signature: "from bisect import bisect_right;  bisect_right(a, x)  # primeiro > x",
    complexity: "O(log n)",
    example: p`from bisect import bisect_left, bisect_right
a = [1, 3, 3, 5, 8]
hi = bisect_right(a, 3)
print(hi, hi - bisect_left(a, 3))`,
    pitfalls: [
      "bisect.bisect é apelido de bisect_right, não de bisect_left.",
      "bisect_right(a, x) - bisect_left(a, x) conta ocorrências de x em O(log n).",
    ],
    tags: ["busca binária", "upper_bound", "bisect", "contar ocorrências"],
    pair: "cpp/upper_bound",
    link: `${REF}library/bisect.html#bisect.bisect_right`,
    when: "Use para contar quantos valores de uma lista ordenada são menores ou iguais a x.",
    examples: [
      {
        title: "Faixa de nota por limites",
        code: c`from bisect import bisect_right

limites = [60, 70, 80, 90]
letras = "FDCBA"
print("".join(letras[bisect_right(limites, n)] for n in [59, 60, 75, 90, 100]))`,
      },
    ],
    explain:
      "bisect_right conta os limites menores ou iguais à nota, então atingir o limite já sobe de faixa: 60 é D e 90 é A.",
    visuals: [
      {
        kind: "diagram",
        title: "Intervalo de ocorrências entre bisect_left e bisect_right",
        caption:
          "Para x = 3 em [1, 3, 3, 5, 8], [left, right) delimita exatamente todas as cópias de 3.",
        diagram: {
          type: "range",
          items: ["1", "3", "3", "5", "8"],
          ranges: [
            {
              from: 1,
              to: 3,
              label: "== 3 (2 cópias)",
              tone: "accent",
              position: "bottom",
              halfOpen: true,
            },
          ],
          markers: [
            { index: 1, label: "left=1", tone: "correct", position: "top" },
            { index: 3, label: "right=3", tone: "warning", position: "top" },
          ],
        },
      },
    ],
  },
  {
    id: "bisect_key",
    title: "bisect com key=",
    signature: "bisect_left(a, alvo, key=func)",
    complexity: "O(log n) chamadas a key",
    example: p`from bisect import bisect_left
pairs = [(1, "a"), (4, "b"), (9, "c")]
i = bisect_left(pairs, 4, key=lambda t: t[0])
print(i, pairs[i])`,
    pitfalls: [
      "O parâmetro key= só entrou no Python 3.10 e não existe na WF (3.9).",
      "Na 3.9, guarde um vetor paralelo só com as chaves ou busque com tupla (alvo,).",
    ],
    tags: ["busca binária", "bisect", "key", "python 3.10"],
    since: "Python 3.10",
    judge: true,
    link: `${REF}library/bisect.html`,
    when: "Use em juiz com Python 3.10 ou mais novo para buscar por um campo sem montar outra lista.",
    examples: [
      {
        title: "Quem estava no ar num instante",
        code: c`from bisect import bisect_right

sessoes = [(0, "ana"), (15, "bia"), (40, "caio")]
for t in [3, 15, 99]:
    i = bisect_right(sessoes, t, key=lambda s: s[0])
    print(sessoes[i - 1][1], end=" ")
print()`,
      },
    ],
    explain:
      "A key é aplicada aos itens da lista, e não ao valor procurado, que já é o instante. A posição anterior à devolvida é a última sessão iniciada até t.",
  },
  {
    id: "set",
    title: "set",
    signature: "s = {1, 2};  s.add(x);  s.discard(x);  x in s",
    complexity: [
      ["add / discard / x in s", "O(1) médio, O(n) anti-hash"],
      ["s | t, s & t, s - t", "O(|s| + |t|)"],
    ],
    example: p`s = {5, 1, 3}
s.add(3)
s.discard(9)
print(len(s), 3 in s, sorted(s))`,
    pitfalls: [
      "set em Python é tabela hash sem ordem, diferente do std::set ordenado em árvore do C++.",
      "s.remove(x) lança KeyError se x não existe; prefira s.discard(x).",
      "{} vazio cria dict, não set; para conjunto vazio escreva set().",
    ],
    tags: ["conjunto", "hash", "pertinência", "discard", "sem ordem"],
    pair: "cpp/set",
    link: `${REF}library/stdtypes.html#set-types-set-frozenset`,
    when: "Use para testar pertinência em O(1) e para operações de conjunto.",
    examples: [
      {
        title: "Primeiro repetido e diferenças",
        code: c`visto = set()
for x in [3, 1, 4, 1, 5, 3]:
    if x in visto:
        print("repetido", x)
        break
    visto.add(x)
a, b = {1, 2, 3, 4}, {3, 4, 5}
print(sorted(a & b), sorted(a - b), sorted(a ^ b))
print({1, 3} <= a)`,
      },
    ],
    explain:
      "O laço para no primeiro valor já guardado, 1. Os operadores dão interseção, diferença e diferença simétrica, e <= testa se é subconjunto. A impressão usa sorted porque o set não tem ordem.",
  },
  {
    id: "dict_antihash",
    title: "dict e hack anti-hash",
    signature: "R = random.getrandbits(64);  d[x ^ R] = v",
    complexity: [
      ["d[k] / k in d / del d[k]", "O(1) médio, O(n) com colisões"],
      ["iteração", "ordem de inserção (3.7+)"],
    ],
    example: p`import random
R = random.getrandbits(64)
d = {}
for x in (10, 20, 10):
    d[x ^ R] = d.get(x ^ R, 0) + 1
print(d[10 ^ R], (30 ^ R) in d)`,
    pitfalls: [
      "Em Python hash(int) é o próprio inteiro, então testes anti-hash no Codeforces derrubam dict e set de inteiros para O(n²).",
      "Aplicar XOR com uma máscara aleatória R = random.getrandbits(64) nas chaves inteiras neutraliza colisões.",
      "Em Python 3.9 já existe d1 | d2 para unir dicionários em um novo dict.",
    ],
    tags: ["dicionário", "hash", "anti-hash", "tabela hash", "xor", "get"],
    pair: "cpp/unordered_map",
    link: `${REF}library/stdtypes.html#mapping-types-dict`,
    when: "Use quando as chaves são inteiros da entrada e há risco de testes montados para colidir.",
    examples: [
      {
        title: "Dois que somam o alvo",
        code: c`import random

R = random.getrandbits(64)
v, alvo = [11, 4, 9, 15, 6], 15
pos = {}
for i, x in enumerate(v):
    j = pos.get((alvo - x) ^ R)
    if j is not None:
        print(j, i)
    pos[x ^ R] = i`,
      },
    ],
    explain:
      "O XOR com um número aleatório embaralha as chaves de um jeito que o autor do teste não prevê. A resposta não depende de R: os pares de índices são 0 1 e 2 4.",
  },
];
