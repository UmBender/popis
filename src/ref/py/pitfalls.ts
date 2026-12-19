import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python pitfalls section. */
export const PITFALLS_META: SectionMeta = {
  summary:
    "Armadilhas clássicas de referências, escopo, precisão e recursos pós-3.9 que derrubam soluções na WF.",
  intro:
    "Muitos bugs silenciosos em Python vêm do modelo de referências: `[[0] * m] * n` duplica o ponteiro da mesma linha, `def f(acc=[])` reutiliza a mesma lista entre chamadas e `lambda: i` captura a variável do laço por referência. Além disso, recursos do Python 3.10+ como `match/case` e `zip(..., strict=True)` causam `SyntaxError` ou `TypeError` no ambiente 3.9 da World Finals.",
  comparison: {
    caption: "Armadilhas frequentes e como corrigi-las em Python 3.9",
    head: ["Armadilha", "O que acontece", "Forma segura"],
    rows: [
      [
        "[[0] * m] * n",
        "Todas as linhas apontam para o mesmo objeto",
        "[[0] * m for _ in range(n)]",
      ],
      [
        "def f(acc=[]):",
        "Lista padrão é compartilhada entre chamadas",
        "def f(acc=None): acc = [] if acc is None else acc",
      ],
      [
        "a is b para int/str",
        "Compara identidade de objeto, não valor",
        "Use == (use 'is' apenas para None)",
      ],
      [
        "match / case e zip(strict=True)",
        "Inexistem no Python 3.9 (WF)",
        "Use if/elif e check len(a) == len(b)",
      ],
    ],
  },
};

