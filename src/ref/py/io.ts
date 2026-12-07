import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python I/O section. */
export const IO_META: SectionMeta = {
  summary: "Leitura e escrita rápidas para evitar TLE em entradas com 10^5 linhas ou mais.",
  intro:
    "Em maratonas, `input()` e `print()` linha a linha costumam estourar o tempo quando há mais de 10^4 operações — tanto em CPython quanto em PyPy. Trocar para `sys.stdin.readline`, ler tudo em bytes com `sys.stdin.buffer.read().split()` e acumular a saída antes de um único `sys.stdout.write` resolve quase todos os gargalos de E/S; apenas problemas interativos exigem leitura linha a linha com `flush=True`.",
  comparison: {
    caption: "Estratégias de entrada e saída em Python 3.9 / PyPy",
    head: ["Método", "Velocidade", "Interativo?", "Quando usar"],
    rows: [
      ["input() / print()", "Lenta (~10^4 ops)", "Sim", "Entradas pequenas ou protótipo rápido"],
      [
        "sys.stdin.readline",
        "Rápida (~10^5 linhas)",
        "Sim",
        "Leitura linha a linha ou protocolo interativo",
      ],
      [
        "sys.stdin.buffer.read().split()",
        "Muito rápida",
        "Não (espera EOF)",
        "Grandes volumes em tokens sem depender de linhas",
      ],
      [
        'sys.stdout.write("\\n".join(out))',
        "Muito rápida",
        "Com flush()",
        "Saídas com dezenas de milhares de linhas",
      ],
    ],
  },
};

