import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python itertools and functools section. */
export const ITER_FUNC_META: SectionMeta = {
  summary:
    "Iteradores preguiçosos de `itertools` e memoização com `functools` compatíveis com Python 3.9.",
  intro:
    "As funções de `itertools` operam sob demanda em O(1) de memória extra: `accumulate(a, initial=0)` monta somas de prefixo, `groupby` agrupa apenas elementos consecutivos iguais e `product`/`permutations`/`combinations` geram combinações sem alocar listas gigantes. Já `functools.lru_cache` / `@cache` (disponível desde o Python 3.9) acelera DP recursiva pequena, mas no PyPy tabelas iterativas planas continuam mais rápidas.",
  comparison: {
    caption: "Ferramentas de itertools e functools em Python 3.9",
    head: ["Ferramenta", "Complexidade", "Memória extra", "Cuidado principal"],
    rows: [
      [
        "accumulate(a, initial=0)",
        "O(n)",
        "O(n) se converter em list",
        "Exige initial=0 para indexação [l, r) sem if",
      ],
      [
        "groupby(it, key=...)",
        "O(n)",
        "O(1) por grupo",
        "Só junta vizinhos iguais; ordene antes se precisar",
      ],
      [
        "@lru_cache(maxsize=None)",
        "O(1) por estado",
        "O(estados)",
        "Argumentos hashable; chame cache_clear() entre casos",
      ],
      ["pairwise(a) (3.10+)", "O(n)", "O(1)", "Não existe na WF (3.9); use zip(a, a[1:])"],
    ],
  },
};

