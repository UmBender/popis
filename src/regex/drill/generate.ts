import { createRng, deriveSeed } from "../../core/rng";
import type { RegexDialect } from "../compile";
import { REGEX_ITEM_KINDS, type RegexItem, type RegexItemKind } from "../types";
import { CASAR_BUILDERS, CASAR_FAMILIES } from "./casar";
import { EXTRAIR_BUILDERS, EXTRAIR_FAMILIES } from "./extrair";
import { LER_BUILDERS, LER_FAMILIES } from "./ler";
import { TROCAR_BUILDERS, TROCAR_FAMILIES } from "./trocar";

export const REGEX_FAMILIES: readonly string[] = [
  ...CASAR_FAMILIES,
  ...LER_FAMILIES,
  ...EXTRAIR_FAMILIES,
  ...TROCAR_FAMILIES,
];

type FamilyBuilder = (
  rng: ReturnType<typeof createRng>,
  dialect: RegexDialect,
  id: string,
) => RegexItem;

const FAMILY_BUILDERS: ReadonlyMap<string, readonly [RegexItemKind, FamilyBuilder]> = new Map<
  string,
  readonly [RegexItemKind, FamilyBuilder]
>([
  ...CASAR_BUILDERS.map(
    ([family, build]) =>
      [family, ["casar", build] as const] satisfies readonly [
        string,
        readonly [RegexItemKind, FamilyBuilder],
      ],
  ),
  ...LER_FAMILIES.map(
    (family, i) =>
      [family, ["ler", LER_BUILDERS[i]!] as const] satisfies readonly [
        string,
        readonly [RegexItemKind, FamilyBuilder],
      ],
  ),
  ...EXTRAIR_FAMILIES.map(
    (family, i) =>
      [family, ["extrair", EXTRAIR_BUILDERS[i]!] as const] satisfies readonly [
        string,
        readonly [RegexItemKind, FamilyBuilder],
      ],
  ),
  ...TROCAR_FAMILIES.map(
    (family, i) =>
      [family, ["trocar", TROCAR_BUILDERS[i]!] as const] satisfies readonly [
        string,
        readonly [RegexItemKind, FamilyBuilder],
      ],
  ),
]);

/** Deterministic generator for a specific named regex family. */
export function generateRegexItemByFamily(
  seed: number,
  index: number,
  dialect: RegexDialect,
  family: string,
): RegexItem {
  const entry = FAMILY_BUILDERS.get(family);
  if (entry === undefined) {
    throw new Error(`Unknown regex family: ${family}`);
  }
  const [kind, build] = entry;
  const rng = createRng(deriveSeed(seed, index));
  const id = `rx-${String(seed)}-${String(index)}-${kind}-${dialect}`;
  return build(rng, dialect, id);
}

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
