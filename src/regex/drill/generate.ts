import { createRng, deriveSeed } from "../../core/rng";
import type { RegexDialect } from "../compile";
import { REGEX_ITEM_KINDS, type RegexItem, type RegexItemKind } from "../types";
import { CASAR_BUILDERS } from "./casar";
import { EXTRAIR_BUILDERS } from "./extrair";
import { LER_BUILDERS } from "./ler";
import { TROCAR_BUILDERS } from "./trocar";

/** Deterministic generator for regex practice items (AC-3). */
export function generateRegexItem(
  seed: number,
  index: number,
  dialect: RegexDialect,
  kinds?: readonly RegexItemKind[],
): RegexItem {
  const pool = kinds !== undefined && kinds.length > 0 ? kinds : REGEX_ITEM_KINDS;
  const seedRng = createRng(seed);
  const kindOffset = seedRng.int(0, pool.length - 1);
  const familyOffset = seedRng.int(0, 100);
  const kind = pool[(kindOffset + index) % pool.length]!;
  const rng = createRng(deriveSeed(seed, index));
  const id = `rx-${String(seed)}-${String(index)}-${kind}-${dialect}`;

  if (kind === "casar") {
    const [, build] = CASAR_BUILDERS[(familyOffset + index) % CASAR_BUILDERS.length]!;
    return build(rng, dialect, id);
  }
  if (kind === "extrair") {
    const build = EXTRAIR_BUILDERS[(familyOffset + index) % EXTRAIR_BUILDERS.length]!;
    return build(rng, dialect, id);
  }
  if (kind === "trocar") {
    const build = TROCAR_BUILDERS[(familyOffset + index) % TROCAR_BUILDERS.length]!;
    return build(rng, dialect, id);
  }
  const build = LER_BUILDERS[(familyOffset + index) % LER_BUILDERS.length]!;
  return build(rng, dialect, id);
}
