import { describe, expect, it } from "vitest";
import { read } from "./source-files";

// T96 AC-8: the Guia print stylesheet hides the Maratona tabs and the action bar and flattens the
// section cards, so the checklist still fits one A4 page.

const CSS = read("src/ui/app.css");

/** The `@media print` block that styles the Guia (the block that mentions `.guide-bar`). */
function guidePrintBlock(): string {
  const block = CSS.split("@media print").find((part) => part.includes(".guide-bar"));
  expect(block, "a @media print block styles .guide-bar").toBeDefined();
  return block ?? "";
}

/** The declarations of the first rule in `block` whose selector list contains `selector`. */
function declarationsFor(block: string, selector: string): string {
  const rules = [...block.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const rule = rules.find((m) =>
    (m[1] ?? "")
      .split(",")
      .map((s) => s.trim())
      .includes(selector),
  );
  expect(rule, `print rule for ${selector}`).toBeDefined();
  return rule?.[2] ?? "";
}

describe("maratona print stylesheet (T96 AC-8)", () => {
  it("print CSS hides tabs and action bar and flattens cards", () => {
    const block = guidePrintBlock();

    expect(declarationsFor(block, ".guide .group-tabs-header")).toMatch(/display:\s*none/);
    expect(declarationsFor(block, ".guide-bar")).toMatch(/display:\s*none/);

    const card = declarationsFor(block, ".guide .card");
    expect(card).toMatch(/border:\s*none/);
    expect(card).toMatch(/padding:\s*0/);
    expect(card).toMatch(/box-shadow:\s*none/);
  });

  it("guide screen is centered at 55rem like the other config pages", () => {
    expect(CSS).toMatch(/\.shell-main > \.screen\.config\s*\{[^}]*max-width:\s*55rem/);
  });
});
