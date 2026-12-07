import type { EntryDraft, SectionMeta } from "../model";

const c = String.raw;

const p = String.raw;
const REF = "https://docs.python.org/3.9/";

/** Editorial metadata for Python numbers section. */
export const NUMBERS_META: SectionMeta = {
  summary:
    "Aritmética exata com `int` arbitrário, divisão inteira `//`, exponenciação modular e precisão numérica.",
  intro:
    "Em Python, `int` tem precisão arbitrária e nunca sofre overflow — mas operações com milhares de dígitos deixam de ser O(1). A divisão inteira `//` arredonda para o piso (para `-inf`), garantindo `a % m` em `[0, m)` quando `m > 0`, ao contrário de C++. Para exponenciação modular e inverso primo, `pow(a, b, mod)` em C é a escolha padrão; e para evitar erro de ponto flutuante (`float` tem 53 bits de mantissa), prefira `math.isqrt`, `Fraction` ou multiplicação inteira.",
  comparison: {
    caption: "Tipos numéricos e operadores em Python 3.9",
    head: ["Recurso", "Precisão / Comportamento", "Custo", "Quando usar"],
    rows: [
      [
        "int",
        "Arbitrária (sem overflow)",
        "O(1) até 64 bits; Karatsuba em grandes",
        "Contagens, combinatória e bitmasks",
      ],
      [
        "a // b e a % b",
        "Arredonda para -inf; resto >= 0 se b > 0",
        "O(1) para ints pequenos",
        "Índices circulares e aritmética modular",
      ],
      [
        "pow(a, b, mod)",
        "Exponenciação modular nativa (aceita b=-1 na 3.8+)",
        "O(log b)",
        "Potência e inverso modular",
      ],
      [
        "float / Decimal / Fraction",
        "53 bits / decimal exato / racional p/q",
        "float O(1); Fraction O(log max)",
        "Geometria, juros exatos ou razão sem perda",
      ],
    ],
  },
};

