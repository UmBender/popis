import type { EntryDraft } from "../model";

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Section `structures`: classes, dunders, dataclasses and namedtuples. */
const STRUCTURES: readonly EntryDraft[] = [
  {
    id: "class_init_repr",
    title: "Classe com __init__ e __repr__",
    signature:
      "class S:  def __init__(self, a): ...  def __repr__(self): ...  def __str__(self): ...",
    complexity: "O(1) por objeto",
    example: p`class P:
    def __init__(self, x, y): self.x, self.y = x, y
    def __repr__(self): return f"P({self.x}, {self.y})"
a = P(1, 2)
print(a, [P(3, 4)])`,
    pitfalls: [
      "Dentro de uma lista o print mostra o __repr__ de cada elemento, e o __str__ só vale para o objeto sozinho.",
      "Sem __repr__ o print mostra algo como <__main__.P object at 0x7f...>, que muda a cada execução e atrapalha depurar.",
    ],
    tags: ["classe", "init", "repr", "str", "objeto", "construtor", "imprimir objeto"],
    pair: "cpp/operator_stream",
    link: `${REF}reference/datamodel.html#object.__repr__`,
    when: "Quando um dado tem vários campos (aresta, evento, estado) e você quer criá-lo em uma linha e ver o conteúdo dele no print ao depurar.",
    examples: [
      {
        title: "Aresta com __repr__ e __str__",
        code: p`class Edge:
    def __init__(self, to, w=1):
        self.to = to
        self.w = w

    def __repr__(self):
        return f"Edge(to={self.to}, w={self.w})"

    def __str__(self):
        return f"->{self.to}({self.w})"


g = [[] for _ in range(3)]
g[0].append(Edge(1, 5))
g[0].append(Edge(2))
print(g[0])
print(*g[0])
print(f"{g[0][0]!r} {g[0][1]}")`,
      },
      {
        title: "Valor padrão com None e métodos encadeados",
        code: p`class Bag:
    def __init__(self, items=None):
        self.items = [] if items is None else items

    def add(self, x):
        self.items.append(x)
        return self


a, b = Bag(), Bag()
a.add(1).add(2)
print(a.items, b.items)`,
      },
    ],
    explain:
      "__init__ roda ao criar o objeto e guarda os campos em self. O __repr__ devolve o texto que o print mostra dentro de listas e que o depurador usa; o __str__ é o texto de print(obj) e de f-strings. No primeiro exemplo, print(g[0]) usa o __repr__ de cada Edge, print(*g[0]) imprime cada um com o __str__, e !r força o __repr__. No segundo, items=None evita que as duas Bag compartilhem a mesma lista: a tem [1, 2] e b continua vazia.",
  },
  {
    id: "slots",
    title: "__slots__",
    signature: "class S:  __slots__ = ('x', 'y')",
    complexity: "O(1); o objeto ocupa menos memória e lê os campos um pouco mais rápido",
    example: p`class P:
    __slots__ = ("x", "y")
    def __init__(self, x, y): self.x, self.y = x, y
p = P(1, 2)
print(hasattr(p, "__dict__"), hasattr(p, "x"))`,
    pitfalls: [
      "Com __slots__ não dá para criar campos novos (p.z = 3 levanta AttributeError), e uma subclasse sem __slots__ volta a ter __dict__.",
      "O valor padrão não pode ser um atributo de classe com o mesmo nome de um slot, então atribua o padrão no __init__.",
    ],
    tags: ["slots", "memória", "classe", "dict", "campos fixos", "otimização"],
    link: `${REF}reference/datamodel.html#slots`,
    when: "Quando você cria milhões de objetos pequenos (nós, pontos, eventos) e a memória ou o tempo importa, e os campos são sempre os mesmos.",
    examples: [
      {
        title: "Com e sem __slots__",
        code: p`class P:
    __slots__ = ("x", "y")

    def __init__(self, x, y):
        self.x = x
        self.y = y


class Q:
    def __init__(self, x, y):
        self.x = x
        self.y = y


p, q = P(1, 2), Q(3, 4)
q.z = 5
print(hasattr(p, "__dict__"), sorted(q.__dict__))
try:
    p.z = 9
except AttributeError:
    print("sem z")
pts = [P(i, i * i) for i in range(1000)]
print(len(pts), pts[31].y)`,
      },
    ],
    explain:
      "Todo objeto comum guarda os campos num dicionário próprio (o __dict__), que custa memória por objeto. Com __slots__ a classe reserva um espaço fixo para os campos listados e não cria o __dict__, o que reduz a memória e acelera um pouco o acesso. Na saída, False mostra que P não tem __dict__ enquanto Q tem os campos x, y e z; a atribuição de p.z falha e imprime sem z; e a lista de mil P guarda 31 ao quadrado, 961, em pts[31].y. O ganho de memória não é medido aqui, porque o sys.getsizeof não existe no PyPy.",
  },
  {
    id: "hash_dunder",
    title: "__hash__ e __eq__: classe como chave de dict e set",
    signature: "def __eq__(self, o): ...   def __hash__(self): return hash((self.a, self.b))",
    complexity: "O(1) médio por operação, mais o custo do hash",
    example: p`class P:
    def __init__(self, x, y): self.x, self.y = x, y
    def __eq__(self, o): return (self.x, self.y) == (o.x, o.y)
    def __hash__(self): return hash((self.x, self.y))
d = {P(1, 2): "a"}
print(d[P(1, 2)], P(3, 4) in {P(3, 4)})`,
    pitfalls: [
      "Ao definir __eq__ sem __hash__ a classe fica não hasheável (TypeError: unhashable type) e não entra em set nem em chave de dict.",
      "Objetos iguais precisam ter o mesmo hash, e um objeto que muda de campo depois de entrar no set ou no dict se perde.",
    ],
    tags: ["hash", "eq", "dict", "set", "chave", "classe como chave", "hasheável"],
    pair: "cpp/custom_hash",
    link: `${REF}reference/datamodel.html#object.__hash__`,
    when: "Quando uma classe sua precisa ser chave de dict ou elemento de set (estado de busca, célula de grade, ponto), comparando pelo conteúdo e não pela identidade.",
    examples: [
      {
        title: "Célula como elemento de set e chave de dict",
        code: p`class Cell:
    def __init__(self, r, c):
        self.r = r
        self.c = c

    def __eq__(self, o):
        return isinstance(o, Cell) and (self.r, self.c) == (o.r, o.c)

    def __hash__(self):
        return hash((self.r, self.c))

    def __repr__(self):
        return f"Cell({self.r},{self.c})"


seen = set()
for r, c in [(0, 0), (0, 1), (0, 0), (1, 1)]:
    seen.add(Cell(r, c))
print(len(seen), Cell(0, 1) in seen, Cell(2, 2) in seen)
dist = {Cell(0, 0): 0}
dist[Cell(0, 0)] += 5
print(dist)`,
      },
      {
        title: "__eq__ sem __hash__",
        code: p`class A:
    def __init__(self, v):
        self.v = v

    def __eq__(self, o):
        return self.v == o.v


try:
    {A(1)}
except TypeError:
    print("unhashable")`,
      },
    ],
    explain:
      "Um dict e um set primeiro calculam o hash para escolher a posição e depois comparam com __eq__ para confirmar que é a mesma chave; por isso iguais precisam ter o mesmo hash. Usar hash de uma tupla dos campos resolve os dois. No primeiro exemplo, o set tem 3 células porque o (0, 0) repetido é o mesmo, (0, 1) está lá e (2, 2) não, e dist[Cell(0, 0)] acha a chave original e soma 5. No segundo, o Python marca a classe como não hasheável quando só __eq__ é definido: criar o set levanta TypeError e o exemplo imprime unhashable.",
  },
  {
    id: "arith_dunders",
    title: "__add__, __sub__, __mul__ e __neg__ (ponto, vetor, matriz)",
    signature:
      "def __add__(self, o)  def __sub__(self, o)  def __mul__(self, o)  def __neg__(self)",
    complexity: "O(1) para ponto e vetor, O(n³) para matriz n×n",
    example: p`class V:
    def __init__(self, x, y): self.x, self.y = x, y
    def __add__(self, o): return V(self.x + o.x, self.y + o.y)
    def __neg__(self): return V(-self.x, -self.y)
r = V(1, 2) + -V(3, 1)
print(r.x, r.y)`,
    pitfalls: [
      "2 * v procura int.__mul__ e falha, então defina também __rmul__ (por exemplo __rmul__ = __mul__) para a ordem invertida.",
      "O += usa __iadd__ se existir e senão cai no __add__, que cria um objeto novo em vez de alterar o antigo.",
    ],
    tags: [
      "operador",
      "dunder",
      "aritmética",
      "vetor",
      "ponto",
      "matriz",
      "geometria",
      "sobrecarga",
    ],
    pair: "cpp/operator_arith",
    link: `${REF}reference/datamodel.html#emulating-numeric-types`,
    when: "Quando você manipula pontos, vetores, frações ou matrizes e quer escrever a + b e a * k no lugar de chamadas de função, como na geometria e na exponenciação de matriz.",
    examples: [
      {
        title: "Vetor 2D com +, -, *, __rmul__ e menos unário",
        code: p`class V:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, o):
        return V(self.x + o.x, self.y + o.y)

    def __sub__(self, o):
        return V(self.x - o.x, self.y - o.y)

    def __mul__(self, k):
        return V(self.x * k, self.y * k)

    __rmul__ = __mul__

    def __neg__(self):
        return V(-self.x, -self.y)

    def __repr__(self):
        return f"V({self.x}, {self.y})"


a, b = V(1, 2), V(4, 6)
print(a + b, b - a, a * 3, 2 * a, -a)`,
      },
      {
        title: "Matriz e exponenciação (Fibonacci)",
        code: p`MOD = 10**9 + 7


class M:
    def __init__(self, a):
        self.a = a

    def __mul__(self, o):
        n = len(self.a)
        r = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                r[i][j] = sum(self.a[i][k] * o.a[k][j] for k in range(n)) % MOD
        return M(r)


r, f, n = M([[1, 0], [0, 1]]), M([[1, 1], [1, 0]]), 10
while n:
    if n & 1:
        r = r * f
    f = f * f
    n >>= 1
print(r.a[0][1])`,
      },
    ],
    explain:
      "Cada operador é um método com nome especial: a + b chama a.__add__(b), -a chama a.__neg__(), e cada um devolve um objeto novo. Se o operando da esquerda não sabe lidar com o da direita, como em 2 * a, o Python tenta o __rmul__ do da direita. No primeiro exemplo, a + b é V(5, 8), b - a é V(3, 4), a * 3 e 2 * a dão V(3, 6) e V(2, 4), e -a é V(-1, -2). No segundo, r começa como a identidade e o laço eleva f a n por quadrados repetidos; [[1, 1], [1, 0]] elevada a 10 tem Fibonacci(10) = 55 na posição [0][1].",
  },
  {
    id: "container_dunders",
    title: "__getitem__, __len__ e __iter__",
    signature: "def __getitem__(self, i)  def __len__(self)  def __iter__(self)",
    complexity: "O(1) por acesso, O(n) para percorrer",
    example: p`class Grid:
    def __init__(self, d): self.d = d
    def __getitem__(self, i): return self.d[i]
    def __len__(self): return len(self.d)
    def __iter__(self): return iter(self.d)
g = Grid([4, 5, 6]); print(len(g), g[1], list(g), 5 in g)`,
    pitfalls: [
      "Sem __iter__ o for cai no protocolo antigo e chama __getitem__(0), __getitem__(1)... até um IndexError, então ele precisa levantá-lo no fim.",
      "O __getitem__ recebe um objeto slice em g[a:b], e uma classe que só pensa em índices inteiros quebra nesse caso.",
    ],
    tags: ["getitem", "len", "iter", "contêiner", "classe", "indexar", "fatia"],
    link: `${REF}reference/datamodel.html#emulating-container-types`,
    when: "Quando uma classe sua representa uma coleção (grade, anel, árvore de segmentos) e você quer usar g[i], len(g), for x in g, sum(g) e in como numa lista.",
    examples: [
      {
        title: "Anel com índice circular, fatia e atribuição",
        code: p`class Ring:
    def __init__(self, items):
        self.items = list(items)

    def __getitem__(self, i):
        if isinstance(i, slice):
            return Ring(self.items[i])
        return self.items[i % len(self.items)]

    def __setitem__(self, i, v):
        self.items[i % len(self.items)] = v

    def __len__(self):
        return len(self.items)

    def __iter__(self):
        return iter(self.items)


r = Ring([10, 20, 30])
r[4] = 99
print(r[1], r[-1], len(r), list(r[0:2]), sum(r))`,
      },
      {
        title: "Só __getitem__: o protocolo antigo",
        code: p`class Squares:
    def __getitem__(self, i):
        if i >= 5:
            raise IndexError
        return i * i


s = Squares()
print(list(s), 9 in s, s[3])
for i, x in enumerate(s):
    if i == 2:
        break
print(i, x)`,
      },
    ],
    explain:
      "g[i] chama g.__getitem__(i), len(g) chama __len__ e for x in g chama __iter__ para obter um iterador; sum, list, in e sorted usam o mesmo protocolo. No primeiro exemplo, r[4] = 99 cai no índice 1 (4 % 3), então r[1] vale 99, r[-1] vale 30, a fatia r[0:2] vira outro Ring com [10, 99] e a soma é 139. No segundo, sem __iter__ o Python chama __getitem__(0), (1), (2)... até receber IndexError, e por isso list(s) dá os cinco quadrados.",
  },
  {
    id: "dataclass",
    title: "dataclass (order=True, frozen=True)",
    signature: "@dataclass(order=True, frozen=True)  class S:  a: int  b: int = 0",
    complexity: "O(1) por objeto, e a comparação é campo a campo",
    example: p`from dataclasses import dataclass
@dataclass(order=True, frozen=True)
class P:
    x: int
    y: int = 0
print(P(1, 2) < P(1, 3), P(1) == P(1, 0), P(5, 6))`,
    pitfalls: [
      "O dataclass(slots=True) só existe a partir do Python 3.10, então no juiz com 3.9 use __slots__ à mão.",
      "Com frozen=True não dá para alterar campos (levanta FrozenInstanceError), e um campo lista precisa de field(default_factory=list).",
    ],
    tags: ["dataclass", "classe", "registro", "frozen", "order", "campos", "tipo de dado"],
    pair: "cpp/struct_constructor",
    link: `${REF}library/dataclasses.html`,
    when: "Quando você quer uma struct com campos nomeados, __init__, __repr__ e __eq__ prontos, e comparação ou hash de graça, sem escrever tudo à mão.",
    examples: [
      {
        title: "order=True, field(compare=False) e valores padrão",
        code: p`from dataclasses import dataclass, field


@dataclass(order=True)
class Task:
    prio: int
    name: str = field(compare=False)
    tags: list = field(default_factory=list, compare=False)


ts = [Task(3, "c"), Task(1, "a"), Task(2, "b")]
ts.sort()
print([t.name for t in ts])
t = Task(1, "x")
t.tags.append("urgent")
print(t, Task(5, "y").tags)`,
      },
      {
        title: "frozen=True como chave de dict, replace",
        code: p`from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Pos:
    r: int
    c: int


seen = {Pos(0, 0): 1}
p = Pos(0, 0)
print(p in seen, hash(p) == hash(Pos(0, 0)))
q = replace(p, c=3)
print(q)
try:
    p.r = 1
except AttributeError:
    print("frozen")`,
      },
    ],
    explain:
      "O decorador lê as anotações da classe e gera __init__, __repr__ e __eq__; order=True acrescenta <, <=, > e >=, que comparam os campos como uma tupla, na ordem em que foram declarados, e frozen=True com eq=True também gera o __hash__. No primeiro exemplo, as tarefas ordenam só pela prioridade porque nome e tags têm compare=False, e o print mostra o __repr__ gerado. No segundo, Pos congelado pode ser chave de dict, replace cria uma cópia com c=3 e atribuir a p.r falha. O slots=True é do 3.10 e por isso não aparece aqui.",
  },
  {
    id: "namedtuple",
    title: "namedtuple e typing.NamedTuple",
    signature: "P = namedtuple('P', 'x y');  class P(NamedTuple):  x: int  y: int = 0",
    complexity: "O(1) por acesso, com o custo de uma tupla",
    example: p`from collections import namedtuple
P = namedtuple("P", "x y")
p = P(3, 4)
x, y = p
print(p, p.x + y, p[1], p._replace(x=9))`,
    pitfalls: [
      "Uma namedtuple é imutável, então p.x = 1 levanta AttributeError e a alteração é feita com p._replace(x=1), que cria outra.",
      "Ela é uma tupla de verdade, então P(1, 2) == (1, 2) é verdadeiro e a ordenação compara campo a campo.",
    ],
    tags: ["namedtuple", "NamedTuple", "tupla nomeada", "registro", "campos", "imutável"],
    link: `${REF}library/collections.html#collections.namedtuple`,
    when: "Quando você quer uma tupla leve com campos nomeados (aresta, ponto, evento) que ordena, compara e entra num set ou dict sem escrever nada.",
    examples: [
      {
        title: "namedtuple, NamedTuple com método e conversão",
        code: p`from collections import namedtuple
from typing import NamedTuple

Edge = namedtuple("Edge", ["to", "w"])


class Item(NamedTuple):
    v: int
    w: int = 1

    def ratio(self):
        return self.v / self.w


es = [Edge(2, 5), Edge(1, 7), Edge(1, 3)]
print(sorted(es), min(es).w)
it = Item(10, 4)
print(it, it.ratio(), it._asdict())
print(tuple(it) == (10, 4), {Edge(1, 2): "ok"}[Edge(1, 2)])`,
      },
    ],
    explain:
      "A namedtuple cria uma subclasse de tuple com campos acessíveis por nome, então ordena, compara e tem hash como uma tupla, e ocupa o mesmo espaço dela. typing.NamedTuple faz o mesmo com anotações, valores padrão e métodos. Na saída, sorted ordena pelo primeiro campo e depois pelo segundo, e min(es).w é 3; Item mostra o __repr__ com os nomes, ratio é 10 / 4 = 2.5 e _asdict devolve um dict; por fim, tuple(it) é igual a (10, 4) e um Edge serve de chave de dict.",
  },
];

