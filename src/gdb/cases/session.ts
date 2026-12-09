// Oracle scripts of the session engine (T53 AC-2), run by `npm run gdb:oracle -- --session`.
export const SESSION_COMMANDS = [
  "advance",
  "break",
  "bt",
  "condition",
  "continue",
  "display",
  "down",
  "finish",
  "frame",
  "ignore",
  "next",
  "print",
  "run",
  "step",
  "tbreak",
  "until",
  "up",
  "watch",
] as const;

export type SessionEdge = "recursion" | "exit" | "watch-scope" | "signal";

export type SessionOracleScript = {
  readonly id: string;
  /** Lines of the program (`sol.cpp`). */
  readonly lines: readonly string[];
  readonly input: string;
  /** gdb command lines, in order. */
  readonly commands: readonly string[];
  readonly edges: readonly SessionEdge[];
};

const HEAD = ["#include <iostream>", "using namespace std;", ""];

const SUM = [
  ...HEAD,
  "int solve(int n) {",
  "  int ans = 0;",
  "  for (int i = 1; i <= n; i++) {",
  "    ans += i;",
  "  }",
  "  return ans;",
  "}",
  "int main() {",
  "  int n;",
  "  cin >> n;",
  '  cout << solve(n) << "\\n";',
  "  return 0;",
  "}",
];

const FACT = [
  ...HEAD,
  "int fact(int n) {",
  "  if (n <= 1) {",
  "    return 1;",
  "  }",
  "  return n * fact(n - 1);",
  "}",
  "int main() {",
  "  int n;",
  "  cin >> n;",
  '  cout << fact(n) << "\\n";',
  "  return 0;",
  "}",
];

const EXIT3 = [...HEAD, "int main() {", "  return 3;", "}"];
const SEGV = [
  ...HEAD,
  "int f(int n) {",
  "  return f(n + 1) + 1;",
  "}",
  "int main() {",
  "  return f(0);",
  "}",
];
const FPE = [...HEAD, "int main() {", "  int z = 0;", "  int q = 10 / z;", "  return q;", "}"];

type Setup = {
  readonly id: string;
  readonly lines: readonly string[];
  readonly input: string;
  /** A line inside a callee, hit more than once. */
  readonly stop: number;
  /** A later line of the same function. */
  readonly later: number;
  readonly variable: string;
};

const SETUPS: readonly Setup[] = [
  { id: "sum5", lines: SUM, input: "5\n", stop: 7, later: 9, variable: "ans" },
  { id: "sum3", lines: SUM, input: "3\n", stop: 7, later: 9, variable: "i" },
  { id: "sum1", lines: SUM, input: "1\n", stop: 7, later: 9, variable: "n" },
  { id: "fact4", lines: FACT, input: "4\n", stop: 8, later: 9, variable: "n" },
  { id: "fact3", lines: FACT, input: "3\n", stop: 8, later: 9, variable: "n" },
];

function tail(command: (typeof SESSION_COMMANDS)[number], s: Setup): readonly string[] {
  switch (command) {
    case "advance":
      return [`advance ${String(s.later)}`, `print ${s.variable}`];
    case "break":
    case "run":
      return [`print ${s.variable}`];
    case "bt":
      return ["bt"];
    case "condition":
      return [`condition 1 ${s.variable} > 1`, "continue"];
    case "continue":
      return ["continue", "continue"];
    case "display":
      return [`display ${s.variable}`, "next"];
    case "down":
      return ["up", "down"];
    case "finish":
      return ["finish"];
    case "frame":
      return ["frame 1", "frame 0"];
    case "ignore":
      return ["ignore 1 1", "continue"];
    case "next":
      return ["next", "next"];
    case "print":
      return [`print ${s.variable}`, `print ${s.variable} + 1`];
    case "step":
      return ["step", "step"];
    case "tbreak":
      return ["continue"];
    case "until":
      return [`until ${String(s.later)}`];
    case "up":
      return ["up", `print ${s.variable}`];
    case "watch":
      return [`watch ${s.variable}`, "continue", "continue"];
  }
}

const GENERATED: readonly SessionOracleScript[] = SESSION_COMMANDS.flatMap((command) =>
  SETUPS.map((s) => ({
    id: `${command}-${s.id}`,
    lines: s.lines,
    input: s.input,
    commands: [
      command === "tbreak" ? `tbreak ${String(s.stop)}` : `break ${String(s.stop)}`,
      "run",
      ...tail(command, s),
    ],
    edges: s.id.startsWith("fact") ? (["recursion"] as const) : [],
  })),
);

const EDGES: readonly SessionOracleScript[] = [
  {
    id: "exit-normal",
    lines: SUM,
    input: "4\n",
    commands: ["run", "next"],
    edges: ["exit"],
  },
  { id: "exit-code", lines: EXIT3, input: "", commands: ["run"], edges: ["exit"] },
  {
    id: "watch-scope",
    lines: SUM,
    input: "3\n",
    commands: ["break 6", "run", "watch ans", ...Array<string>(6).fill("continue")],
    edges: ["watch-scope"],
  },
  {
    id: "signal-segv",
    lines: SEGV,
    input: "",
    commands: ["run", "bt 3"],
    edges: ["signal", "recursion"],
  },
  { id: "signal-fpe", lines: FPE, input: "", commands: ["run", "print z"], edges: ["signal"] },
];

export const SESSION_ORACLE_SCRIPTS: readonly SessionOracleScript[] = [...GENERATED, ...EDGES];
