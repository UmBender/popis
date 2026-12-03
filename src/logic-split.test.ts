import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import * as gdbCmdDrill from "./gdb/cmd-drill";
import * as gdbCommands from "./gdb/commands";
import * as gdbOutDrill from "./gdb/out-drill";
import * as regexDrill from "./regex/drill";
import * as shellCheck from "./shell/check";
import * as shellParse from "./shell/parse";
import * as vimEdit from "./vim/edit";

// T65: seven large logic files are split by responsibility behind an index that
// only re-exports (ADR-T65-1). The public names, exported data and generator
// output were pinned before the split and must not change.

/**
 * Deterministic text of a data value, keeping key order. An object met again on
 * its own path (a self-referencing struct type) is written as `cycle`. Throws on
 * anything unhashable.
 */
function serialize(value: unknown, path: readonly object[] = []): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") return String(value);
  if (typeof value === "bigint") return `${String(value)}n`;
  if (typeof value !== "object") throw new Error(`cannot serialise a ${typeof value}`);
  if (path.includes(value)) return "cycle";
  const inner = [...path, value];
  const all = (items: readonly unknown[]): string =>
    `[${items.map((item) => serialize(item, inner)).join(",")}]`;
  if (value instanceof Uint8Array) return `bytes:${all([...value])}`;
  if (Array.isArray(value)) return all(value);
  if (value instanceof RegExp) return `regexp:${String(value)}`;
  if (value instanceof Map) return `map:${all([...value])}`;
  if (value instanceof Set) return `set:${all([...value])}`;
  if (Object.getPrototypeOf(value) === Object.prototype) {
    const entries = Object.entries(value).map(
      ([k, v]) => `${JSON.stringify(k)}:${serialize(v, inner)}`,
    );
    return `{${entries.join(",")}}`;
  }
  throw new Error(`cannot serialise a ${value.constructor.name}`);
}

function sha256(text: string): string {
  return createHash("sha256").update(text).digest("hex");
}

/** Hash of every exported value that is data (functions are the API). */
function dataHash(mod: Record<string, unknown>): string {
  const text = Object.keys(mod)
    .sort()
    .filter((name) => typeof mod[name] !== "function")
    .map((name) => `${name}=${serialize(mod[name])}`)
    .join("\n");
  return sha256(text);
}

type Split = {
  readonly index: string;
  readonly mod: Record<string, unknown>;
  readonly modules: readonly string[];
  readonly values: readonly string[];
  readonly types: readonly string[];
};

const SPLITS: readonly Split[] = [
  {
    index: "src/regex/drill.ts",
    mod: regexDrill,
    modules: ["casar.ts", "extrair.ts", "generate.ts", "ler.ts", "shared.ts", "trocar.ts"],
    values: ["CASAR_FAMILIES", "generateRegexItem"],
    types: [],
  },
  {
    index: "src/gdb/cmd-drill.ts",
    mod: gdbCmdDrill,
    modules: ["breakpoints.ts", "generate.ts", "navigate.ts", "shared.ts", "state.ts"],
    values: ["GDB_CMD_KINDS", "GDB_CMD_KIND_LABELS", "generateCommandItem"],
    types: [
      "GdbCmdKind",
      "BreakpointMark",
      "DisplayMark",
      "StackFrame",
      "StopState",
      "GdbCommandItem",
    ],
  },
  {
    index: "src/gdb/out-drill.ts",
    mod: gdbOutDrill,
    modules: ["aggregates.ts", "generate.ts", "pointers.ts", "shared.ts", "values.ts"],
    values: ["GDB_OUT_KINDS", "GDB_OUT_KIND_LABELS", "GDB_OUT_LEVELS", "generateOutputItem"],
    types: ["GdbOutKind", "GdbOutLevel", "OutputLocal", "GdbOutputItem"],
  },
  {
    index: "src/gdb/commands.ts",
    mod: gdbCommands,
    modules: ["condition.ts", "parse.ts", "resolve.ts", "table.ts", "types.ts"],
    values: ["COMMAND_TABLE", "normalizeCondition", "parseCommand", "resolveCommandName"],
    types: ["Location", "GdbAction", "CommandEntry", "ResolveResult", "ParseResult"],
  },
  {
    index: "src/vim/edit.ts",
    mod: vimEdit,
    modules: ["commands.ts", "dispatch.ts", "insert.ts", "operators.ts", "register-view.ts"],
    values: ["pressEditKey", "registerText", "registerView"],
    types: [],
  },
  {
    index: "src/shell/check.ts",
    mod: shellCheck,
    modules: ["diagnose.ts", "normalize-words.ts", "normalize.ts", "shared.ts", "verdict.ts"],
    values: [
      "SHELL_COMMAND_TABLE",
      "checkShellCommand",
      "equivalentForms",
      "nodesEqual",
      "normalizeShell",
    ],
    types: ["ShellCommandRef", "CheckOptions", "ShellExpected", "CheckResult"],
  },
  {
    index: "src/shell/parse.ts",
    mod: shellParse,
    modules: ["arith.ts", "ast.ts", "format.ts", "lexicon.ts", "parser.ts", "scanner.ts"],
    values: ["formatArith", "formatShell", "parseShell", "wordDisplay", "wordText"],
    types: [
      "RedirOp",
      "Redirection",
      "ArithBinaryOp",
      "ArithAssignOp",
      "ArithExpr",
      "VarPart",
      "DqPart",
      "WordPart",
      "Word",
      "SimpleCommand",
      "PipelineNode",
      "ListOp",
      "ListNode",
      "ForNode",
      "WhileNode",
      "FuncDefNode",
      "TestUnaryOp",
      "TestBinaryOp",
      "TestExpr",
      "IfNode",
      "UntilNode",
      "CaseArm",
      "CaseNode",
      "ArithForNode",
      "TestNode",
      "ArithNode",
      "GroupNode",
      "RedirectNode",
      "ShellNode",
      "ParseResult",
    ],
  },
];

