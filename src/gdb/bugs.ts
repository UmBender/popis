// Catalog of the Sessão drill (T53 AC-3): buggy programs with a question to answer.
export const SESSION_BUGS = [
  "off-by-one",
  "int-overflow",
  "no-reset",
  "out-of-bounds",
  "no-base-case",
  "int-division",
] as const;

export type SessionBug = (typeof SESSION_BUGS)[number];

export type SessionItem = {
  readonly id: string;
  readonly bug: SessionBug;
  /** Short description in Portuguese. */
  readonly title: string;
  /** Line N of the program is `lines[N - 1]`. */
  readonly lines: readonly string[];
  /** Text given to the program on stdin. */
  readonly input: string;
  /** Question in Portuguese. */
  readonly question: string;
  /** Expected answer; appears in the transcript of `script`. */
  readonly answer: string;
  /** Reference gdb command lines that reveal the answer. */
  readonly script: readonly string[];
};

export type SessionScore = {
  readonly correct: boolean;
  readonly commands: number;
  readonly reference: number;
  readonly ms: number;
};

const HEAD = ["#include <iostream>", "using namespace std;", ""];
const MAIN_OUT = ['  cout << solve(n) << "\\n";', "  return 0;", "}"];

function item(
  bug: SessionBug,
  n: number,
  title: string,
  body: readonly string[],
  input: string,
  question: string,
  answer: string,
  script: readonly string[],
): SessionItem {
  return {
    id: `${bug}-${String(n)}`,
    bug,
    title,
    lines: [...HEAD, ...body],
    input,
    question,
    answer,
    script,
  };
}

/** Sum of `term(i)` for i in 1..n-1 with `<` instead of `<=`. */
const OFF_BY_ONE: readonly (readonly [string, (i: number) => number, number])[] = [
  ["i", (i) => i, 5],
  ["i * i", (i) => i * i, 4],
  ["2 * i", (i) => 2 * i, 6],
  ["i + 1", (i) => i + 1, 7],
];

function offByOne(): SessionItem[] {
  return OFF_BY_ONE.map(([term, f, n], k) => {
    let total = 0;
    for (let i = 1; i < n; i++) total += f(i);
    return item(
      "off-by-one",
      k + 1,
      `soma de ${term} que perde a última volta`,
      [
        "int solve(int n) {",
        "  int ans = 0;",
        "  for (int i = 1; i < n; i++) {",
        `    ans += ${term};`,
        "  }",
        "  return ans;",
        "}",
        "int main() {",
        "  int n;",
        "  cin >> n;",
        ...MAIN_OUT,
      ],
      `${String(n)}\n`,
      `Com a entrada ${String(n)}, qual o valor de ans ao chegar na linha 9 (return)?`,
      String(total),
      ["break 9", "run", "print ans"],
    );
  });
}

function intOverflow(): SessionItem[] {
  return [13, 14, 15, 16].map((n, k) => {
    let total = 1n;
    for (let i = 1; i <= n; i++) total *= BigInt(i);
    return item(
      "int-overflow",
      k + 1,
      `fatorial de ${String(n)} em int`,
      [
        "int solve(int n) {",
        "  int ans = 1;",
        "  for (int i = 1; i <= n; i++) {",
        "    ans *= i;",
        "  }",
        "  return ans;",
        "}",
        "int main() {",
        "  int n;",
        "  cin >> n;",
        ...MAIN_OUT,
      ],
      `${String(n)}\n`,
      `Com a entrada ${String(n)}, qual o valor de ans ao chegar na linha 9 (return)?`,
      String(BigInt.asIntN(32, total)),
      ["break 9", "run", "print ans"],
    );
  });
}