/** Section 1: fast input and output for Python contests. */
export const IO: readonly EntryDraft[] = [
  {
    id: "stdin_readline",
    title: "sys.stdin.readline",
    signature: "input = sys.stdin.readline",
    complexity: "O(tamanho da linha)",
    example: p`import sys
input = sys.stdin.readline
n = int(input())
s = input().strip()
print(n, s)`,
    input: "3\nmaratona\n",
    pitfalls: [
      "Mantém o '\\n' no fim da string, então chame .strip() ao ler texto (int() e split() já ignoram).",
      "Trocar input() por sys.stdin.readline no topo do arquivo acelera leituras com 10^5 linhas.",
    ],
    tags: ["io rápido", "fast io", "readline", "input", "linha"],
    pair: "cpp/sync_with_stdio",
    link: `${REF}library/sys.html#sys.stdin`,
    when: "Use quando a entrada tem muitas linhas e o input() padrão fica lento.",
    examples: [
      {
        title: "Várias consultas de soma",
        code: c`import sys
input = sys.stdin.readline

q = int(input())
out = []
for _ in range(q):
    l, r = map(int, input().split())
    out.append((r - l + 1) * (l + r) // 2)
print(*out, sep="\n")`,
        input: "3\n1 10\n5 5\n1 1000000\n",
        explain:
          "Redefinir `input = sys.stdin.readline` acelera a leitura mantendo a sintaxe limpa, e acumular as respostas em `out` reduz a quantidade de chamadas de escrita.",
        annotations: [
          {
            code: "input = sys.stdin.readline",
            note: "Substitui o input padrão por leitura direta do buffer.",
          },
          {
            code: 'print(*out, sep="\\n")',
            note: "Imprime todas as respostas acumuladas de uma vez.",
          },
        ],
      },
    ],
    explain:
      "Trocar o nome input pelo readline mantém o código igual e acelera a leitura. Cada consulta usa a fórmula da soma de l a r, e as respostas são impressas de uma vez no fim.",
  },
  {
    id: "stdin_buffer_split",
    title: "sys.stdin.buffer.read().split()",
    signature: "data = sys.stdin.buffer.read().split()",
    complexity: "O(bytes da entrada)",
    example: p`import sys
data = sys.stdin.buffer.read().split()
n = int(data[0])
nums = list(map(int, data[1:1 + n]))
print(sum(nums))`,
    input: "4\n10 20\n30 40\n",
    pitfalls: [
      "Lê tudo em bytes de uma vez, que é a forma mais rápida em PyPy e funciona direto com int().",
      "Se precisar de strings, decodifique com .decode() ou leia sys.stdin.read().split().",
      "Não serve em problemas interativos, porque espera o EOF antes de devolver.",
    ],
    tags: ["fast io", "buffer", "eof", "tokens", "ler tudo"],
    pair: "cpp/read_until_eof",
    link: `${REF}library/sys.html#sys.stdin`,
    when: "Use quando a entrada é enorme e a divisão em linhas não importa.",
    examples: [
      {
        title: "Ler um grafo inteiro de uma vez",
        code: c`import sys

data = sys.stdin.buffer.read().split()
n, m = int(data[0]), int(data[1])
grau = [0] * (n + 1)
for x in data[2:2 + 2 * m]:
    grau[int(x)] += 1
print(*grau[1:])`,
        input: "4 3\n1 2\n2 3\n2 4\n",
        explain:
          "A entrada inteira vira uma sequência única de bytes separados por espaço, permitindo indexar vértices e arestas sem parsear linha a linha.",
      },
    ],
    visuals: [
      {
        kind: "annotated",
        title: "Fluxo de leitura em bloco com buffer.read().split()",
        caption: "Cada linha mostra como os bytes da entrada viram tokens prontos para int().",
        lang: "python",
        rows: [
          {
            code: "data = sys.stdin.buffer.read().split()",
            note: "Lê todo o stdin em bytes de uma só vez e quebra em tokens.",
          },
          {
            code: "n, m = int(data[0]), int(data[1])",
            note: "int() aceita bytes diretamente, evitando decodificar para str.",
          },
          {
            code: "for x in data[2:2 + 2 * m]: grau[int(x)] += 1",
            note: "Percorre apenas os 2m tokens das arestas sem criar cópias de strings.",
          },
          {
            code: "4 3\\n1 2\\n2 3\\n2 4 -> [b'4', b'3', b'1', b'2', ...]",
            note: "Quebras de linha e espaços múltiplos são tratados igualmente.",
            kind: "output",
          },
        ],
      },
    ],
    explain:
      "read() traz tudo em bytes, e split() separa por qualquer espaço ou quebra de linha. Os dados ficam numa lista só, e o int aceita os bytes direto. O vértice 2 tem grau 3.",
  },
  {
    id: "token_iter",
    title: "Leitor de tokens com iter",
    signature: "it = iter(sys.stdin.buffer.read().split());  int(next(it))",
    complexity: "O(1) por token",
    example: p`import sys
it = iter(sys.stdin.buffer.read().split())
n = int(next(it))
pairs = [(int(next(it)), int(next(it))) for _ in range(n)]
print(pairs)`,
    input: "2\n1 5\n3 7\n",
    pitfalls: [
      "Evita manter um índice manual na lista de tokens e ignora quebras de linha arbitrárias.",
      "Chamar next(it) depois do último token lança StopIteration.",
    ],
    tags: ["iter", "next", "scanner", "tokens", "template"],
    link: `${REF}library/functions.html#iter`,
    when: "Use quando o formato mistura tamanhos e listas e controlar índices ficaria confuso.",
    examples: [
      {
        title: "Vários casos de teste",
        code: c`import sys

it = iter(sys.stdin.buffer.read().split())
for caso in range(int(next(it))):
    n = int(next(it))
    xs = [int(next(it)) for _ in range(n)]
    nome = next(it).decode()
    print(nome, n, max(xs))`,
        input: "2\n3 4 9 1 alfa\n1 7\nbeta\n",
      },
    ],
    explain:
      "Cada next consome o próximo token, não importa em que linha esteja. Os tokens são bytes, então o texto precisa de decode() antes de ser impresso como string.",
  },
  {
    id: "map_int",
    title: "map(int, ...)",
    signature: "a, b = map(int, input().split());  xs = list(map(int, input().split()))",
    complexity: "O(k) para k números",
    example: p`import sys
a, b = map(int, sys.stdin.readline().split())
xs = list(map(int, sys.stdin.readline().split()))
print(a + b, xs)`,
    input: "3 7\n2 4 6\n",
    pitfalls: [
      "map devolve um iterador que só pode ser percorrido uma vez, então envolva em list() se for indexar.",
      "Em PyPy, list(map(int, ...)) costuma ser tão rápido quanto list comprehension.",
    ],
    tags: ["map", "int", "ler inteiros", "desempacotar", "split"],
    link: `${REF}library/functions.html#map`,
    when: "Use para converter de uma vez os números de uma linha.",
    examples: [
      {
        title: "Matriz lida linha a linha",
        code: c`n, m = map(int, input().split())
g = [list(map(int, input().split())) for _ in range(n)]
print([sum(linha) for linha in g])
print([sum(col) for col in zip(*g)])`,
        input: "2 3\n1 2 3\n4 5 6\n",
      },
    ],
    explain:
      "map aplica int a cada pedaço do split, e o desempacotamento exige a quantidade exata no primeiro caso. zip(*g) transpõe a matriz, o que dá as somas das colunas.",
  },
  {
    id: "print_sep_end",
    title: "print com sep e end",
    signature: p`print(a, b, sep=", ", end="\n")`,
    complexity: "O(tamanho da saída)",
    example: p`print(1, 2, 3, sep="-", end=" | ")
print("ok")`,
    pitfalls: [
      "Por padrão sep é espaço e end é '\\n', e chamar print 10^5 vezes num laço é lento.",
      "sep e end só aceitam string ou None.",
    ],
    tags: ["imprimir", "saída", "sep", "end", "quebra de linha"],
    pair: "cpp/endl",
    link: `${REF}library/functions.html#print`,
    when: "Use para controlar o que vai entre os valores e no fim de cada print.",
    examples: [
      {
        title: "Montar uma grade e uma linha em pedaços",
        code: c`for i in range(3):
    for j in range(3):
        print("#" if i == j else ".", end="")
    print()
for x in range(1, 5):
    print(x, end=" + " if x < 4 else " = ")
print(10)
print("a", "b", "c", sep="")`,
      },
    ],
    explain:
      "end substitui a quebra de linha, e um print vazio fecha a linha. Escolhendo o end conforme a posição, a soma sai numa linha só, e sep vazio cola os argumentos.",
  },
  {
    id: "stdout_write_join",
    title: p`sys.stdout.write e "\n".join`,
    signature: p`sys.stdout.write("\n".join(out) + "\n")`,
    complexity: "O(total de caracteres)",
    example: p`import sys
out = [str(i * i) for i in range(1, 5)]
sys.stdout.write("\n".join(out) + "\n")`,
    pitfalls: [
      "Juntar todas as respostas numa lista e escrever uma vez evita TLE em saídas com 10^5 linhas.",
      "write não põe '\\n' no fim e só aceita str, então converta inteiros antes com map(str, out).",
    ],
    tags: ["fast io", "stdout", "write", "join", "buffer de saída"],
    link: `${REF}library/sys.html#sys.stdout`,
    when: "Use quando há dezenas de milhares de linhas de saída.",
    examples: [
      {
        title: "Acumular respostas e escrever uma vez",
        code: c`import sys

pilha, out = [], []
for op in "5 3 + 8 - + +".split():
    if op == "+":
        out.append(str(sum(pilha)))
    elif op == "-":
        pilha.pop()
    else:
        pilha.append(int(op))
sys.stdout.write("\n".join(out) + "\n")`,
      },
    ],
    explain:
      "Cada resposta entra na lista já como string, e uma única escrita envia tudo. O join não põe quebra depois da última linha, por isso ela é somada à parte.",
  },
  {
    id: "print_unpack",
    title: "print(*lista)",
    signature: p`print(*xs)  # ou print(*xs, sep="\n")`,
    complexity: "O(n)",
    example: p`xs = [10, 20, 30]
print(*xs)
print(*xs, sep=", ")`,
    pitfalls: [
      "Se xs estiver vazia, print(*xs) imprime uma linha em branco.",
      "Para listas muito grandes, sys.stdout.write(' '.join(map(str, xs))) gasta menos tempo e memória.",
    ],
    tags: ["desempacotar", "estrela", "lista", "imprimir vetor"],
    link: `${REF}library/functions.html#print`,
    when: "Use para imprimir os itens de uma lista sem colchetes nem vírgulas.",
    examples: [
      {
        title: "Matriz e pares formatados",
        code: c`g = [[1, 2], [3, 4]]
for linha in g:
    print(*linha)
for linha in zip(*g):
    print(*linha, sep=",")
pares = {"a": 1, "b": 2}
print(*pares)
print(*pares.items(), sep=" | ")`,
      },
    ],
    explain:
      "O asterisco passa cada elemento como um argumento separado. Num dicionário vão só as chaves; items() entrega as tuplas, impressas com os parênteses.",
  },
  {
    id: "interactive_flush",
    title: "flush em problema interativo",
    signature: "print(q, flush=True)  # ou sys.stdout.flush()",
    complexity: "O(1) por descarga",
    example: p`import sys
print("? 1 2", flush=True)
sys.stdout.write("! 42\n")
sys.stdout.flush()`,
    pitfalls: [
      "Sem flush=True a saída fica presa no buffer e o juiz dá Idleness Limit Exceeded.",
      "Em problema interativo, leia com sys.stdin.readline() e nunca com read().",
    ],
    tags: ["interativo", "flush", "buffer", "ile"],
    pair: "cpp/cin_tie",
    link: `${REF}library/functions.html#print`,
    when: "Use sempre que o juiz precisa ler sua pergunta antes de responder.",
    examples: [
      {
        title: "Busca binária interativa com juiz simulado",
        code: c`import sys

segredo = 37
lo, hi, perguntas = 1, 100, 0
while lo < hi:
    m = (lo + hi) // 2
    print("?", m, flush=True)
    resposta = segredo <= m
    perguntas += 1
    if resposta:
        hi = m
    else:
        lo = m + 1
print("!", lo, flush=True)
print(perguntas)`,
      },
    ],
    explain:
      "Cada pergunta sai com flush=True, senão fica no buffer e os dois lados esperam um pelo outro. Aqui a resposta do juiz é simulada, e o número 37 é achado em poucas perguntas.",
  },
];
