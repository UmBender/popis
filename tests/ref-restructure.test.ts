import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { CPP_ENTRIES, CPP_SECTIONS } from "../src/ref/cpp";
import { PY_ENTRIES, PY_SECTIONS } from "../src/ref/py";
import { read, ROOT } from "./source-files";

// T97: structural checks for the reference restructure ADR, static HTML
// prototype, hash compatibility and child task breakdown (T101–T106).

const ADR =
  "docs/decisions/ADR-T97-1 Reestruturação da Referência em tópicos, verbetes e explicações visuais.md";
const PROTOTYPE = "docs/proposals/telas/b/referencia.html";
const THEME = "docs/architecture/Theme.md";

const CHILD_TASKS = [
  {
    id: "T101",
    file: "docs/tasks/T101 Referência - nova navegação, modelo e filtros.md",
    deps: ["T97"],
  },
  {
    id: "T102",
    file: "docs/tasks/T102 Referência - componentes declarativos de explicação visual.md",
    deps: ["T101"],
  },
  {
    id: "T103",
    file: "docs/tasks/T103 Referência - introduções e visuais de C++ (base e estruturas).md",
    deps: ["T102"],
  },
  {
    id: "T104",
    file: "docs/tasks/T104 Referência - introduções e visuais de C++ (bits, matemática e extensões).md",
    deps: ["T102"],
  },
  {
    id: "T105",
    file: "docs/tasks/T105 Referência - introduções e visuais de Python.md",
    deps: ["T102"],
  },
  {
    id: "T106",
    file: "docs/tasks/T106 Referência - notas e visuais em português para o KACTL.md",
    deps: ["T102"],
  },
] as const;

function parseFrontmatter(text: string): Record<string, string> {
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) return {};
  const map: Record<string, string> = {};
  for (const line of (match[1] ?? "").split("\n")) {
    const sep = line.indexOf(":");
    if (sep > 0) map[line.slice(0, sep).trim()] = line.slice(sep + 1).trim();
  }
  return map;
}

function themeHexValues(): Set<string> {
  const md = read(THEME);
  const out = new Set<string>();
  for (const m of md.matchAll(/`(#[0-9a-fA-F]{6})`/g)) {
    out.add((m[1] ?? "").toLowerCase());
  }
  return out;
}

describe("T97 reference restructure", () => {
  it("ADR-T97-1 records every architecture decision and amends prior reference ADRs", () => {
    expect(existsSync(join(ROOT, ADR))).toBe(true);
    const text = read(ADR);
    const fm = parseFrontmatter(text);

    expect(fm.id).toBe("ADR-T97-1");
    expect(fm.status).toBe("accepted");
    expect(fm.task).toBe("T97");
    for (const prior of ["ADR-T46-1", "ADR-T47-1", "ADR-T62-1", "ADR-T63-1"]) {
      expect(fm.amends).toContain(prior);
    }

    const lower = text.toLowerCase();
    for (const phrase of [
      "grouptabs",
      "capa da linguagem",
      "página do tópico",
      "página do verbete",
      "obrigatórios",
      "código e saída anotados",
      "passo a passo de estado",
      "diagramas svg",
      "data.json",
      "impressão",
    ]) {
      expect(lower, `missing concept: ${phrase}`).toContain(phrase);
    }
  });

  it("prototype covers all four reference views and three visual formats", () => {
    expect(existsSync(join(ROOT, PROTOTYPE))).toBe(true);
    const html = read(PROTOTYPE);

    expect(html).toContain('href="style.css"');
    for (const view of ["cover", "topic", "entry", "kactl"]) {
      expect(html, `missing view ${view}`).toContain(`data-view="${view}"`);
    }
    for (const visual of ["annotated", "steps", "diagram"]) {
      expect(html, `missing visual format ${visual}`).toContain(`data-visual="${visual}"`);
    }
    expect(html).toMatch(/<svg[\s>]/);

    for (const heading of [
      "Quando usar",
      "Como utilizar",
      "Complexidade",
      "Explicação visual",
      "Exemplos completos",
      "Armadilhas",
      "Créditos",
    ]) {
      expect(html, `missing section heading: ${heading}`).toContain(heading);
    }

    for (const tab of ["C++", "Python", "KACTL"]) {
      expect(html, `missing group tab: ${tab}`).toContain(tab);
    }
    expect(html).toContain("não existe na WF");
  });

  it("prototype uses only Kanagawa Dragon palette tokens", () => {
    expect(existsSync(join(ROOT, PROTOTYPE))).toBe(true);
    const html = read(PROTOTYPE);
    const allowed = themeHexValues();
    expect(allowed.size).toBeGreaterThan(0);

    // No rgb()/rgba()/hsl() colour literals anywhere in the prototype.
    expect(html).not.toMatch(/\b(?:rgba?|hsla?)\(/i);

    // Any hex literal (e.g. :root syntax token declarations) must be in Theme.md.
    // Ignore HTML entity references like &#x27; or anchor hashes like #cpp/vector.
    const styles = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)]
      .map((m) => m[1] ?? "")
      .join("\n");
    const hexes = [...styles.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g)].map((m) =>
      (m[0] ?? "").toLowerCase(),
    );
    for (const hex of hexes) {
      expect(allowed.has(hex), `colour ${hex} not in Theme.md`).toBe(true);
    }
  });

  it("section ids do not collide with entry ids in cpp or py", () => {
    const cppEntries = new Set(CPP_ENTRIES.map((e) => e.id));
    const pyEntries = new Set(PY_ENTRIES.map((e) => e.id));

    expect(CPP_SECTIONS.filter((s) => cppEntries.has(s.id))).toEqual([]);
    expect(PY_SECTIONS.filter((s) => pyEntries.has(s.id))).toEqual([]);
  });

  it("child tasks T101–T106 exist with valid frontmatter and dependency graph", () => {
    const ids = new Set<string>(["T97"]);
    for (const task of CHILD_TASKS) {
      expect(existsSync(join(ROOT, task.file)), `missing ${task.file}`).toBe(true);
      const text = read(task.file);
      const fm = parseFrontmatter(text);

      expect(fm.id).toBe(task.id);
      expect(["todo", "ready", "in-progress", "review", "done"]).toContain(fm.status);
      expect(fm.branch).toMatch(new RegExp(`^task/${task.id}-[a-z0-9-]+$`));
      for (const dep of task.deps) {
        expect(fm.depends_on).toContain(dep);
        expect(ids.has(dep), `dependency ${dep} must precede ${task.id}`).toBe(true);
      }
      expect(text).toContain("## Goal");
      expect(text).toContain("## Out of scope");
      ids.add(task.id);
    }
  });

  it("child tasks cover every C++ and Python section", () => {
    const cppDocs = read(CHILD_TASKS[2].file) + "\n" + read(CHILD_TASKS[3].file);
    const pyDocs = read(CHILD_TASKS[4].file);

    for (const sec of CPP_SECTIONS) {
      expect(cppDocs, `missing C++ section ${sec.id} (${sec.title})`).toContain(`\`${sec.id}\``);
    }
    for (const sec of PY_SECTIONS) {
      expect(pyDocs, `missing Python section ${sec.id} (${sec.title})`).toContain(`\`${sec.id}\``);
    }
  });
});
