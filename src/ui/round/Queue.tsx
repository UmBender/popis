import type { ReactNode } from "react";
import type { Verdict } from "../verdicts";

/**
 * The judge's verdicts, newest last with a fading outline
 * (docs/architecture/Shell.md); shown in the results since T76 (AC-3).
 */
export function Queue(props: { readonly marks: readonly Verdict[] }): ReactNode {
  void props;
  throw new Error("todo");
}