function noReset(): SessionItem[] {
  return [
    [3, 4],
    [5, 2],
    [4, 6],
    [6, 3],
  ].map(([a = 0, b = 1], k) =>
    item(
      "no-reset",
      k + 1,
      "contador global que não volta a zero",
      [
        "int cnt;",
        "int solve(int n) {",
        "  for (int i = 0; i < n; i++) {",
        "    cnt++;",
        "  }",
        "  return cnt;",
        "}",
        "int main() {",
        "  int a, b;",
        "  cin >> a >> b;",
        '  cout << solve(a) << "\\n";',
        '  cout << solve(b) << "\\n";',
        "  return 0;",
        "}",
      ],
      `${String(a)} ${String(b)}\n`,
      `Qual o valor de cnt quando solve começa pela segunda vez (linha 6)?`,
      String(a),
      ["break 6", "run", "continue", "print cnt"],
    ),
  );
}

function outOfBounds(): SessionItem[] {
  return [4, 5, 6, 7].map((n, k) =>
    item(
      "out-of-bounds",
      k + 1,
      `laço que lê a[${String(n)}] num array de ${String(n)}`,
      [
        "int main() {",
        `  int a[${String(n)}] = {${Array.from({ length: n }, (_, i) => String(i + 2)).join(", ")}};`,
        "  int sum = 0;",
        `  for (int i = 0; i <= ${String(n)}; i++) {`,
        "    sum += a[i];",
        "  }",
        '  cout << sum << "\\n";',
        "  return 0;",
        "}",
      ],
      "",
      `Em que valor de i o índice sai do array (linha 8)?`,
      String(n),
      [`break 8 if i == ${String(n)}`, "run", "print i"],
    ),
  );
}

function noBaseCase(): SessionItem[] {
  const bodies = ["f(n + 1) + 1", "2 * f(n + 1)", "f(n * 2) - n", "n + f(n + 3)"];
  return bodies.map((expr, k) =>
    item(
      "no-base-case",
      k + 1,
      "recursão sem caso base",
      [
        "int f(int n) {",
        `  return ${expr};`,
        "}",
        "int main() {",
        "  int n;",
        "  cin >> n;",
        '  cout << f(n) << "\\n";',
        "  return 0;",
        "}",
      ],
      `${String(k + 1)}\n`,
      "Que sinal o programa recebe ao rodar?",
      "SIGSEGV",
      ["run"],
    ),
  );
}

function intDivision(): SessionItem[] {
  return [
    [7, 2],
    [1, 3],
    [9, 4],
    [5, 10],
  ].map(([a = 0, b = 1], k) =>
    item(
      "int-division",
      k + 1,
      "razão calculada com divisão inteira",
      [
        "int solve(int a, int b) {",
        "  int ratio = a / b * 100;",
        "  return ratio;",
        "}",
        "int main() {",
        "  int a, b;",
        "  cin >> a >> b;",
        '  cout << solve(a, b) << "\\n";',
        "  return 0;",
        "}",
      ],
      `${String(a)} ${String(b)}\n`,
      "Qual o valor de ratio ao chegar na linha 6 (return)?",
      String(Math.trunc(a / b) * 100),
      ["break 6", "run", "print ratio"],
    ),
  );
}

export const SESSION_ITEMS: readonly SessionItem[] = [
  ...offByOne(),
  ...intOverflow(),
  ...noReset(),
  ...outOfBounds(),
  ...noBaseCase(),
  ...intDivision(),
];

export function sessionSource(item: SessionItem): string {
  return item.lines.join("\n") + "\n";
}

export function sessionItemForSeed(seed: number): SessionItem {
  const n = SESSION_ITEMS.length;
  return SESSION_ITEMS[((Math.floor(seed) % n) + n) % n]!;
}

function squash(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function checkSessionAnswer(item: SessionItem, typed: string): boolean {
  return squash(typed) === squash(item.answer);
}

export function sessionKc(bug: SessionBug): string {
  return `gdb.session.${bug}`;
}

export function scoreSession(
  item: SessionItem,
  result: { readonly correct: boolean; readonly commands: number; readonly ms: number },
): SessionScore {
  return {
    correct: result.correct,
    commands: result.commands,
    reference: item.script.length,
    ms: result.ms,
  };
}