/** Section 6: itertools and functools helpers used in contests. */
export const ITER_FUNC: readonly EntryDraft[] = [
  {
    id: "accumulate",
    title: "itertools.accumulate",
    signature: "from itertools import accumulate;  list(accumulate(a, initial=0))",
    complexity: "O(n)",
    example: p`from itertools import accumulate
a = [3, 1, 4, 1, 5]
pref = list(accumulate(a, initial=0))
print(pref, pref[4] - pref[1])`,
    pitfalls: [
      "initial=0 (Python 3.8+) coloca o zero inicial para que pref[r] - pref[l] dê a soma em [l, r).",
      "Também aceita operador como max ou operator.mul no segundo argumento.",
    ],
    tags: ["soma de prefixos", "prefix sum", "acumulado", "itertools"],
    since: "Python 3.8",
    pair: "cpp/partial_sum",
    link: `${REF}library/itertools.html#itertools.accumulate`,
    when: "Use para somas de prefixo ou qualquer acumulado de uma sequência.",
    examples: [
      {
        title: "Saldo, máximo corrente e consultas",
        code: c`from itertools import accumulate

mov = [100, -30, -90, 50]
saldo = list(accumulate(mov))
print(saldo, min(saldo))
print(list(accumulate([2, 7, 1, 8, 3], max)))
p = list(accumulate(mov, initial=0))
print(p[4] - p[1])`,
        explain:
          "`initial=0` adiciona um zero no início do vetor de prefixos, garantindo que qualquer intervalo `[l, r)` seja `p[r] - p[l]`.",
        annotations: [
          {
            code: "list(accumulate([2, 7, 1, 8, 3], max))",
            note: "Aceita qualquer operador binário associativo no 2º argumento.",
          },
          {
            code: "p = list(accumulate(mov, initial=0))",
            note: "Gera n + 1 prefixos começando em 0.",
          },
        ],
      },
    ],
    explain:
      "Cada item do resultado combina todos até ali, por soma ou pela função dada. Com initial=0 a lista ganha um zero na frente, e a soma de um trecho é a diferença de dois prefixos.",
    visuals: [
      {
        kind: "diagram",
        title: "Somas de prefixo com accumulate(a, initial=0)",
        caption:
          "Para a = [3, 1, 4, 1, 5], pref[4] - pref[1] = 9 - 3 = 6 calcula a soma do trecho [1, 4).",
        diagram: {
          type: "memory",
          cells: [
            { value: "0", label: "p[0]", state: "free" },
            { value: "3", label: "p[1]", state: "used" },
            { value: "4", label: "p[2]", state: "active" },
            { value: "8", label: "p[3]", state: "active" },
            { value: "9", label: "p[4]", state: "active" },
            { value: "14", label: "p[5]", state: "used" },
          ],
          ranges: [
            {
              from: 1,
              to: 4,
              label: "a[1..4) -> pref[4] - pref[1] = 6",
              tone: "correct",
              position: "top",
              halfOpen: true,
            },
          ],
        },
      },
    ],
  },
  {
    id: "product",
    title: "itertools.product",
    signature: "product(a, b);  product(range(k), repeat=n)",
    complexity: "O(produto dos tamanhos)",
    example: p`from itertools import product
print(list(product([0, 1], repeat=3)))
print(list(product("ab", [1, 2])))`,
    pitfalls: [
      "Substitui n laços aninhados e gera todas as k^n tuplas em ordem lexicográfica.",
      "Consuma no for sem chamar list() quando o produto cartesiano for grande.",
    ],
    tags: ["produto cartesiano", "força bruta", "máscara", "itertools", "repeat"],
    link: `${REF}library/itertools.html#itertools.product`,
    when: "Use no lugar de vários for aninhados, ou quando o número de níveis é variável.",
    examples: [
      {
        title: "Todas as senhas e a melhor combinação",
        code: c`from itertools import product

for t in product("ab", repeat=2):
    print("".join(t), end=" ")
print()
dados = [[1, 6], [2, 5], [3, 4]]
somas = [sum(t) for t in product(*dados)]
print(len(somas), somas.count(10))`,
      },
    ],
    explain:
      "repeat=2 equivale a dois laços sobre a mesma sequência, com o da direita variando mais rápido. Com o asterisco, cada lista vira um nível: 8 combinações, e só uma delas soma 10.",
  },
  {
    id: "permutations",
    title: "itertools.permutations",
    signature: "permutations(iterável, r=None)",
    complexity: "O(n! / (n - r)!)",
    example: p`from itertools import permutations
print(["".join(t) for t in permutations("abc")])
print(len(list(permutations(range(4), 2))))`,
    pitfalls: [
      "Com elementos repetidos, permutations gera duplicatas por posição, ao contrário do next_permutation do C++.",
      "Para permutações únicas com repetidos, envolva em set() ou implemente next_permutation.",
    ],
    tags: ["permutação", "força bruta", "todas as ordens", "itertools"],
    pair: "cpp/next_permutation",
    link: `${REF}library/itertools.html#itertools.permutations`,
    when: "Use para testar todas as ordens quando há poucos itens.",
    examples: [
      {
        title: "Atribuir tarefas a pessoas com custo mínimo",
        code: c`from itertools import permutations

custo = [[9, 2, 7], [6, 4, 3], [5, 8, 1]]
melhor = min(permutations(range(3)), key=lambda p: sum(custo[i][p[i]] for i in range(3)))
print(melhor, sum(custo[i][melhor[i]] for i in range(3)))
print(len(set(permutations("aab"))))`,
      },
    ],
    explain:
      "Cada permutação diz qual tarefa vai para cada pessoa, e min com key acha a mais barata, de custo 9. Itens iguais são tratados como diferentes, por isso o set reduz as 6 de aab a 3.",
  },
  {
    id: "combinations",
    title: "itertools.combinations",
    signature: "combinations(iterável, r);  combinations_with_replacement(iterável, r)",
    complexity: "O(C(n, r))",
    example: p`from itertools import combinations, combinations_with_replacement
print(list(combinations([1, 2, 3, 4], 2)))
print(list(combinations_with_replacement("ab", 2)))`,
    pitfalls: [
      "Escolhe r elementos sem repetição na ordem de entrada, em tuplas imutáveis.",
      "Use combinations_with_replacement quando o mesmo elemento pode aparecer mais de uma vez.",
    ],
    tags: ["combinação", "subconjuntos", "escolher", "itertools"],
    link: `${REF}library/itertools.html#itertools.combinations`,
    when: "Use para escolher k itens sem importar a ordem.",
    examples: [
      {
        title: "Trios que formam triângulo",
        code: c`from itertools import combinations, combinations_with_replacement

lados = [2, 3, 4, 7]
ok = [t for t in combinations(lados, 3) if t[0] + t[1] > t[2]]
print(ok)
print(sum(1 for _ in combinations_with_replacement(range(1, 7), 2)))`,
      },
    ],
    explain:
      "Os trios saem na ordem da entrada; como ela está ordenada, basta testar os dois menores contra o maior, e só 2 3 4 serve. Com repetição, dois dados têm 21 resultados.",
  },
  {
    id: "groupby",
    title: "itertools.groupby",
    signature: "for k, grp in groupby(iterável, key=None): ...",
    complexity: "O(n)",
    example: p`from itertools import groupby
s = "aaabbcaaa"
runs = [(k, sum(1 for _ in g)) for k, g in groupby(s)]
print(runs)`,
    pitfalls: [
      "Agrupa só elementos iguais consecutivos (run-length encoding), então ordene antes se quiser juntar todos os iguais.",
      "O iterador grp de cada grupo vence assim que o laço avança para o próximo grupo.",
    ],
    tags: ["agrupar", "rle", "blocos", "consecutivos", "itertools", "duplicatas"],
    pair: "cpp/unique_erase",
    link: `${REF}library/itertools.html#itertools.groupby`,
    when: "Use para juntar itens vizinhos que têm a mesma chave.",
    examples: [
      {
        title: "Comprimir e agrupar por inicial",
        code: c`from itertools import groupby

s = "wwwbwwbb"
print("".join(f"{len(list(g))}{c}" for c, g in groupby(s)))
nomes = sorted(["bia", "ana", "beto", "alex"])
for letra, g in groupby(nomes, key=lambda n: n[0]):
    print(letra, list(g))`,
      },
    ],
    explain:
      "Um grupo novo começa sempre que a chave muda, então w aparece em dois grupos. Para juntar todos os de mesma inicial, a lista precisa estar ordenada antes.",
    visuals: [
      {
        kind: "steps",
        title: 'Grupos consecutivos gerados por groupby("aaabbcaaa")',
        caption: "A chave 'a' aparece em dois blocos separados porque há 'bbc' no meio.",
        columns: ["Bloco", "Chave k", "Itens consumidos de g"],
        rows: [
          { cells: ["1", "'a'", "['a', 'a', 'a'] (3)"] },
          { cells: ["2", "'b'", "['b', 'b'] (2)"] },
          { cells: ["3", "'c'", "['c'] (1)"] },
          { cells: ["4", { text: "'a' (novo grupo)", tone: "warning" }, "['a', 'a', 'a'] (3)"] },
        ],
      },
    ],
  },
  {
    id: "chain",
    title: "itertools.chain",
    signature: "chain(a, b);  chain.from_iterable(lista_de_listas)",
    complexity: "O(total de elementos), O(1) de memória",
    example: p`from itertools import chain
grid = [[1, 2], [3], [4, 5]]
print(list(chain.from_iterable(grid)))
print(list(chain([1, 2], (3, 4))))`,
    pitfalls: [
      "Achatar uma lista de listas com sum(grid, []) custa O(n²); use chain.from_iterable para O(n).",
      "chain.from_iterable aceita um gerador sem materializar as listas externas.",
    ],
    tags: ["achatar", "flatten", "concatenar", "itertools"],
    link: `${REF}library/itertools.html#itertools.chain`,
    when: "Use para percorrer várias sequências como se fossem uma, sem concatenar.",
    examples: [
      {
        title: "Achatar listas e somar tudo",
        code: c`from itertools import chain

semana = [[3, 1], [], [4, 1, 5]]
print(list(chain.from_iterable(semana)))
print(sum(chain.from_iterable(semana)), max(chain([0], *semana)))
for x in chain("ab", [1], (2.5,)):
    print(x, end=" ")
print()`,
      },
    ],
    explain:
      "from_iterable recebe uma sequência de sequências, e a lista vazia some. chain aceita tipos diferentes e produz os itens sob demanda.",
  },
  {
    id: "lru_cache",
    title: "functools.lru_cache e cache",
    signature: "@lru_cache(maxsize=None)  # ou @cache (Python 3.9)",
    complexity: "O(1) médio por estado memoizado",
    example: p`from functools import cache
@cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
print(fib(30), fib.cache_info().currsize)`,
    pitfalls: [
      "functools.cache existe no Python 3.9 (equivale a lru_cache(maxsize=None)) e é válido na WF.",
      "Todos os argumentos precisam ser hashable (int, str, tuple), nunca list, e chame f.cache_clear() entre casos de teste.",
      "Em PyPy, DP iterativa com lista plana costuma ser muito mais rápida e gasta menos memória.",
    ],
    tags: ["memoização", "dp", "cache", "lru_cache", "functools"],
    since: "Python 3.9",
    link: `${REF}library/functools.html#functools.cache`,
    when: "Use para memoizar uma recursão de DP sem montar a tabela.",
    examples: [
      {
        title: "Caminhos numa grade com bloqueios",
        code: c`from functools import lru_cache

g = ["...", ".#.", "...", "..."]

@lru_cache(maxsize=None)
def f(i, j):
    if i >= len(g) or j >= len(g[0]) or g[i][j] == "#":
        return 0
    if i == len(g) - 1 and j == len(g[0]) - 1:
        return 1
    return f(i + 1, j) + f(i, j + 1)

print(f(0, 0))
f.cache_clear()
print(f.cache_info().currsize)`,
      },
    ],
    explain:
      "Cada par (i, j) é calculado uma vez e guardado. Há 4 caminhos desviando da parede. Entre casos de teste com grades diferentes, cache_clear zera o que foi guardado.",
    visuals: [
      {
        kind: "annotated",
        title: "Ciclo de vida da memoização com @lru_cache(maxsize=None)",
        caption:
          "Em múltiplos casos de teste, limpar o cache evita reaproveitar estados da instância anterior.",
        lang: "python",
        rows: [
          {
            code: "@lru_cache(maxsize=None)",
            note: "Armazena resultados por tupla de argumentos (exige tipos hashable).",
          },
          { code: "def f(i, j): ...", note: "Cada estado (i, j) é avaliado uma única vez." },
          {
            code: "f.cache_clear()",
            note: "Obrigatório ao trocar de caso de teste se f lê variáveis globais como g.",
          },
        ],
      },
    ],
  },
  {
    id: "reduce",
    title: "functools.reduce",
    signature: "from functools import reduce;  reduce(fn, iterável, inicial)",
    complexity: "O(n)",
    example: p`from functools import reduce
import operator
a = [2, 3, 4]
print(reduce(operator.mul, a, 1), reduce(operator.xor, [5, 3, 5]))`,
    pitfalls: [
      "Sem valor inicial, reduce em iterável vazio lança TypeError.",
      "Para soma use sum() e para produto use math.prod() (3.8+), que rodam em C e são mais rápidos.",
    ],
    tags: ["dobrar", "fold", "functools", "xor", "produto"],
    pair: "cpp/accumulate",
    link: `${REF}library/functools.html#functools.reduce`,
    when: "Use para combinar todos os itens com uma operação que não tem função pronta.",
    examples: [
      {
        title: "mdc de uma lista e composição de dígitos",
        code: c`from functools import reduce
import math

print(reduce(math.gcd, [48, 180, 600]))
print(reduce(lambda n, d: n * 10 + d, [3, 0, 7]))
print(reduce(lambda a, b: a | b, [{1}, {2, 3}, {1, 4}], set()))
print(reduce(max, [], -1))`,
      },
    ],
    explain:
      "O resultado de cada passo é o primeiro argumento do próximo. O valor inicial, quando dado, também é a resposta para uma lista vazia, como o -1.",
  },
  {
    id: "pairwise",
    title: "itertools.pairwise",
    signature: "from itertools import pairwise;  for a, b in pairwise(xs):",
    complexity: "O(n)",
    example: p`from itertools import pairwise
a = [10, 13, 19, 20]
print([y - x for x, y in pairwise(a)])`,
    pitfalls: [
      "Só entrou no Python 3.10 e não existe na WF (3.9).",
      "Na 3.9, escreva zip(a, a[1:]) ou for i in range(len(a) - 1).",
    ],
    tags: ["pares adjacentes", "diferenças", "itertools", "python 3.10"],
    since: "Python 3.10",
    judge: true,
    link: `${REF}library/itertools.html`,
    when: "Use em juiz com Python 3.10 ou mais novo para olhar pares de vizinhos.",
    examples: [
      {
        title: "Comprimento de um caminho",
        code: c`from itertools import pairwise

p = [(0, 0), (3, 4), (3, 10), (0, 14)]
print(sum(abs(x2 - x1) + abs(y2 - y1) for (x1, y1), (x2, y2) in pairwise(p)))
print(all(a <= b for a, b in pairwise([1, 2, 2, 5])))
print(list(pairwise("a")))`,
      },
    ],
    explain:
      "Cada item é emparelhado com o seguinte, então n itens dão n - 1 pares, e com um só não há nenhum. A distância de Manhattan total é 20.",
  },
  {
    id: "zip_enumerate",
    title: "zip e enumerate",
    signature: "for i, x in enumerate(a):  for x, y in zip(a, b):",
    complexity: "O(n)",
    example: p`names = ["a", "b", "c"]
vals = [10, 20]
print(list(enumerate(names, start=1)))
print(list(zip(names, vals)))`,
    pitfalls: [
      "zip para no iterável mais curto em silêncio; para preencher com padrão use itertools.zip_longest.",
      "zip(*matriz) transpõe uma matriz em uma linha.",
    ],
    tags: ["índice", "transpor", "iterar", "enumerate", "zip"],
    pair: "cpp/views_enumerate",
    link: `${REF}library/functions.html#enumerate`,
    when: "Use enumerate quando precisa do índice e zip para andar em duas listas juntas.",
    examples: [
      {
        title: "Diferenças e posição do primeiro erro",
        code: c`gabarito, resposta = "abcde", "abxdy"
erros = [i for i, (g, r) in enumerate(zip(gabarito, resposta), 1) if g != r]
print(erros)
v = [4, 9, 11, 20]
print([b - a for a, b in zip(v, v[1:])])
pos = {x: i for i, x in enumerate(v)}
print(pos[11])`,
      },
    ],
    explain:
      "O segundo argumento de enumerate define o primeiro índice. zip para na sequência mais curta, o que torna zip(v, v[1:]) a forma de comparar vizinhos.",
  },
  {
    id: "any_all_min_max",
    title: "min, max, sum, any e all",
    signature: "min(a, key=..., default=...);  any(cond for x in a)",
    complexity: "O(n), com curto-circuito em any e all",
    example: p`a = [4, 9, 2, 9]
best = max(range(len(a)), key=a.__getitem__)
print(a[best], best, any(x > 8 for x in a), all(x > 0 for x in a))`,
    pitfalls: [
      "min() e max() em iterável vazio lançam ValueError a menos que você passe default=.",
      "any([]) é False e all([]) é True (vacuamente verdadeiro).",
    ],
    tags: ["mínimo", "máximo", "argmax", "argmin", "any", "all", "sum"],
    pair: "cpp/min_max_element",
    link: `${REF}library/functions.html#max`,
    when: "Use para respostas de sim ou não e para extremos com um critério próprio.",
    examples: [
      {
        title: "Validar uma grade e achar o ponto mais próximo",
        code: c`g = ["..#", "...", "#.."]
print(any("#" in linha for linha in g), all(len(linha) == 3 for linha in g))
p = [(5, 5), (-1, 2), (2, -1)]
print(min(p, key=lambda q: q[0] ** 2 + q[1] ** 2))
print(max([], default=0), all([]), any([]))`,
      },
    ],
    explain:
      "any e all param assim que a resposta está decidida. Com empate na distância, min devolve o primeiro, (-1, 2). Em sequência vazia, default evita o erro, all é verdadeiro e any é falso.",
  },
];
