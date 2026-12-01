import { formatDate } from "./recency";
import type { InventoryResult, StyleProfile } from "./types";

export interface ReportInput {
  readonly commitSha: string;
  readonly inventory: InventoryResult;
  readonly profile: StyleProfile;
}

/** Generate the Portuguese review report (`docs/architecture/Biblioteca de trechos.md`). */
export function buildReport(input: ReportInput): string {
  const { commitSha, inventory, profile } = input;
  const lines: string[] = [
    "---",
    "tags: [architecture]",
    `source_commit: ${commitSha}`,
    "---",
    "",
    "# Biblioteca de trechos",
    "",
    "> [!NOTE]",
    "> Só o `profile.json` é gravado em `src/typing/library/`. Os trechos de digitação vêm do gempro-notebook (ADR-T69-1).",
    "",
    `Commit analisado do repositorio \`comp\`: \`${commitSha}\``,
    "",
    "## Inventario",
    "",
    "| Categoria | Arquivos |",
    "| --- | ---: |",
    `| Do dono | ${inventory.owned.length} |`,
    `| De terceiros | ${inventory.thirdParty.length} |`,
    `| Duplicados | ${inventory.duplicates.length} |`,
    `| Marcados | ${inventory.flagged.length} |`,
    "",
    "## Perfil de estilo (`profile.json`)",
    "",
    `- Identificadores: ${profile.identifiers.length}`,
    `- Idiomas de uma linha: ${profile.idioms.length}`,
    `- Constantes: ${profile.constants.length}`,
    "",
    "## Arquivos marcados",
    "",
  ];

  if (inventory.flagged.length === 0) {
    lines.push("Nenhum arquivo marcado.");
  } else {
    for (const f of inventory.flagged) {
      lines.push(`- \`${f.path}\` (${formatDate(f.createdAt)}) — ${f.reason}`);
    }
  }

  lines.push("");
  return lines.join("\n");
}
