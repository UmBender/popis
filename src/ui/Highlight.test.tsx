// @vitest-environment jsdom
import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { manualClock, type ManualClock } from "../core/clock";
import {
  charKinds,
  charKindsByLine,
  type HighlightLang,
  type Token,
  type TokenKind,
} from "../highlight/tokenize";
import { KACTL_DATA } from "../ref/kactl";
import type { KactlFull } from "../ref/kactl/model";
import { allRows, findEntry } from "../ref/kactl/query";
import { entriesOf } from "../ref/langs";
import { memoryStore } from "../storage/history";
import { VIM_EDIT_SETTINGS_KEY } from "../storage/vim";
import { generateCodeSnippet } from "../typing/codegen";
import { CORPUS } from "../typing/corpus";
import { generateEditForLevel } from "../vim/drills/edit";
import { lessonFor } from "../vim/lessons";
import { CodeView } from "./gdb/CodeView";
import { Highlighted, synClass, Tokens } from "./Highlight";
import { KactlScreen } from "./KactlScreen";
import { CodeLinePicker } from "./maratona/LineChoicePicker";
import { RefScreen } from "./RefScreen";
import { StlScreen } from "./StlScreen";
import { TypingScreen } from "./TypingScreen";
import { Buffer } from "./vim/EditDrill";
import { LessonModal } from "./vim/Preview";
import { VimScreen } from "./VimScreen";

// T70 AC-7..AC-11: every code block wraps its non-plain tokens in syn-*
// spans without changing its text, and the Typing and Vim marks win
// (ADR-T70-1, ADR-T70-2).

const SYN = "syn-";
const VIM_MARKS = ["vim-cursor", "vim-diff-del", "vim-diff-add", "vim-target", "vim-selected"];
const ANY_SYN = '[class*="syn-"]';

function textNodes(root: Element): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) out.push(n as Text);
  return out;
}

/** The syntax class of the nearest syn-* element around `node`, up to `root`. */
function kindOf(node: Node, root: Element): TokenKind {
  for (let el = node.parentElement; el !== null; el = el.parentElement) {
    const cls = [...el.classList].find((c) => c.startsWith(SYN));
    if (cls !== undefined) return cls.slice(SYN.length) as TokenKind;
    if (el === root) break;
  }
  return "plain";
}

/** The syntax kind shown for each UTF-16 unit of the text of `root`. */
function domKinds(root: Element): TokenKind[] {
  return textNodes(root).flatMap((n) =>
    Array.from({ length: n.data.length }, () => kindOf(n, root)),
  );
}

/** Whether each UTF-16 unit of the text of `root` is inside an element with one of `classes`. */
function insideClass(root: Element, classes: readonly string[]): boolean[] {
  return textNodes(root).flatMap((n) => {
    let hit = false;
    for (let el = n.parentElement; el !== null && el !== root; el = el.parentElement) {
      const { classList } = el;
      if (classes.some((c) => classList.contains(c))) hit = true;
    }
    return Array.from({ length: n.data.length }, () => hit);
  });
}

const hasSyntax = (root: Element) => domKinds(root).some((k) => k !== "plain");

/** Vim: every character carries its syntax kind, except the marked ones, which stay plain. */
function expectMarksWin(root: Element, lang: HighlightLang | null) {
  const kinds = charKinds(lang, root.textContent ?? "");
  const marked = insideClass(root, VIM_MARKS);
  expect(domKinds(root)).toEqual(kinds.map((k, i) => (marked[i] === true ? "plain" : k)));
}

const tok = (kind: TokenKind, text: string): Token => ({ kind, text });

describe("Highlight components", () => {
  it("Highlighted keeps the exact text and wraps only non-plain tokens", () => {
    const text = "int x = 1; // c";
    render(
      <pre data-testid="out">
        <Highlighted lang="cpp" text={text} />
      </pre>,
    );
    const out = screen.getByTestId("out");
    expect(out.textContent).toBe(text);
    expect([...out.querySelectorAll("span")].map((s) => [s.className, s.textContent])).toEqual([
      ["syn-type", "int"],
      ["syn-number", "1"],
      ["syn-comment", "// c"],
    ]);
  });

  it("Highlighted without a language renders bare text", () => {
    render(
      <pre data-testid="out">
        <Highlighted lang={null} text="int x" />
      </pre>,
    );
    const out = screen.getByTestId("out");
    expect(out.textContent).toBe("int x");
    expect(out.querySelector("span")).toBeNull();
  });

  it("Tokens renders the given tokens in order", () => {
    const tokens = [
      tok("plain", "a "),
      tok("string", '"b"'),
      tok("plain", ";"),
      tok("keyword", "if"),
    ];
    render(
      <pre data-testid="out">
        <Tokens tokens={tokens} />
      </pre>,
    );
    const out = screen.getByTestId("out");
    expect(out.textContent).toBe('a "b";if');
    expect([...out.querySelectorAll("span")].map((s) => [s.className, s.textContent])).toEqual([
      ["syn-string", '"b"'],
      ["syn-keyword", "if"],
    ]);
  });

  it("synClass names the class of each kind and none for plain", () => {
    expect(synClass("plain")).toBe("");
    for (const kind of [
      "keyword",
      "type",
      "function",
      "string",
      "number",
      "comment",
      "preprocessor",
    ] as const) {
      expect(synClass(kind)).toBe(`syn-${kind}`);
    }
  });
});

