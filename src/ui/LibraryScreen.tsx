import type { ReactNode } from "react";
import type { LibraryEntry } from "../lib/model";
import type { RefTabId } from "./ref/RefParts";

type Props = {
  /** Fetches the entries; `loadLibrary` when absent (ADR-T110-1, ADR-T146-1). */
  readonly load?: () => Promise<readonly LibraryEntry[]>;
  readonly onSelectTab?: (tab: RefTabId) => void;
  readonly autoFocusTab?: boolean;
};

/** The own library area of the reference (T151, ADR-T151-1). */
export function LibraryScreen(_props: Props): ReactNode {
  throw new Error("todo");
}
