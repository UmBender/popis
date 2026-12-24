import { describe, expect, it } from "vitest";
import { answerText, readableConfigLabel, seconds, skillLabel } from "./format";

describe("format", () => {
  it("skillLabel names known skills and passes unknown ones through", () => {
    expect(skillLabel("arithmetic.mul")).toBe("Multiplicação");
    expect(skillLabel("division.floor")).toBe("Piso");
    expect(skillLabel("future.skill")).toBe("future.skill");
  });

  it.each([
    ["distance", "Distância"],
    ["solve", "Equação"],
    ["count", "Contagem"],
    ["min-sum", "Soma mínima"],
    ["manhattan", "Manhattan"],
  ])("skillLabel names the absolute value skill %s", (kind, label) => {
    expect(skillLabel(`absolute.${kind}`)).toBe(label);
  });

  it("skillLabel names the primes skill", () => {
    expect(skillLabel("primes.spf")).toBe("Menor fator primo");
  });

  it("skillLabel names the estimation kinds", () => {
    expect(skillLabel("estimation.complexity")).toBe("Complexidade");
    expect(skillLabel("estimation.magnitude")).toBe("Ordem de grandeza");
    expect(skillLabel("estimation.overflow")).toBe("Overflow");
  });

  it("answerText shows the option number and text of multiple-choice answers", () => {
    const base = { skill: "s", prompt: "p", seed: 0, params: null };
    expect(answerText({ ...base, answer: "2", choices: ["int32", "int64", "nenhum"] })).toBe(
      "2) int64",
    );
    expect(answerText({ ...base, answer: "-4" })).toBe("-4");
  });

  it("skillLabel names the sums skills", () => {
    expect(skillLabel("sums.sum")).toBe("Somatório");
    expect(skillLabel("sums.loop")).toBe("Laços");
  });

  it("skillLabel names gdb command and output kinds", () => {
    expect(skillLabel("gdb.cmd.break-cond")).toBe("Break condicional (if)");
    expect(skillLabel("gdb.cmd.andar")).toBe("Andar (next, step, finish, until)");
    expect(skillLabel("gdb.cmd.unknown")).toBe("gdb.cmd.unknown");
    expect(skillLabel("gdb.out.formato")).toBe("Formatos (p/x, /d, /u, /o, /t)");
    expect(skillLabel("gdb.out.ponteiro")).toBe("Ponteiros (*, ->, nullptr, whatis)");
    expect(skillLabel("gdb.out.unknown")).toBe("gdb.out.unknown");
  });

  it("skillLabel names shell command kinds", () => {
    expect(skillLabel("shell.compilar")).toBe("Compilar (g++, avisos, sanitizers)");
    expect(skillLabel("shell.scripts")).toBe("Scripts (if, for, função, exit)");
    expect(skillLabel("shell.unknown")).toBe("shell.unknown");
  });

  it("skillLabel names regex item kinds", () => {
    expect(skillLabel("regex.casar")).toBe("Casar linhas");
    expect(skillLabel("regex.ler")).toBe("Ler regex");
    expect(skillLabel("regex.extrair")).toBe("Extrair grupo 1");
    expect(skillLabel("regex.trocar")).toBe("Trocar texto");
    expect(skillLabel("regex.unknown")).toBe("regex.unknown");
  });

  it("seconds uses two decimals and a decimal comma", () => {
    expect(seconds(1500)).toBe("1,50 s");
    expect(seconds(0)).toBe("0,00 s");
  });
});

describe("T78 AC-3: readableConfigLabel", () => {
  it("readableConfigLabel turns a words config key into the text label", () => {
    expect(readableConfigLabel("words:pt:200:time:30:false:false:false")).toBe(
      "palavras · português · 200 · 30 s",
    );
  });

  it("readableConfigLabel shows word count, punctuation, numbers and lenient accents", () => {
    expect(readableConfigLabel("words:en:1000:words:25:true:true:true")).toBe(
      "palavras · inglês · 1000 · 25 palavras · pontuação · números · acentos opcionais",
    );
  });

  it("readableConfigLabel turns a quote config key into the text label", () => {
    expect(readableConfigLabel("quote:pt:false")).toBe("frase · português");
    expect(readableConfigLabel("quote:en:true")).toBe("frase · inglês · acentos opcionais");
  });

  it("readableConfigLabel passes other labels through unchanged", () => {
    for (const label of [
      "Nível 2 · 30 s",
      "words:xx:1",
      "",
      "words:xx:200:time:30:false:false:false",
      "words:pt:300:time:30:false:false:false",
      "words:pt:200:hours:30:false:false:false",
      "words:pt:200:time:0:false:false:false",
      "words:pt:200:time:-5:false:false:false",
      "words:pt:200:time:2.5:false:false:false",
      "words:pt:200:time:abc:false:false:false",
      "words:pt:200:time:30:yes:false:false",
      "words:pt:200:time:30:false:false",
      "quote:pt",
      "quote:fr:false",
      "quote:pt:maybe",
      "quote:pt:false:extra",
    ]) {
      expect(readableConfigLabel(label)).toBe(label);
    }
  });
});