/** Section 9: Python pitfalls in contests and post-3.9 syntax traps. */
export const PITFALLS: readonly EntryDraft[] = [
  {
    id: "shallow_matrix_mul",
    title: "Lista de listas com [[0]*m]*n",
    signature: "[[0] * m for _ in range(n)]  # nunca [[0] * m] * n",
    complexity: "O(n · m)",
    example: p`bad = [[0] * 3] * 2
bad[0][0] = 9
good = [[0] * 3 for _ in range(2)]
good[0][0] = 9
print(bad, good)`,
    pitfalls: [
      "[[0] * m] * n repete a referência da mesma linha n vezes, então mudar bad[0][0] muda todas as linhas.",
      "O mesmo vale para [[]] * n em lista de adjacência; escreva [[] for _ in range(n)].",
    ],
    tags: ["matriz", "referência", "alias", "grafo", "armadilha", "bug"],
    link: `${REF}faq/programming.html#how-do-i-create-a-multidimensional-list`,
    when: "Consulte ao criar qualquer tabela com mais de uma dimensão.",
    examples: [
      {
        title: "DP de caminhos com a tabela certa",
        code: c`n, m = 3, 4
dp = [[0] * m for _ in range(n)]
dp[0][0] = 1
for i in range(n):
    for j in range(m):
        if i:
            dp[i][j] += dp[i - 1][j]
        if j:
            dp[i][j] += dp[i][j - 1]
print(dp[-1])
ruim = [[0] * m] * n
print(ruim[0] is ruim[1], dp[0] is dp[1])`,
        explain:
          "`ruim[0] is ruim[1]` é `True` porque a multiplicação copia a referência da mesma sublista, enquanto a comprehension aloca `n` listas distintas.",
        annotations: [
          {
            code: "dp = [[0] * m for _ in range(n)]",
            note: "Avalia [0] * m a cada iteração, criando n listas independentes.",
          },
          {
            code: "ruim = [[0] * m] * n",
            note: "Repete n referências para a mesma lista interna.",
          },
        ],
      },
    ],
    explain:
      "A comprehension cria uma linha nova a cada volta. A multiplicação da lista externa repete a referência para a mesma linha, como o is mostra.",
    visuals: [
      {
        kind: "diagram",
        title: "Aliasing em bad = [[0] * 3] * 2 após bad[0][0] = 9",
        caption:
          "bad[0] e bad[1] apontam para a mesma sublista; alterar uma reflete imediatamente na outra.",
        diagram: {
          type: "memory",
          cells: [
            { value: "-> L0", label: "bad[0]", state: "wrong" },
            { value: "-> L0", label: "bad[1]", state: "wrong" },
            { value: "[9,0,0]", label: "L0 (única)", state: "warning" },
          ],
          ranges: [{ from: 0, to: 2, label: "mesma referência", tone: "wrong", position: "top" }],
        },
      },
      {
        kind: "annotated",
        title: "Comparação: [[0] * 3] * 2 vs list comprehension",
        lang: "python",
        rows: [
          {
            code: "bad = [[0] * 3] * 2; bad[0][0] = 9",
            note: "Altera L0 compartilhada: bad[0] e bad[1] viram [9, 0, 0].",
          },
          {
            code: "[[9, 0, 0], [9, 0, 0]]",
            note: "Ambas as linhas foram modificadas pelo mesmo ponteiro.",
            kind: "output",
          },
          {
            code: "good = [[0] * 3 for _ in range(2)]; good[0][0] = 9",
            note: "Cria duas listas separadas: só good[0] muda para [9, 0, 0].",
          },
        ],
      },
    ],
  },
  {
    id: "mutable_default_arg",
    title: "Argumento padrão mutável",
    signature: "def f(acc=None): acc = [] if acc is None else acc",
    example: p`def bad(x, acc=[]):
    acc.append(x); return acc
def good(x, acc=None):
    acc = [] if acc is None else acc; acc.append(x); return acc
print(bad(1), bad(2), good(1), good(2))`,
    pitfalls: [
      "O valor padrão é avaliado uma única vez na definição da função e compartilhado entre todas as chamadas.",
      "Em múltiplos casos de teste, um acc=[] vaza dados de um caso para o próximo.",
    ],
    tags: ["def", "padrão", "mutável", "vazar estado", "armadilha"],
    link: `${REF}tutorial/controlflow.html#default-argument-values`,
    when: "Consulte ao escrever uma função com parâmetro padrão que seja lista, dict ou set.",
    examples: [
      {
        title: "Memória que vaza entre casos de teste",
        code: c`def distintos(xs, visto=set()):
    visto.update(xs)
    return len(visto)

def certo(xs, visto=None):
    if visto is None:
        visto = set()
    visto.update(xs)
    return len(visto)

for caso in ([1, 2], [3], [1]):
    print(distintos(caso), certo(caso))`,
      },
    ],
    explain:
      "O padrão é criado uma única vez, na definição da função. A primeira versão acumula os casos anteriores e responde 2, 3, 3, enquanto a certa responde 2, 1, 1.",
  },
  {
    id: "shallow_vs_deep_copy",
    title: "Cópia rasa contra profunda",
    signature: "a.copy() / a[:]  # rasa;  copy.deepcopy(a)  # profunda",
    complexity: "O(n) rasa; O(total de nós) profunda",
    example: p`import copy
a = [[1, 2], [3, 4]]
shallow, deep = a.copy(), copy.deepcopy(a)
shallow[0][0] = 9
print(a[0][0], deep[0][0])`,
    pitfalls: [
      "a.copy(), list(a) e a[:] só copiam a lista externa, mantendo as mesmas sublistas internas por referência.",
      "copy.deepcopy é bem lento; para matriz 2D prefira [row[:] for row in a].",
    ],
    tags: ["copiar", "copy", "deepcopy", "referência", "clonar"],
    link: `${REF}library/copy.html`,
    when: "Consulte ao salvar uma cópia do estado antes de alterá-lo, como num backtracking.",
    examples: [
      {
        title: "Simular uma jogada sem estragar o tabuleiro",
        code: c`import copy

tab = [list("..."), list("...")]
rasa = tab[:]
linhas = [r[:] for r in tab]
funda = copy.deepcopy(tab)
tab[0][1] = "X"
tab[1] = list("OOO")
for nome, t in [("rasa", rasa), ("linhas", linhas), ("funda", funda)]:
    print(nome, ["".join(r) for r in t])`,
      },
    ],
    explain:
      "A cópia rasa compartilha as linhas, então vê a mudança dentro de uma linha, mas não a troca da linha inteira. Copiar cada linha basta para uma matriz e é mais rápido que deepcopy.",
  },
  {
    id: "is_vs_eq",
    title: "is contra ==",
    signature: "a == b  # valor;  a is None  # identidade de objeto",
    example: p`a, b = [1, 2], [1, 2]
c = a
print(a == b, a is b, a is c, None is None)`,
    pitfalls: [
      "is compara identidade na memória e muda entre CPython e PyPy para int e str, então nunca use is com números ou texto.",
      "Use is apenas com None (x is None, x is not None), e == para comparar valores.",
    ],
    tags: ["igualdade", "identidade", "none", "is", "armadilha"],
    link: `${REF}reference/expressions.html#is-not`,
    when: "Use is só para None e para identidade de objetos; valores se comparam com ==.",
    examples: [
      {
        title: "Sentinela e listas iguais",
        code: c`FALTA = object()

def pega(d, k, padrao=FALTA):
    v = d.get(k, padrao)
    return "falta" if v is FALTA else v

d = {"a": None, "b": 0}
print(pega(d, "a"), pega(d, "b"), pega(d, "c"))
x = [[1], [1]]
print(x[0] == x[1], x[0] is x[1])`,
      },
    ],
    explain:
      "Um objeto sentinela só é idêntico a ele mesmo, o que distingue chave ausente de valor None ou 0. Duas listas com o mesmo conteúdo são iguais, mas são objetos diferentes.",
  },
  {
    id: "float_comparison",
    title: "Comparação de float",
    signature: "math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)",
    example: p`import math
print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))
print(abs((0.1 + 0.2) - 0.3) < 1e-9)`,
    pitfalls: [
      "Nunca compare floats com == por causa do arredondamento binário (0.1 + 0.2 != 0.3).",
      "Em geometria, prefira produto vetorial e distâncias ao quadrado em inteiros para evitar qualquer eps.",
    ],
    tags: ["float", "eps", "isclose", "precisão", "geometria", "armadilha"],
    link: `${REF}library/math.html#math.isclose`,
    when: "Consulte sempre que a decisão depender da igualdade entre reais.",
    examples: [
      {
        title: "Ponto sobre o círculo",
        code: c`import math

x, y = math.cos(1.0) * 5, math.sin(1.0) * 5
d2 = x * x + y * y
print(math.isclose(d2, 25.0, rel_tol=1e-9))
print(math.isclose(1e-12, 0.0), math.isclose(1e-12, 0.0, abs_tol=1e-9))
print(round(0.1 + 0.2, 9) == 0.3, 3 * 3 + 4 * 4 == 5 * 5)`,
      },
    ],
    explain:
      "Resultados de cálculos em float se comparam com tolerância. Perto de zero a tolerância relativa não ajuda e é preciso abs_tol. Quando tudo é inteiro, compare quadrados sem usar raiz.",
  },
  {
    id: "match_case",
    title: "match / case",
    signature: "match cmd: case ('add', x): ...  # Python 3.10+",
    example: p`cmd = ("add", 5)
match cmd:
    case ("add", x):
        print(x + 1)
    case _:
        print(0)`,
    pitfalls: [
      "Pattern matching só entrou no Python 3.10 e dá SyntaxError no juiz da WF (PyPy3 7.3.15 / 3.9).",
      "Na WF, use if / elif / else ou um dict de funções.",
    ],
    tags: ["match", "case", "switch", "pattern matching", "python 3.10"],
    since: "Python 3.10",
    judge: true,
    link: `${REF}reference/compound_stmts.html`,
    when: "Use em juiz com Python 3.10 ou mais novo para despachar comandos por formato.",
    examples: [
      {
        title: "Interpretar operações de uma pilha",
        code: c`st = []
for linha in ["push 4", "push 9", "add", "dup", "pop 2", "?"]:
    match linha.split():
        case ["push", n]:
            st.append(int(n))
        case ["add"]:
            st.append(st.pop() + st.pop())
        case ["dup"]:
            st.append(st[-1])
        case ["pop", n] if int(n) <= len(st):
            del st[-int(n):]
        case _:
            print("erro:", linha)
    print(st)`,
      },
    ],
    explain:
      "Cada case compara o formato da lista e dá nomes às partes, e o if acrescenta uma condição. O que não casa com nenhum cai no coringa _.",
  },
  {
    id: "zip_strict",
    title: "zip(..., strict=True)",
    signature: "zip(a, b, strict=True)  # Python 3.10+",
    example: p`print(list(zip([1, 2], [10, 20], strict=True)))`,
    pitfalls: [
      "O argumento strict=True só entrou no Python 3.10 e lança TypeError no Python 3.9 da WF.",
      "Na 3.9, verifique assert len(a) == len(b) antes de chamar zip(a, b).",
    ],
    tags: ["zip", "strict", "python 3.10", "armadilha"],
    since: "Python 3.10",
    judge: true,
    link: `${REF}library/functions.html#zip`,
    when: "Use em juiz com Python 3.10 ou mais novo quando as sequências deveriam ter o mesmo tamanho.",
    examples: [
      {
        title: "Detectar dados desalinhados",
        code: c`nomes = ["ana", "bia"]
for notas in ([9, 8], [9]):
    try:
        print(dict(zip(nomes, notas, strict=True)))
    except ValueError:
        print("tamanhos diferentes")
print(dict(zip(nomes, [7])))`,
      },
    ],
    explain:
      "Com strict=True, a diferença de tamanho vira ValueError. Sem ele, o zip corta em silêncio na sequência mais curta.",
  },
  {
    id: "late_binding_closure",
    title: "Captura tardia em lambda",
    signature: "funcs = [lambda i=i: i for i in range(n)]",
    example: p`bad = [lambda: i for i in range(3)]
good = [lambda i=i: i for i in range(3)]
print([f() for f in bad], [f() for f in good])`,
    pitfalls: [
      "Todas as lambdas do laço devolvem o mesmo valor → a closure guarda a variável i, não o valor, e só lê i quando é chamada → fixe o valor na criação com lambda i=i: i ou com uma função fábrica.",
      "Uma chamada com um argumento a mais muda o resultado sem erro → com lambda i=i, o i virou parâmetro e o argumento posicional o sobrescreve → use functools.partial ou uma fábrica def vezes(k) quando a função recebe argumentos.",
    ],
    tags: ["lambda", "closure", "escopo", "laço", "armadilha"],
    link: `${REF}faq/programming.html#why-do-lambdas-defined-in-a-loop-with-different-values-all-return-the-same-result`,
    when: "Consulte ao criar funções ou lambdas dentro de um laço.",
    whenNot:
      "Não precisa de nada disso quando a lambda é chamada na mesma volta do laço, como em sorted(a, key=lambda x: x[k]) dentro do corpo. Prefira functools.partial ou uma função fábrica ao i=i quando a função recebe argumentos posicionais.",
    io: [
      "Entrada: uma lambda ou def criada num laço ou numa compreensão, que usa a variável do laço ou outra variável de fora.",
      "Saída: a função lê a variável na hora da chamada, não na hora em que foi criada; com i=i, o valor da criação fica guardado no padrão.",
      "Bordas: depois do laço, todas veem o último valor (2 em range(3)); se o laço não roda nenhuma vez, não há funções; numa compreensão, a variável não existe fora dela, mas as closures a enxergam do mesmo jeito.",
      "Efeitos: nenhum na criação; num for comum, reatribuir a variável depois do laço (i = 99) muda o que as funções sem i=i devolvem.",
    ].join("\n"),
    examples: [
      {
        title: "Tabela de operações",
        code: c`ops = {}
for k in (2, 3, 10):
    ops[k] = lambda x: x * k
print([f(1) for f in ops.values()])

def vezes(k):
    return lambda x: x * k

ops = {k: vezes(k) for k in (2, 3, 10)}
print([f(1) for f in ops.values()])`,
      },
    ],
    explain:
      "A lambda busca k quando é chamada, e no fim do laço ele vale 10 para todas. Criando cada função dentro de outra, cada uma guarda o seu próprio k.",
    visuals: [
      {
        kind: "annotated",
        title: "Captura da variável contra captura do valor",
        lang: "python",
        rows: [
          {
            code: "bad = [lambda: i for i in range(3)]",
            note: "Cada lambda guarda a variável i da compreensão, não o valor daquela volta.",
          },
          {
            code: "good = [lambda i=i: i for i in range(3)]",
            note: "O padrão i=i é avaliado na criação, então cada lambda leva o seu valor.",
          },
          {
            code: "print([f() for f in bad], [f() for f in good])",
            note: "Na chamada, a compreensão já terminou com i = 2.",
          },
          {
            code: "[2, 2, 2] [0, 1, 2]",
            note: "bad vê o último valor; good, o valor de cada volta.",
            kind: "output",
          },
        ],
      },
    ],
  },
  {
    id: "modify_while_iterating",
    title: "Alterar coleção durante o for",
    signature: "a = [x for x in a if keep(x)]  # ou for k in list(d):",
    example: p`a = [1, 2, 3, 4]
b = [x for x in a if x % 2 == 1]
d = {1: "a", 2: "b"}
for k in list(d):
    if k % 2 == 0: del d[k]
print(b, d)`,
    pitfalls: [
      "Remover itens de uma list durante for x in a pula elementos vizinhos sem dar erro.",
      "Inserir ou apagar chaves de um dict ou set durante a iteração lança RuntimeError; itere sobre list(d).",
    ],
    tags: ["iterar", "remover", "for", "runtimeerror", "armadilha"],
    link: `${REF}tutorial/controlflow.html#for-statements`,
    when: "Consulte ao remover itens de uma lista, dict ou set que está sendo percorrido.",
    examples: [
      {
        title: "O bug do remove dentro do for",
        code: c`a = [2, 4, 6, 7, 8]
for x in a:
    if x % 2 == 0:
        a.remove(x)
print(a)
s = {1, 2, 3, 4}
for x in list(s):
    if x % 2 == 0:
        s.discard(x)
print(sorted(s))
try:
    for x in s:
        s.add(x + 10)
except RuntimeError:
    print("mudou de tamanho")`,
      },
    ],
    explain:
      "Remover durante o for desloca os itens e faz o laço pular o vizinho do removido: o 4, que é par, sobrevive. Percorrer uma cópia resolve, e alterar o tamanho de um set em uso levanta RuntimeError.",
  },
];
