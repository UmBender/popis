// Bug: the T55 and T56 memory research notes stated things their sources do not
// say (F22 "negative" far transfer, F6 and F3 findings left out, a wrong F27 link,
// F9, F10, F19 and F25 misread). Each note must state only what the checked
// abstracts or searches support, and the T64 log must show how each source was checked.
import { describe, expect, it } from "vitest";
import { read } from "../source-files";

const TECHNIQUES = "docs/architecture/Memorização - técnicas.md";
const PRACTICE = "docs/architecture/Memorização - prática.md";
const T55 = "docs/tasks/T55 Memória - pesquisa de técnicas de memorização.md";
const T56 = "docs/tasks/T56 Memória - pesquisa de métodos de prática.md";
const T64 = "docs/tasks/T64 Memória - correção das notas de pesquisa.md";

const SEARCH_ONLY = "(só busca)";

/** The body of the `## title` section, up to the next `## ` heading. */
function section(path: string, title: string): string {
  const text = read(path);
  const start = text.indexOf(`\n## ${title}\n`);
  expect(start, `${path}: missing "## ${title}"`).toBeGreaterThanOrEqual(0);
  const rest = text.slice(start + title.length + 5);
  const end = rest.search(/^## /m);
  return end < 0 ? rest : rest.slice(0, end);
}

/** The body of the `### title` block, up to the next `##`/`###` heading. */
function block(path: string, title: string): string {
  const text = read(path);
  const start = text.indexOf(`\n### ${title}\n`);
  expect(start, `${path}: missing "### ${title}"`).toBeGreaterThanOrEqual(0);
  const rest = text.slice(start + title.length + 6);
  const end = rest.search(/^#{2,3} /m);
  return end < 0 ? rest : rest.slice(0, end);
}

/** The `- [Fn] …` item of `## Fontes`, continuation lines joined. */
function source(path: string, key: string): string {
  const lines = section(path, "Fontes").split("\n");
  const start = lines.findIndex((line) => line.startsWith(`- [${key}] `));
  expect(start, `${path}: source ${key} not listed`).toBeGreaterThanOrEqual(0);
  const item = [lines[start] ?? ""];
  for (const line of lines.slice(start + 1)) {
    if (!/^\s+\S/.test(line)) break;
    item.push(line.trim());
  }
  return item.join(" ");
}

function sourceKeys(path: string): string[] {
  return [...section(path, "Fontes").matchAll(/^- \[(F\d+)\]/gm)].map((m) => m[1] ?? "");
}

/** Text collapsed to single spaces, so phrases can wrap across lines. */
function flat(text: string): string {
  return text.replace(/\s+/g, " ");
}

function tableRows(text: string): string[][] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.startsWith("|"))
    .map((line) =>
      line
        .replace(/^\||\|$/g, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells) => !cells.every((cell) => /^:?-+:?$/.test(cell)));
}

