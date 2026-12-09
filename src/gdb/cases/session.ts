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
const VOID = [
  ...HEAD,
  "int total = 0;",
  "void add(int x) {",
  "  total += x;",
  "}",
  "int main() {",
  "  int k = 2;",
  "  add(k);",
  "  add(3);",
  '  cout << total << "\\n";',
  "  return 0;",
  "}",
];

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

const CONDITIONS = [
  "i == 3",
  "i != 3",
  "i <= 2",
  "i >= 4",
  "i < 2",
  "i > 4",
  "i >= 2 && i != 4",
  "i < 2 || i > 4",
  "i - 3",
];

/** Corners of the engine that its unit and regression tests also pin down. */
const CORNERS: readonly SessionOracleScript[] = [
  ...CONDITIONS.map((cond, k) => ({
    id: `condition-op-${String(k)}`,
    lines: SUM,
    input: "5\n",
    commands: [`break 7 if ${cond}`, "run", ...Array<string>(4).fill("continue")],
    edges: ["exit"] as const,
  })),
  {
    id: "finish-statement-call",
    lines: VOID,
    input: "",
    commands: ["break 6", "run", "finish", "next", "continue", "finish"],
    edges: ["exit"],
  },
  {
    id: "until-advance-return",
    lines: SUM,
    input: "5\n",
    commands: ["break 9", "run", "until 5", "print n"],
    edges: [],
  },
  {
    id: "advance-return",
    lines: SUM,
    input: "5\n",
    commands: ["break 9", "run", "advance 5", "print n"],
    edges: [],
  },
  {
    id: "not-running",
    lines: SUM,
    input: "5\n",
    commands: [
      ...["up", "down", "bt", "frame", "frame 1", "info locals", "info args", "finish"],
      ...["until 9", "advance 9", "continue", "kill", "step", "display", "info display"],
      ...["break", "tbreak", "watch nope"],
    ],
    edges: [],
  },
  {
    id: "frames-recursion",
    lines: FACT,
    input: "4\n",
    commands: [
      ...["break 5", "run", "continue", "continue", "continue", "bt 2", "up 2", "up 5"],
      ...["up", "down 5", "down", "frame 9", "frame", "finish"],
    ],
    edges: ["recursion"],
  },
  {
    id: "info-and-print",
    lines: SUM,
    input: "5\n",
    commands: [
      ...["break 7", "run", "whatis i", "ptype ans", "output nope", "info args"],
      // gdb ends "output" without a newline: it goes last.
      ...["info locals", "print nope", "inspect n", "call n + 1", "output i"],
    ],
    edges: [],
  },
  {
    id: "info-void-frames",
    lines: VOID,
    input: "",
    commands: ["break 6", "run", "info locals", "info args", "up", "info args", "info locals"],
    edges: [],
  },
  {
    id: "breakpoint-table",
    lines: SUM,
    input: "5\n",
    commands: [
      ...["break 7", "break 9", "condition 5 i == 1", "ignore 5 1", "ignore 1 0", "ignore 1 1"],
      ...["info breakpoints", "run", "info breakpoints", "tbreak 9", "condition 1 i > 3"],
      ...["info breakpoints", "delete 2", "delete 9", "disable 1", "enable 7"],
      ...["info breakpoints", "continue"],
    ],
    edges: [],
  },
  {
    id: "start-kill",
    lines: SUM,
    input: "5\n",
    commands: ["start", "next", "info locals", "kill", "kill", "info locals"],
    edges: [],
  },
  {
    id: "display-table",
    lines: SUM,
    input: "5\n",
    commands: [
      ...["break 7", "run", "display ans", "display i", "info display", "undisplay 1"],
      ...["undisplay 7", "info display", "next", "display", "undisplay", "info display"],
      "display nope",
    ],
    edges: [],
  },
  {
    id: "missing-locations",
    lines: SUM,
    input: "5\n",
    commands: ["break 99", "break nosuch", "break 7", "run", "until 99", "advance nosuch"],
    edges: [],
  },
  {
    id: "watch-disabled-scope",
    lines: SUM,
    input: "1\n",
    commands: [
      ...["break 9", "run", "watch n", "watch ans", "disable 2", "continue", "info breakpoints"],
      ...["enable 2", "next"],
    ],
    edges: ["watch-scope"],
  },
  {
    id: "watch-disabled-scope-both",
    lines: SUM,
    input: "1\n",
    commands: ["break 9", "run", "watch n", "watch ans", "disable 2 3", "continue"],
    edges: ["watch-scope", "exit"],
  },
  {
    id: "shared-breakpoint-lines",
    lines: SUM,
    input: "3\n",
    commands: [
      ...["break 7", "tbreak 7", "disable 1", "break 7", "break 7", "break 5", "break solve"],
      ...["break 9", "run", "break", "tbreak", "info breakpoints"],
    ],
    edges: [],
  },
  {
    id: "continue-count",
    lines: SUM,
    input: "5\n",
    commands: [
      ...["continue 2", "break 7", "run", "continue 1", "print i", "continue 2", "print i"],
      ...["up", "continue 3"],
    ],
    edges: ["exit"],
  },
  {
    id: "continue-count-temporary",
    lines: SUM,
    input: "5\n",
    commands: ["tbreak 7", "break 9", "run", "continue 2", "continue 2"],
    edges: ["exit"],
  },
  {
    id: "continue-count-watch",
    lines: SUM,
    input: "5\n",
    commands: ["break 6", "run", "watch ans", "continue", "continue 2", "print ans"],
    edges: [],
  },
];

export const SESSION_ORACLE_SCRIPTS: readonly SessionOracleScript[] = [
  ...GENERATED,
  ...EDGES,
  ...CORNERS,
];