/** Section `sorting`: ordering of classes. */
const SORTING: readonly EntryDraft[] = [
  {
    id: "total_ordering",
    title: "__lt__ e __eq__ com functools.total_ordering",
    signature: "@total_ordering  class S:  def __eq__(self, o)  def __lt__(self, o)",
    complexity: "O(1) por comparação, mais o custo dos campos",
    example: p`from functools import total_ordering
@total_ordering
class V:
    def __init__(self, n): self.n = n
    __eq__ = lambda s, o: s.n == o.n; __lt__ = lambda s, o: s.n < o.n
print(V(1) <= V(2), V(3) > V(2), max(V(5), V(9)).n)`,
    pitfalls: [
      "O total_ordering gera <=, > e >= a partir de __lt__ e __eq__, e cada uma delas custa uma chamada a mais, então em ordenações enormes prefira key=.",
      "O sort e o heapq só usam __lt__, então para eles basta defini-lo e o total_ordering é só para quem usa os outros operadores.",
    ],
    tags: ["ordenação", "total_ordering", "comparação", "lt", "eq", "classe", "ordenar objetos"],
    pair: "cpp/operator_compare",
    link: `${REF}library/functools.html#functools.total_ordering`,
    when: "Quando uma classe sua precisa ser ordenada ou comparada (sorted, min, max, heapq) e você não quer escrever os seis operadores de comparação.",
    examples: [
      {
        title: "Evento comparável por (t, id)",
        code: p`from functools import total_ordering


@total_ordering
class Ev:
    def __init__(self, t, ident):
        self.t = t
        self.ident = ident

    def __eq__(self, o):
        return (self.t, self.ident) == (o.t, o.ident)

    def __lt__(self, o):
        return (self.t, self.ident) < (o.t, o.ident)


a, b = Ev(2, 1), Ev(2, 5)
print(a < b, a <= b, a > b, a >= b, a == b, a != b)
evs = sorted([Ev(5, 0), Ev(1, 9), Ev(2, 3)])
print([(e.t, e.ident) for e in evs], max(evs).t)`,
      },
      {
        title: "heapq só precisa de __lt__",
        code: p`import heapq
from functools import total_ordering


@total_ordering
class Job:
    def __init__(self, cost, name):
        self.cost, self.name = cost, name

    def __eq__(self, o):
        return self.cost == o.cost

    def __lt__(self, o):
        return self.cost < o.cost


h = []
for c, n in [(5, "e"), (1, "a"), (3, "c")]:
    heapq.heappush(h, Job(c, n))
print([heapq.heappop(h).name for _ in range(3)])
print(Job(1, "x") == Job(1, "y"), sorted([Job(2, "b"), Job(1, "a")])[0].name)`,
      },
    ],
    explain:
      "O Python compara com a < b chamando a.__lt__(b). O @total_ordering lê o __eq__ e um dos operadores de ordem que você definiu e escreve os outros três por você. No primeiro exemplo, comparar tuplas (t, ident) dá a ordem por tempo e depois por id: a < b e a <= b são verdadeiros, a > b e a >= b são falsos, e == e != respondem como esperado. No segundo, o heapq tira os trabalhos do menor custo para o maior (a, c, e), e Job(1, x) == Job(1, y) é verdadeiro porque o __eq__ só olha o custo.",
  },
];