/** Lines that declare or import something, which an index that only re-exports must not have. */
const DECLARATION_RE =
  /^\s*(?:export\s+)?(?:default\s+|declare\s+)?(?:async\s+)?(?:import|function|class|abstract|const|let|var|interface|enum)\b/;
const TYPE_ALIAS_RE = /^\s*(?:export\s+)?type\s+\w+\s*(?:<[^>]*>)?\s*=/;
const SPECIFIER_RE = /\bfrom\s+"([^"]+)"/g;

function dirOf(index: string): string {
  return index.replace(/\.ts$/, "");
}

describe("logic split", () => {
  for (const split of SPLITS) {
    const { index, mod, modules, values, types } = split;
    const dir = dirOf(index);
    const base = dir.slice(dir.lastIndexOf("/") + 1);

    it(`${index} directory holds the planned modules`, () => {
      const files = existsSync(dir) ? readdirSync(dir).sort() : [];
      expect(files).toEqual([...modules].sort());
    });

    it(`${index} modules each stay below 600 lines`, () => {
      const sizes = modules.map((file) => {
        const path = `${dir}/${file}`;
        const lines = existsSync(path) ? readFileSync(path, "utf8").split("\n").length : Infinity;
        return { file, lines };
      });
      expect(sizes.filter((s) => s.lines >= 600)).toEqual([]);
    });

    it(`${index} index stays below 80 lines`, () => {
      const lines = readFileSync(index, "utf8").split("\n").length;
      expect(lines).toBeLessThan(80);
    });

    it(`${index} index only re-exports from its own directory`, () => {
      const text = readFileSync(index, "utf8");
      const declarations = text
        .split("\n")
        .filter((line) => DECLARATION_RE.test(line) || TYPE_ALIAS_RE.test(line));
      const specifiers = [...text.matchAll(SPECIFIER_RE)].map((m) => m[1]!);
      const foreign = specifiers.filter((s) => !s.startsWith(`./${base}/`));

      expect(declarations).toEqual([]);
      expect(specifiers.length).toBeGreaterThan(0);
      expect(foreign).toEqual([]);
    });

    it(`${index} keeps the public value exports`, () => {
      expect(Object.keys(mod).sort()).toEqual([...values].sort());
    });

    it(`${index} keeps the public type exports`, () => {
      const text = readFileSync(index, "utf8");
      const missing = types.filter((name) => !new RegExp(`\\b${name}\\b`).test(text));
      expect(missing).toEqual([]);
    });

    it(`${index} exported data matches the pinned hash`, () => {
      expect(dataHash(mod)).toMatchSnapshot();
    });
  }

  it("gdb command items match the pinned hash", () => {
    const items: string[] = [];
    for (let seed = 1; seed <= 25; seed += 1) {
      for (let index = 0; index <= 13; index += 1) {
        items.push(serialize(gdbCmdDrill.generateCommandItem(seed, index, [])));
      }
    }
    expect(sha256(items.join("\n"))).toMatchSnapshot();
  });

  it("gdb output items match the pinned hash", () => {
    const items: string[] = [];
    for (const level of gdbOutDrill.GDB_OUT_LEVELS) {
      for (let seed = 1; seed <= 25; seed += 1) {
        for (let index = 0; index <= 8; index += 1) {
          items.push(serialize(gdbOutDrill.generateOutputItem(seed, index, level, [])));
        }
      }
    }
    expect(sha256(items.join("\n"))).toMatchSnapshot();
  });

  it("regex items match the pinned hash", () => {
    const items: string[] = [];
    for (const dialect of ["python", "ere"] as const) {
      for (let seed = 1; seed <= 25; seed += 1) {
        for (let index = 0; index <= 11; index += 1) {
          items.push(serialize(regexDrill.generateRegexItem(seed, index, dialect)));
        }
      }
    }
    expect(sha256(items.join("\n"))).toMatchSnapshot();
  });

  it("AGENTS.md tells agents how to read the large test-data files", () => {
    const text = readFileSync("AGENTS.md", "utf8");
    const start = text.indexOf("\n### Arquivos de dados grandes\n");
    const rest = start < 0 ? "" : text.slice(start + 1);
    const end = rest.slice(1).search(/\n#{2,3} /);
    const section = end < 0 ? rest : rest.slice(0, end + 1);
    const required = [
      "src/vim/cases/",
      "src/gdb/cases/transcripts.ts",
      "src/shell/cases/transcripts.ts",
      "grep",
      "offset",
    ];

    expect(start).toBeGreaterThan(text.indexOf("## Onde as coisas ficam"));
    expect(start).toBeLessThan(text.indexOf("## Skills de agente"));
    expect(required.filter((word) => !section.includes(word))).toEqual([]);
  });
});