describe("regression T64 memory-research-claims", () => {
  it("techniques note F22 says far transfer is rare, not negative, and names the children studies", () => {
    const text = flat(block(TECHNIQUES, "Treino de memória de trabalho"));

    expect(text).not.toMatch(/transferência distante negativa/);
    expect(text).toMatch(/transferência distante é rara/);
    expect(text).toMatch(/crianças/);
    expect(text).toMatch(/qualidade do desenho/);
  });

  it("techniques note F6 reports all three phonetic system experiments", () => {
    const text = flat(block(TECHNIQUES, "Sistema major"));

    expect(text).toMatch(/três experimentos/);
    expect(text).toMatch(/significativamente mais/);
    expect(text).toMatch(/significativamente menos/);
    expect(text).not.toMatch(/nas condições do estudo, quem foi treinado não lembrou mais/);
  });

  it("techniques note F3 reports the low to very low evidence quality", () => {
    const text = flat(block(TECHNIQUES, "Método dos lugares"));

    expect(text).toMatch(/baixa a muito baixa \[F3\]/);
    expect(text).toMatch(/risco de viés/);
  });

  it("techniques note gives no invented learning times", () => {
    const text = flat(read(TECHNIQUES));

    expect(text).not.toMatch(/leva semanas/);
  });

  it("techniques note cites testing and spacing sources for procedures and code", () => {
    const line = flat(section(TECHNIQUES, "Comparação"))
      .split("- **")
      .find((item) => item.startsWith("Procedimentos e código:**"));

    expect(line, "missing the procedures and code recommendation").toBeDefined();
    expect(line).toMatch(/\[F16\]/);
    expect(line).toMatch(/\[F18\]/);
    expect(line).toMatch(/\[F19\]/);
  });

  it("practice note F27 links the edit distance paper, not the correction notice", () => {
    const item = source(PRACTICE, "F27");

    expect(item).not.toMatch(/35882750/);
    expect(item).toMatch(/https:\/\/doi\.org\/10\.3758\/s13428-022-01908-2/);
  });

  it("practice note F9 says blocking beat interleaving for words", () => {
    const text = flat(block(PRACTICE, "Intercalação"));
    const item = source(PRACTICE, "F9");

    expect(text).toMatch(/g = −0,39/);
    expect(text).toMatch(/bloco foi melhor/);
    expect(item).toMatch(/g = −0,39/);
  });

  it("practice note F25 calls transfer beyond untrained n-back very small", () => {
    const method = flat(block(PRACTICE, "Treino de memória de trabalho e transferência"));
    const limits = flat(section(PRACTICE, "Limites honestos"));
    const item = source(PRACTICE, "F25");

    for (const text of [method, item]) {
      expect(text).toMatch(/muito pequen/);
      expect(text).not.toMatch(/pequena para inteligência fluida/);
    }
    expect(limits).not.toMatch(/pode aparecer \[F25\]/);
    expect(limits).toMatch(/muito pequen\S* \[F25\]/);
  });

  it("practice note F10 reports feedback after errors, not right or wrong against none", () => {
    const text = flat(block(PRACTICE, "Feedback"));
    const item = source(PRACTICE, "F10");

    for (const part of [text, item]) {
      expect(part).not.toMatch(/não foi melhor que nenhum/);
      expect(part).toMatch(/depois de um erro/);
      expect(part).toMatch(/depois de um acerto/);
    }
  });

  it("practice note F19 reports the 20 sessions and marks the S.F. claim as search only", () => {
    const item = source(PRACTICE, "F19");
    const method = flat(block(PRACTICE, "Prática deliberada aplicada à memória"));

    expect(item).toMatch(/20 sessões/);
    expect(item).toMatch(/dígitos falados/);
    expect(item).toContain(SEARCH_ONLY);
    expect(method).toMatch(/\[F19\] \(só busca\)/);
  });

  it("correction log has a checked row for every source of both notes", () => {
    const [header, ...rows] = tableRows(section(T64, "Log"));
    const notes = { técnicas: TECHNIQUES, prática: PRACTICE };

    expect(header).toEqual(["Nota", "Fonte", "Afirmação", "Conferida por", "Trecho", "Resultado"]);
    for (const [name, path] of Object.entries(notes)) {
      const covered = new Set(rows.filter((row) => row[0] === name).map((row) => row[1]));
      const missing = sourceKeys(path).filter((key) => !covered.has(key));
      expect(missing, `${name}: sources without a row`).toEqual([]);
    }
    const bad = rows.filter(
      ([note = "", key = "", claim = "", how = "", quote = "", result = ""]) => {
        const checked = how === "resumo" || how === "busca";
        return (
          !(note in notes) ||
          !/^F\d+$/.test(key) ||
          claim === "" ||
          !["resumo", "busca", "não conferida"].includes(how) ||
          (checked && !/\p{L}{3}/u.test(quote)) ||
          !["mantida", "corrigida", "retirada"].includes(result)
        );
      },
    );
    expect(bad, "malformed rows").toEqual([]);
  });

  it("practice note covers deliberate interference with a listed source", () => {
    const text = flat(read(PRACTICE));
    const listed = new Set(sourceKeys(PRACTICE));
    const sentence = /interferência proposital[^.]*?\[(F\d+)\]/.exec(text);

    expect(sentence, "no cited sentence about interferência proposital").not.toBeNull();
    expect(listed.has(sentence?.[1] ?? "")).toBe(true);
    expect(source(PRACTICE, "F30")).toMatch(/Redick/);
  });

  it("T55 log gains a T64 correction line and T56 subtasks match its commits", () => {
    const t55 = flat(section(T55, "Log"));
    const t56 = section(T56, "Subtasks (one commit each)");

    expect(t55).toMatch(/correção \(T64\)/);
    expect(t55).toMatch(/d = 0,40/);
    expect(t56).toMatch(/- \[x\] docs — `docs\(T56\): record memory practice research log`/);
    expect(t56).not.toMatch(/- \[x\] quality — `chore\(T56\): pass check`/);
  });

  it("both research notes say their source keys are local to the note", () => {
    for (const path of [TECHNIQUES, PRACTICE]) {
      const intro = flat(section(path, "Fontes").split("\n- [F")[0] ?? "");
      expect(intro, path).toMatch(/valem só dentro desta nota/);
      expect(intro, path).toContain(SEARCH_ONLY);
    }
  });
});