/** Section `iter_func`: generators and lazy iteration. */
const ITER_FUNC: readonly EntryDraft[] = [
  {
    id: "generators_yield",
    title: "Geradores com yield e yield from",
    signature: "def g(): yield x   yield from outro   next(g)   list(g)",
    complexity: "O(1) de memória por gerador, e cada valor custa o trecho até o próximo yield",
    example: p`def count(n):
    for i in range(n):
        yield i * i
g = count(4)
print(next(g), list(g))`,
    pitfalls: [
      "Um gerador só pode ser percorrido uma vez: depois de esgotado, list(g) devolve uma lista vazia.",
      "Nada do corpo roda até o primeiro next, então um erro dentro do gerador só aparece quando alguém consome.",
    ],
    tags: ["gerador", "yield", "yield from", "iterador", "lazy", "recursão com yield"],
    link: `${REF}reference/expressions.html#yield-expressions`,
    when: "Quando a sequência é grande ou infinita e você a consome aos poucos (percursos, Fibonacci, caminhos de uma busca), ou uma função recursiva precisa devolver vários valores.",
    examples: [
      {
        title: "yield from numa árvore e um gerador infinito",
        code: p`def tree_walk(g, u, p=-1):
    yield u
    for v in g[u]:
        if v != p:
            yield from tree_walk(g, v, u)


def fib():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b


g = [[1, 2], [0, 3], [0], [1]]
print(list(tree_walk(g, 0)))
f = fib()
print([next(f) for _ in range(10)])`,
      },
      {
        title: "Execução preguiçosa e esgotamento",
        code: p`def evens(n):
    print("start")
    for i in range(0, n, 2):
        yield i


g = evens(6)
print("created")
print(next(g))
print(list(g))
print(list(g))`,
      },
    ],
    explain:
      "Uma função com yield devolve um gerador sem executar nada; cada next(g) roda até o próximo yield, entrega o valor e fica pausado, guardando as variáveis. yield from outro repassa todos os valores de outro gerador. No primeiro exemplo, tree_walk visita 0, desce por 1 até 3 e só então vai a 2, e fib gera Fibonacci sem fim, de onde só se tira 10 valores. No segundo, created sai antes de start porque o corpo só começa no primeiro next; em seguida saem 0 e [2, 4], e o segundo list(g) é [] porque o gerador acabou.",
  },
  {
    id: "genexpr_next",
    title: "Generator expression contra lista e next() com padrão",
    signature: "sum(f(x) for x in a)   next((x for x in a if cond), default)",
    complexity: "O(n) de tempo; a lista gasta O(n) de memória e a expressão geradora gasta O(1)",
    example: p`a = [3, 8, 5, 12]
print(sum(x * x for x in a))
print(next((x for x in a if x > 6), -1), next((x for x in a if x > 99), -1))`,
    pitfalls: [
      "A generator expression se esgota depois de uma passada, então para percorrer duas vezes guarde uma lista.",
      "next(g) sem valor padrão levanta StopIteration quando o gerador acaba, então passe o segundo argumento ao procurar algo que pode não existir.",
    ],
    tags: [
      "generator expression",
      "next",
      "sum",
      "lista",
      "memória",
      "primeiro elemento",
      "preguiçoso",
    ],
    link: `${REF}reference/expressions.html#generator-expressions`,
    when: "Quando você só precisa somar, contar ou achar o primeiro elemento, sem guardar a lista inteira, e quando uma busca pode não achar nada.",
    examples: [
      {
        title: "Lista contra generator, esgotamento e primeiro elemento",
        code: p`n = 10**6
total = sum(i * i for i in range(n))
squares = [i * i for i in range(n)]
print(total == sum(squares), len(squares))
g = (i for i in range(5))
print(next(g), next(g), list(g), next(g, "fim"))
try:
    next(g)
except StopIteration:
    print("acabou")
first = next((i for i, x in enumerate([4, 7, 9]) if x % 2 == 1), None)
print(first)`,
      },
    ],
    explain:
      "A lista [i * i for ...] cria os n valores de uma vez e os guarda na memória; a expressão (i * i for ...) calcula um valor de cada vez e o descarta, então a memória fica constante (não medida aqui, porque sys.getsizeof não existe no PyPy). Na saída, True confirma que os dois jeitos dão a mesma soma e a lista tem 1000000 elementos. Do gerador de 0 a 4, os dois next tiram 0 e 1, list tira o resto e o terceiro next devolve o padrão fim sem erro; sem padrão ele levanta StopIteration, que aparece como acabou. O último next acha o primeiro índice ímpar: 1.",
  },
];

/** The new Python entries of T62, by section (ADR-T62-1). */
export const CLASSES: {
  readonly structures: readonly EntryDraft[];
  readonly sorting: readonly EntryDraft[];
  readonly iter_func: readonly EntryDraft[];
} = { structures: STRUCTURES, sorting: SORTING, iter_func: ITER_FUNC };
