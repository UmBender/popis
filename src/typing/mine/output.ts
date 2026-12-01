import { clusterSnippets } from "./cluster";
import { buildInventory } from "./inventory";
import { buildProfile } from "./profile";
import { buildReport } from "./report";
import { detectTemplate } from "./template";
import type { LibraryFile, MineOptions, MineOutput, RepoFile } from "./types";

const DEFAULT_MAX_SNIPPETS = 30;

/** Run the complete deterministic mining pipeline and assemble output files and report. */
export function mineLibrary(files: readonly RepoFile[], options: MineOptions): MineOutput {
  const inventory = buildInventory(files);
  const template = detectTemplate(inventory.owned);
  const maxSnippets = options.maxSnippets ?? DEFAULT_MAX_SNIPPETS;
  const snippets = clusterSnippets(inventory.owned).slice(0, maxSnippets);
  const profile = buildProfile(inventory.owned);

  // Only the profile is written: typing snippets come from the gempro-notebook (ADR-T69-1).
  const outputFiles: readonly LibraryFile[] = [
    { filename: "profile.json", content: `${JSON.stringify(profile, null, 2)}\n` },
  ];

  const report = buildReport({ commitSha: options.commitSha, inventory, profile });

  return {
    inventory,
    template,
    snippets,
    profile,
    files: outputFiles,
    report,
  };
}