describe("Highlight line views", () => {
  let clock: ManualClock;

  beforeEach(() => {
    vi.useFakeTimers();
    clock = manualClock();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("CodeView highlights each gdb line with comments carried across lines", () => {
    const lines = ["/* a", "b */ int x;", "int y; // c"];
    render(
      <CodeView
        file="sol.cpp"
        lines={lines}
        currentLine={2}
        breakpoints={[{ id: 1, line: 3, enabled: true }]}
        sessionLines={[]}
        codeTestId="code"
      />,
    );
    const code = screen.getByTestId("code");
    const texts = [...code.querySelectorAll(".gdb-line-text")];
    expect(texts.map((e) => e.textContent)).toEqual(lines);
    expect(texts.map((e) => domKinds(e))).toEqual(charKindsByLine("cpp", lines));
    expect(texts.map((e) => domKinds(e).slice(0, 4))).toEqual([
      ["comment", "comment", "comment", "comment"],
      ["comment", "comment", "comment", "comment"],
      ["type", "type", "type", "plain"],
    ]);
    expect(
      code.querySelectorAll(
        `.gdb-gutter-bp ${ANY_SYN}, .gdb-gutter-arrow ${ANY_SYN}, .gdb-gutter-num ${ANY_SYN}`,
      ),
    ).toHaveLength(0);
  });

  it("CodeLinePicker highlights the C++ of each line button", () => {
    const source = "#include <cstdio>\nint main() {\n  return 0; /* x\n */ }";
    const lines = source.split("\n");
    render(
      <CodeLinePicker
        code={source}
        selectedLine={null}
        focusedLine={1}
        disabled={false}
        onPickLine={vi.fn()}
        testId="picker"
      />,
    );
    const picker = screen.getByTestId("picker");
    const texts = [...picker.querySelectorAll(".compile-line-text")];
    expect(texts.map((e) => e.textContent)).toEqual(lines);
    expect(texts.map((e) => domKinds(e))).toEqual(charKindsByLine("cpp", lines));
    expect(texts.map((e) => domKinds(e)[0])).toEqual(["preprocessor", "type", "plain", "comment"]);
    expect(picker.querySelectorAll(`.compile-gutter ${ANY_SYN}`)).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Linha 2" })).toBeTruthy();
  });

  it("StlScreen highlights the shown C++ lines", () => {
    render(
      <StlScreen
        clock={clock}
        store={memoryStore()}
        newSeed={() => 31}
        onBack={vi.fn()}
        onRunning={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const texts = [...screen.getByTestId("stl-code").querySelectorAll(".gdb-line-text")];
    const lines = texts.map((e) => e.textContent ?? "");
    expect(lines.length).toBeGreaterThan(0);
    expect(texts.map((e) => domKinds(e))).toEqual(charKindsByLine("cpp", lines));
    expect(texts.some(hasSyntax)).toBe(true);
  });
});

describe("Highlight reference", () => {
  beforeEach(() => {
    history.replaceState(null, "", "/");
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    history.replaceState(null, "", "/");
  });

  it("RefScreen highlights the signature and example of a C++ entry", () => {
    const sort = entriesOf("cpp").find((e) => e.id === "sort");
    expect(sort).toBeDefined();
    history.replaceState(null, "", "/#cpp/sort");
    render(<RefScreen lang="cpp" />);
    const article = screen.getByRole("article", { name: sort?.title ?? "" });
    const example = within(article).getByTestId("ref-example");
    const signature = within(article).getByTestId("ref-signature");
    expect(example.textContent).toBe(sort?.example);
    expect(signature.textContent).toBe(sort?.signature);
    expect(domKinds(example)).toEqual(charKinds("cpp", sort?.example ?? ""));
    expect(domKinds(signature)).toEqual(charKinds("cpp", sort?.signature ?? ""));
    expect(hasSyntax(example)).toBe(true);
    for (const el of within(article).getAllByTestId("ref-full-code")) {
      expect(domKinds(el)).toEqual(charKinds("cpp", el.textContent ?? ""));
    }
  });

  it("RefScreen highlights a Python example as python", () => {
    const bisect = entriesOf("py").find((e) => e.id === "bisect_left");
    expect(bisect).toBeDefined();
    history.replaceState(null, "", "/#py/bisect_left");
    render(<RefScreen lang="py" />);
    const example = screen.getByTestId("ref-example");
    expect(domKinds(example)).toEqual(charKinds("python", bisect?.example ?? ""));
    expect(hasSyntax(example)).toBe(true);
    for (const el of screen.getAllByTestId("ref-full-code")) {
      expect(domKinds(el)).toEqual(charKinds("python", el.textContent ?? ""));
    }
  });

  it("RefScreen keeps input and output plain", () => {
    history.replaceState(null, "", "/#cpp/read_until_eof");
    render(<RefScreen lang="cpp" />);
    expect(hasSyntax(screen.getByTestId("ref-example"))).toBe(true);
    const io = [...screen.getAllByTestId("ref-output"), ...screen.queryAllByTestId("ref-input")];
    expect(io.length).toBeGreaterThan(0);
    for (const el of io) expect(el.querySelector(ANY_SYN)).toBeNull();
  });

  it("KactlScreen highlights the code and keeps usage and notice plain", () => {
    const floyd = findEntry(KACTL_DATA, "graph", "floydwarshall");
    if (floyd?.kind !== "full") throw new Error("FloydWarshall is not published");
    history.replaceState(null, "", "/#kactl/graph/floydwarshall");
    const first = render(<KactlScreen />);
    const code = screen.getByTestId("kactl-code");
    expect(code.textContent).toBe(floyd.code);
    expect(domKinds(code)).toEqual(charKinds("cpp", floyd.code));
    expect(hasSyntax(code)).toBe(true);
    first.unmount();

    const withUsage = allRows(KACTL_DATA)
      .map((r) => r.entry)
      .find((e): e is KactlFull => e.kind === "full" && e.usage !== undefined);
    expect(withUsage).toBeDefined();
    history.replaceState(null, "", `/#kactl/${withUsage?.topic ?? ""}/${withUsage?.id ?? ""}`);
    const second = render(<KactlScreen />);
    expect(screen.getByTestId("kactl-usage").querySelector(ANY_SYN)).toBeNull();
    second.unmount();

    history.replaceState(null, "", "/#kactl/numerical/fastsubsettransform");
    render(<KactlScreen />);
    expect(screen.getByTestId("kactl-notice").querySelector(ANY_SYN)).toBeNull();
  });
});

describe("Highlight typing", () => {
  const SEED = 5;
  let clock: ManualClock;

  beforeEach(() => {
    vi.useFakeTimers();
    clock = manualClock();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const store = memoryStore({ "popis.typing-settings": JSON.stringify(["cpp"]) });
    render(<TypingScreen clock={clock} store={store} newSeed={() => SEED} onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const snippet = generateCodeSnippet(SEED, ["cpp"]);
    return { snippet, kinds: charKinds("cpp", snippet.text) };
  }

  const code = () => screen.getByTestId("typing-code");
  const charSpans = () => [...code().querySelectorAll<HTMLElement>("span[data-mark]")];
  const box = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Código digitado" });
  const typeChars = (text: string) => {
    for (const ch of text) fireEvent.change(box(), { target: { value: ch } });
  };
  const spanKind = (span: HTMLElement): TokenKind => {
    const cls = [...span.classList].find((c) => c.startsWith(SYN));
    return cls === undefined ? "plain" : (cls.slice(SYN.length) as TokenKind);
  };

  it("TypingScreen highlights only pending characters away from the cursor", () => {
    const { snippet, kinds } = setup();
    expect(code().getAttribute("data-snippet-id")).toBe(snippet.id);
    expect(code().textContent).toBe(snippet.text);
    const spans = charSpans();
    expect(spans).toHaveLength(snippet.text.length);
    expect(
      spans.every((s) => s.dataset["mark"] === "pending" && s.classList.contains("mark-pending")),
    ).toBe(true);
    expect(spans[0]?.classList.contains("cursor")).toBe(true);
    expect(spans.map(spanKind)).toEqual(kinds.map((k, i) => (i === 0 ? "plain" : k)));
    expect(kinds.slice(1).some((k) => k !== "plain")).toBe(true);
  });

  it("TypingScreen removes the highlight from typed and wrong characters", () => {
    const { snippet, kinds } = setup();
    const firstLine = snippet.text.split("\n")[0] ?? "";
    const n = Math.min(4, firstLine.length - 1);
    expect(n).toBeGreaterThan(0);

    typeChars(firstLine.slice(0, n));
    expect(
      charSpans()
        .slice(0, n)
        .every((s) => s.dataset["mark"] === "correct"),
    ).toBe(true);
    expect(charSpans().map(spanKind)).toEqual(kinds.map((k, i) => (i <= n ? "plain" : k)));

    typeChars(firstLine[n] === "~" ? "!" : "~");
    expect(charSpans()[n]?.dataset["mark"]).toBe("wrong");
    expect(charSpans().map(spanKind)).toEqual(kinds.map((k, i) => (i <= n + 1 ? "plain" : k)));
  });
});

describe("Highlight vim", () => {
  const SEED = 21;
  let clock: ManualClock;

  beforeEach(() => {
    vi.useFakeTimers();
    clock = manualClock();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function renderVim(drill: "edit" | "learn") {
    const store = memoryStore({
      [VIM_EDIT_SETTINGS_KEY]: JSON.stringify({
        drill,
        durationS: 60,
        level: 1,
      }),
    });
    render(<VimScreen clock={clock} store={store} newSeed={() => SEED} onBack={vi.fn()} />);
  }

  it("Buffer highlights unmarked characters and lets the cursor, marks and selection win", () => {
    const lines = ["int a = 1;", "// x"];
    const mask = Array.from({ length: 15 }, (_, i) => i === 8);
    render(
      <pre data-testid="buf">
        <Buffer
          lines={lines}
          mask={mask}
          mark="vim-diff-del"
          cursor={{ line: 0, col: 0 }}
          lang="cpp"
          selection={(line) => (line === 1 ? { from: 0, to: 2 } : null)}
        />
      </pre>,
    );
    const buf = screen.getByTestId("buf");
    expect(buf.textContent).toBe("int a = 1;\n// x");
    expect(domKinds(buf)).toEqual([
      "plain",
      "type",
      "type",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "comment",
      "comment",
    ]);
    expect(screen.getByTestId("vim-cursor").className).toBe("vim-cursor");
    expect(buf.querySelector(".vim-diff-del")?.className).toBe("vim-diff-del");
    expect([...buf.querySelectorAll(".vim-selected")].map((s) => s.className)).toEqual([
      "vim-selected",
      "vim-selected",
    ]);
  });

  it("Buffer without a language renders no syntax class", () => {
    render(
      <pre data-testid="buf">
        <Buffer lines={["int a = 1;"]} mask={[]} mark="" cursor={null} />
      </pre>,
    );
    const buf = screen.getByTestId("buf");
    expect(buf.textContent).toBe("int a = 1;");
    expect(buf.querySelector(ANY_SYN)).toBeNull();
  });

  it("VimScreen edit highlights both buffers in the snippet language", () => {
    renderVim("edit");
    fireEvent.click(screen.getByRole("button", { name: "Começar" }));
    const edit = generateEditForLevel(SEED, 0, 1);
    const lang = CORPUS.find((s) => s.id === edit.snippetId)?.language ?? null;
    expect(lang).not.toBeNull();
    const code = screen.getByTestId("vim-code");
    const after = screen.getByTestId("vim-after");
    expect(code.textContent).toBe(edit.lines.join("\n"));
    expect(after.textContent).toBe(edit.after.join("\n"));
    expectMarksWin(code, lang);
    expectMarksWin(after, lang);
    expect(hasSyntax(code)).toBe(true);
  });

  it("VimScreen learn highlights the example and the exercise as C++", () => {
    renderVim("learn");
    const lesson = lessonFor("array-initializer");
    fireEvent.click(screen.getByRole("button", { name: new RegExp(lesson.title) }));
    fireEvent.click(screen.getByRole("button", { name: "Próxima etapa" }));
    const example = screen.getByTestId("learn-buffer");
    expect(example.textContent).toBe(lesson.example.lines.join("\n"));
    expectMarksWin(example, "cpp");
    expect(hasSyntax(example)).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Pular para Praticar" }));
    expectMarksWin(screen.getByTestId("vim-code"), "cpp");
  });

  it("LessonModal highlights the example as C++ with the cursor winning", () => {
    render(<LessonModal lessonId="edit-insert-line" onClose={vi.fn()} />);
    const example = document.querySelector(".vim-example .vim-code");
    if (example === null) throw new Error("no example buffer");
    expect(example.textContent).toBe("    int ans = 0");
    expect(example.querySelector(".vim-cursor")?.textContent).toBe("a");
    expectMarksWin(example, "cpp");
    expect(domKinds(example)).toEqual([
      "plain",
      "plain",
      "plain",
      "plain",
      "type",
      "type",
      "type",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "plain",
      "number",
    ]);
  });
});