/** Section 7: numbers, big integers, modular arithmetic and precision. */
export const NUMBERS: readonly EntryDraft[] = [
  {
    id: "bigint",
    title: "Inteiros sem limite (int)",
    signature: "int tem precisão arbitrária (sem overflow)",
    complexity: "O(dígitos) para soma; multiplicação usa Karatsuba",
    example: p`x = 10**30 + 7
y = (1 << 100) - 1
print(x * 3)
print(y.bit_length())`,
    pitfalls: [
      "Nunca dá overflow, mas operar números com milhares de dígitos deixa de ser O(1) e pode causar TLE.",
      "Em versões recentes (3.9.14+/3.11+), converter int com mais de 4300 dígitos para/de str exige sys.set_int_max_str_digits(0).",
    ],
    tags: ["bigint", "inteiro grande", "precisão arbitrária", "overflow", "int"],
    pair: "cpp/int128",
    link: `${REF}library/stdtypes.html#numeric-types-int-float-complex`,
    when: "Use quando a resposta tem dezenas ou milhares de dígitos.",
    examples: [
      {
        title: "Fatorial grande e seus dígitos",
        code: c`import math

f = math.factorial(30)
print(f)
s = str(f)
print(len(s), sum(map(int, s)), len(s) - len(s.rstrip("0")))
print(2 ** 100 % 97)`,
      },
    ],
    explain:
      "O int cresce o quanto for preciso, sem estourar. 30! tem 33 dígitos e termina em 7 zeros, contados comparando com a string sem eles.",
  },
  {
    id: "floor_div_mod",
    title: "// e % com negativos",
    signature: "a // b  # piso (para -inf);  a % b  # sinal de b",
    complexity: "O(1)",
    example: p`print(-7 // 3, -7 % 3)
print(7 // -3, 7 % -3)
print(divmod(-7, 3))`,
    pitfalls: [
      "Ao contrário do C++ (que trunca para zero), // arredonda para baixo e -7 % 3 dá 2 (sempre em [0, m) para m > 0).",
      "Para truncar para zero como no C++, use int(a / b) só quando |a| < 2^53, ou ajuste com sinal em inteiros.",
    ],
    tags: ["divisão inteira", "resto", "módulo negativo", "piso", "divmod"],
    pair: "cpp/mod_negative",
    link: `${REF}reference/expressions.html#binary-arithmetic-operations`,
    when: "Consulte quando houver divisão ou resto com negativos, em especial ao portar código de C++.",
    examples: [
      {
        title: "Relógio e coordenadas negativas",
        code: c`for m in [-1, -90, 1500]:
    h, mi = divmod(m % 1440, 60)
    print(f"{h:02d}:{mi:02d}", end=" ")
print()
for x in [-5, -1, 0, 5]:
    print(x // 4, x % 4, int(x / 4), end="; ")
print()`,
        explain:
          "Com divisor positivo `4`, `x % 4` sempre fica em `{0, 1, 2, 3}`, evitando índices negativos em ciclos de relógio ou grade.",
        annotations: [
          {
            code: "divmod(m % 1440, 60)",
            note: "Normaliza minutos negativos para [0, 1440) antes de dividir por 60.",
          },
          {
            code: "x // 4, x % 4, int(x / 4)",
            note: "Mostra a diferença entre piso (//) e truncamento para zero (int(x / 4)).",
          },
        ],
      },
    ],
    explain:
      "Com divisor positivo o resto nunca é negativo, então -1 minuto vira 23:59. A divisão // arredonda para baixo, enquanto int(x / 4) trunca em direção a zero, como no C++.",
  },
  {
    id: "ceil_div",
    title: "Teto de divisão inteira",
    signature: "(a + b - 1) // b  # ou -(-a // b) para qualquer sinal",
    complexity: "O(1)",
    example: p`print((7 + 2 - 1) // 2, -(-7 // 2))
print(-(-(-7) // 2))`,
    pitfalls: [
      "Nunca use math.ceil(a / b) com inteiros grandes porque a / b converte para float e perde precisão acima de 2^53.",
      "-(-a // b) calcula o teto exato até para a negativo (com b > 0).",
    ],
    tags: ["teto", "ceil", "arredondar para cima", "divisão inteira"],
    pair: "cpp/ceil_div",
    link: `${REF}reference/expressions.html#binary-arithmetic-operations`,
    when: "Use para contar blocos, páginas ou viagens necessárias.",
    examples: [
      {
        title: "Menor capacidade que entrega em d dias",
        code: c`def dias(pacotes, cap):
    d, carga = 1, 0
    for p in pacotes:
        if carga + p > cap:
            d, carga = d + 1, 0
        carga += p
    return d

print(-(-23 // 5), (23 + 4) // 5)
w = [3, 2, 2, 4, 1, 4]
lo, hi = max(w), sum(w)
while lo < hi:
    m = (lo + hi) // 2
    lo, hi = (lo, m) if dias(w, m) <= 3 else (m + 1, hi)
print(lo, -(-sum(w) // 3))`,
      },
    ],
    explain:
      "As duas formas dão o teto 5 sem usar float. Na busca, o teto da soma pelos dias é só um limite inferior, porque os pacotes não se dividem; aqui a capacidade mínima, 6, chega a ele.",
  },
  {
    id: "pow_mod",
    title: "pow(a, b, m)",
    signature: "pow(a, b, m)  # exponenciação modular em C",
    complexity: "O(log b)",
    example: p`MOD = 10**9 + 7
print(pow(2, 10, 1000))
print(pow(3, MOD - 1, MOD))`,
    pitfalls: [
      "Nunca escreva (a ** b) % m, porque calcula a ** b inteiro antes do resto e estoura tempo e memória.",
      "pow com três argumentos só aceita inteiros.",
    ],
    tags: ["potência modular", "binpow", "exponenciação rápida", "mod"],
    pair: "cpp/powmod",
    link: `${REF}library/functions.html#pow`,
    when: "Use para potências com resto, sem calcular o número gigante.",
    examples: [
      {
        title: "Hash de prefixos de uma string",
        code: c`B, M = 131, (1 << 61) - 1
s = "abcabc"
h = [0]
for ch in s:
    h.append((h[-1] * B + ord(ch)) % M)

def trecho(l, r):
    return (h[r] - h[l] * pow(B, r - l, M)) % M

print(trecho(0, 3) == trecho(3, 6), trecho(0, 3) == trecho(1, 4))
print(pow(7, 10 ** 18, 10))`,
      },
    ],
    explain:
      "Subtrair o prefixo deslocado por B elevado ao comprimento isola o hash do trecho: os dois abc são iguais. Com três argumentos, até o expoente 10^18 é imediato, e o último dígito é 1.",
  },
  {
    id: "pow_modinv",
    title: "pow(a, -1, m) (inverso modular)",
    signature: "pow(a, -1, m)  # funciona para qualquer gcd(a, m) == 1",
    complexity: "O(log m)",
    example: p`MOD = 10**9 + 7
inv2 = pow(2, -1, MOD)
print(inv2, (2 * inv2) % MOD, pow(3, -1, 10))`,
    pitfalls: [
      "Entrou no Python 3.8 e funciona mesmo quando m não é primo, desde que gcd(a, m) == 1.",
      "Lança ValueError se a não tiver inverso módulo m.",
    ],
    tags: ["inverso modular", "divisão modular", "euclides", "mod", "pow"],
    since: "Python 3.8",
    pair: "cpp/modinv",
    link: `${REF}library/functions.html#pow`,
    when: "Use para dividir sob um módulo, quando o divisor é coprimo com ele.",
    examples: [
      {
        title: "Valor esperado como fração modular",
        code: c`M = 998244353
p = 0
for face in range(1, 7):
    p = (p + face * pow(6, -1, M)) % M
print(p, p * 2 % M)
try:
    pow(4, -1, 10)
except ValueError:
    print("sem inverso")`,
      },
    ],
    explain:
      "Somar cada face vezes o inverso de 6 representa a fração 7/2 no módulo, e dobrar recupera o 7. Quando o divisor e o módulo têm fator comum, pow levanta ValueError.",
  },
  {
    id: "math_gcd",
    title: "math.gcd",
    signature: "math.gcd(a, b, ...)  # aceita 2 ou mais argumentos (3.9+)",
    complexity: "O(log min(a, b))",
    example: p`import math
print(math.gcd(12, 18), math.gcd(12, 18, 30))
print(math.gcd(-4, 6), math.gcd(0, 0))`,
    pitfalls: [
      "Sempre devolve um inteiro não negativo, e math.gcd(0, 0) é 0.",
      "Aceitar mais de dois argumentos ou math.gcd(*lista) entrou no Python 3.9 e vale na WF.",
    ],
    tags: ["mdc", "máximo divisor comum", "euclides", "math"],
    since: "Python 3.9",
    pair: "cpp/gcd",
    link: `${REF}library/math.html#math.gcd`,
    when: "Use para reduzir frações e vetores e para o mdc de listas.",
    examples: [
      {
        title: "Pontos de grade sobre um segmento",
        code: c`import math

def pontos(x1, y1, x2, y2):
    return math.gcd(x2 - x1, y2 - y1) + 1

print(pontos(0, 0, 6, 4), pontos(2, 2, 2, -3))
dx, dy = -8, 12
g = math.gcd(dx, dy)
print(g, dx // g, dy // g)
print(math.gcd(*[84, 126, 210]))`,
      },
    ],
    explain:
      "O segmento passa por mdc(dx, dy) + 1 pontos inteiros. O resultado do gcd nunca é negativo, então a divisão mantém os sinais, e o asterisco aplica a função à lista toda.",
  },
  {
    id: "math_lcm",
    title: "math.lcm",
    signature: "math.lcm(a, b, ...)  # Python 3.9, válido na WF",
    complexity: "O(log min(a, b))",
    example: p`import math
print(math.lcm(4, 6), math.lcm(4, 6, 15))
print(math.lcm(0, 5))`,
    pitfalls: [
      "math.lcm (inclusive com vários argumentos ou *lista) entrou no Python 3.9, então pode usar na WF.",
      "Não dá overflow, mas o mmc de muitos primos cresce exponencialmente e fica lento.",
    ],
    tags: ["mmc", "mínimo múltiplo comum", "math", "python 3.9"],
    since: "Python 3.9",
    pair: "cpp/lcm",
    link: `${REF}library/math.html#math.lcm`,
    when: "Use para o primeiro instante em que vários ciclos coincidem.",
    examples: [
      {
        title: "Período de uma permutação",
        code: c`import math

p = [1, 2, 0, 4, 3, 5]
visto = [False] * len(p)
ciclos = []
for i in range(len(p)):
    n = 0
    while not visto[i]:
        visto[i] = True
        i = p[i]
        n += 1
    if n:
        ciclos.append(n)
print(ciclos, math.lcm(*ciclos))`,
      },
    ],
    explain:
      "A permutação volta à identidade quando todos os ciclos fecham juntos, no mmc dos tamanhos 3, 2 e 1, que é 6.",
  },
  {
    id: "math_isqrt",
    title: "math.isqrt",
    signature: "math.isqrt(n)  # piso exato da raiz quadrada inteira",
    complexity: "O(log log n) passos de Newton",
    example: p`import math
x = 10**30 - 1
r = math.isqrt(x)
print(r * r <= x < (r + 1) * (r + 1), math.isqrt(17))`,
    pitfalls: [
      "É exato para inteiros de qualquer tamanho, enquanto int(math.sqrt(x)) erra já perto de 10^16.",
      "Lança ValueError para n negativo.",
    ],
    tags: ["raiz quadrada", "quadrado perfeito", "isqrt", "sqrt", "math"],
    since: "Python 3.8",
    pair: "cpp/isqrt",
    link: `${REF}library/math.html#math.isqrt`,
    when: "Use para raiz inteira exata de números de qualquer tamanho.",
    examples: [
      {
        title: "Divisores até a raiz",
        code: c`import math

n = 360
d = set()
for i in range(1, math.isqrt(n) + 1):
    if n % i == 0:
        d |= {i, n // i}
print(len(d), sorted(d)[:6])
q = (10 ** 20 + 3) ** 2
print(math.isqrt(q) ** 2 == q, int(q ** 0.5) ** 2 == q)`,
      },
    ],
    explain:
      "Cada divisor até a raiz traz o seu par, 24 no total para 360. Para um quadrado enorme, isqrt acerta, enquanto a raiz em float perde precisão.",
  },
  {
    id: "math_comb",
    title: "math.comb e math.perm",
    signature: "math.comb(n, k);  math.perm(n, k)",
    complexity: "O(min(k, n - k)) multiplicações",
    example: p`import math
print(math.comb(10, 3), math.comb(5, 7))
print(math.perm(5, 2), math.factorial(5))`,
    pitfalls: [
      "Devolve 0 quando k > n (não lança erro), mas lança ValueError se n ou k for negativo.",
      "Para muitas consultas módulo primo com n grande, pré-calcule fatoriais e inversos em vez de chamar comb.",
    ],
    tags: ["binomial", "combinatória", "comb", "perm", "fatorial", "math"],
    since: "Python 3.8",
    link: `${REF}library/math.html#math.comb`,
    when: "Use para coeficientes binomiais e arranjos exatos.",
    examples: [
      {
        title: "Caminhos numa grade passando por um ponto",
        code: c`import math

def caminhos(dx, dy):
    return math.comb(dx + dy, dx)

print(caminhos(4, 3), caminhos(2, 1) * caminhos(2, 2))
print([math.comb(5, k) for k in range(7)])
print(math.comb(100, 50) % (10 ** 9 + 7) > 0, math.perm(4))`,
      },
    ],
    explain:
      "Um caminho é a escolha de quais passos vão na horizontal: 35 no total, 18 deles pelo ponto (2, 1). Para k maior que n o resultado é 0, e perm com um argumento é o fatorial.",
  },
  {
    id: "fraction",
    title: "fractions.Fraction",
    signature: "from fractions import Fraction;  Fraction(p, q)",
    complexity: "reduz por gcd a cada operação",
    example: p`from fractions import Fraction
a = Fraction(1, 3) + Fraction(1, 6)
b = Fraction("0.1") + Fraction("0.2")
print(a, a.numerator, a.denominator, b == Fraction(3, 10))`,
    pitfalls: [
      "Sempre mantém fração irredutível com denominador positivo, útil em geometria exata e probabilidades pequenas.",
      "É bem mais lento que int porque calcula gcd a cada operação e pode crescer os denominadores.",
    ],
    tags: ["fração", "racional", "exato", "geometria", "fractions"],
    link: `${REF}library/fractions.html#fractions.Fraction`,
    when: "Use quando precisa de respostas racionais exatas.",
    examples: [
      {
        title: "Série harmônica exata",
        code: c`from fractions import Fraction

h = sum(Fraction(1, k) for k in range(1, 7))
print(h, h > 2, float(h))
x = Fraction(6, -8)
print(x, x.denominator)
print(Fraction(0.5), Fraction("3.14").limit_denominator(10))`,
      },
    ],
    explain:
      "Toda operação mantém a fração reduzida, com o sinal no numerador. A soma até 1/6 é 49/20, e limit_denominator acha a melhor aproximação com denominador pequeno.",
  },
  {
    id: "decimal",
    title: "decimal.Decimal",
    signature: "from decimal import Decimal, getcontext;  getcontext().prec = 50",
    complexity: "aritmética decimal com precisão configurável",
    example: p`from decimal import Decimal, getcontext
getcontext().prec = 30
print(Decimal("0.1") + Decimal("0.2"))
print(Decimal(2).sqrt())`,
    pitfalls: [
      "Passe string como Decimal('0.1'), nunca Decimal(0.1), senão já herda o erro binário do float.",
      "Muito mais lento que float; use só quando precisar de >15 dígitos decimais exatos.",
    ],
    tags: ["decimal", "precisão", "alta precisão", "arredondamento"],
    link: `${REF}library/decimal.html`,
    when: "Use quando precisa de muitas casas decimais ou de arredondamento exato em base 10.",
    examples: [
      {
        title: "Dígitos de uma divisão e arredondamento",
        code: c`from decimal import Decimal, getcontext, ROUND_HALF_UP

getcontext().prec = 40
print(Decimal(1) / Decimal(7))
v = Decimal("2.675")
print(v.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP), round(2.675, 2))
print(Decimal(10 ** 30 + 1).sqrt())`,
      },
    ],
    explain:
      "A precisão do contexto vale para os resultados das operações. Criado a partir de string, 2.675 é exato e arredonda para 2.68; o float correspondente é um pouco menor e dá 2.67.",
  },
  {
    id: "float_precision",
    title: "float e sua precisão",
    signature: "float  # IEEE 754 de 64 bits (53 bits de mantissa, ~15 dígitos)",
    complexity: "O(1)",
    example: p`import math
print(10**16 + 1 == 10**16, float(10**16 + 1) == float(10**16))
print(math.isclose(0.1 + 0.2, 0.3), float("inf") > 10**300)`,
    pitfalls: [
      "O operador / sempre devolve float, perdendo precisão acima de 2^53 (~9·10^15); para inteiros use //.",
      "Não existe long double em Python; para mais precisão use inteiros, Fraction ou Decimal.",
    ],
    tags: ["ponto flutuante", "real", "precisão", "inf", "double", "float"],
    pair: "cpp/long_double",
    link: `${REF}tutorial/floatingpoint.html`,
    when: "Consulte antes de comparar reais ou de converter inteiros grandes para float.",
    examples: [
      {
        title: "Onde o float perde inteiros",
        code: c`import math

n = 2 ** 53
print(float(n) + 1 == float(n), n + 1 == n)
v = [0.1] * 10
s = 0.0
for x in v:
    s += x
print(s, math.fsum(v))
print(int(math.sqrt((10 ** 16 + 1) ** 2)) - 10 ** 16)`,
      },
    ],
    explain:
      "Acima de 2^53 o float não distingue inteiros vizinhos, mas o int sim. Somar num laço acumula erro e fsum o compensa; o sum também passou a compensar no CPython 3.12, mas não no PyPy. A raiz em float de um quadrado grande perde a unidade final.",
  },
  {
    id: "int_base_bin_hex",
    title: "int(s, base), bin e hex",
    signature: "int(s, base);  bin(x);  hex(x);  oct(x)",
    complexity: "O(dígitos)",
    example: p`print(int("1011", 2), int("ff", 16), int("z", 36))
print(bin(13), hex(255), format(13, "06b"))`,
    pitfalls: [
      "bin(13) devolve '0b1101' com prefixo; para sem prefixo ou com zeros à esquerda use format(x, 'b') ou f'{x:08b}'.",
      "int(s, 0) escolhe a base pelo prefixo (0b, 0o, 0x).",
    ],
    tags: ["base", "binário", "hexadecimal", "converter", "parse"],
    pair: "cpp/stoi_stoll",
    link: `${REF}library/functions.html#int`,
    when: "Use para converter entre bases na leitura e na impressão.",
    examples: [
      {
        title: "Palíndromo em duas bases",
        code: c`for n in range(1, 40):
    b = format(n, "b")
    if b == b[::-1] and str(n) == str(n)[::-1] and n > 9:
        print(n, b, end="; ")
print()
print(int("0x1F", 16), int("777", 8), f"{255:08b}", f"{255:X}")`,
      },
    ],
    explain:
      'format com "b" dá o binário sem prefixo, pronto para comparar ao contrário. O único número de dois dígitos abaixo de 40 palíndromo nas duas bases é 33.',
    visuals: [
      {
        kind: "diagram",
        title: 'Representação binária de 13 com format(13, "06b")',
        caption:
          "Cada posição representa uma potência de 2 do bit mais significativo (5) ao menos significativo (0).",
        diagram: {
          type: "bitmask",
          showIndices: true,
          rows: [
            { label: "13 = 8+4+1", bits: "001101", highlight: [3, 2, 0], tone: "accent" },
            { label: "33 (palíndromo)", bits: "100001", highlight: [5, 0], tone: "correct" },
          ],
        },
      },
    ],
  },
  {
    id: "bit_length",
    title: "int.bit_length",
    signature: "x.bit_length()  # bits para representar |x| (0 para x == 0)",
    complexity: "O(1)",
    example: p`for x in (0, 1, 8, 13):
    print(x, x.bit_length())`,
    pitfalls: [
      "x.bit_length() - 1 é o piso de log2(x) para x > 0, sem risco de erro de float do math.log2.",
      "Para x == 0 devolve 0, e ignora o sinal em números negativos.",
    ],
    tags: ["bits", "log2", "bit_width", "potência de 2"],
    pair: "cpp/bit_width",
    link: `${REF}library/stdtypes.html#int.bit_length`,
    when: "Use para o número de bits ou o piso do logaritmo em base 2 sem float.",
    examples: [
      {
        title: "Potência de 2 e nível de sparse table",
        code: c`v = [9, 4, 7, 1, 8, 3, 6]
t = [v]
k = 1
while 1 << k <= len(v):
    a = t[-1]
    t.append([min(a[i], a[i + (1 << (k - 1))]) for i in range(len(v) - (1 << k) + 1)])
    k += 1
l, r = 1, 6
j = (r - l + 1).bit_length() - 1
print(min(t[j][l], t[j][r - (1 << j) + 1]))
print([1 << (n - 1).bit_length() for n in [1, 5, 8, 9]])`,
      },
    ],
    explain:
      "bit_length menos 1 é o piso do log2, que escolhe o nível da consulta de mínimo. Aplicado a n - 1, dá a menor potência de 2 maior ou igual a n: 1, 8, 8 e 16.",
  },
  {
    id: "int_bit_count",
    title: "int.bit_count",
    signature: "x.bit_count()  # popcount (Python 3.10+)",
    complexity: "O(palavras de x)",
    example: p`print((0b1011).bit_count(), ((1 << 40) - 1).bit_count())`,
    pitfalls: [
      "Só entrou no Python 3.10 e não existe na WF (3.9).",
      "Na 3.9, use bin(x).count('1') para contar bits ligados.",
    ],
    tags: ["popcount", "contar bits", "bits ligados", "python 3.10"],
    since: "Python 3.10",
    judge: true,
    pair: "cpp/popcount",
    link: `${REF}library/stdtypes.html#int.bit_length`,
    when: "Use em juiz com Python 3.10 ou mais novo para contar bits ligados.",
    examples: [
      {
        title: "Subconjuntos por tamanho e distância de Hamming",
        code: c`conta = [0] * 5
for m in range(16):
    conta[m.bit_count()] += 1
print(conta)
a, b = 0b110101, 0b100110
print((a ^ b).bit_count(), (-7).bit_count())`,
      },
    ],
    explain:
      "As 16 máscaras de 4 bits se distribuem como os binomiais. O XOR marca os bits diferentes, 3 neste par, e para negativos a contagem é a do valor absoluto.",
  },
];
