import type { ReactNode } from "react";

export interface TableProps {
  caption?: string;
  className?: string;
  head: readonly ReactNode[];
  rows: readonly (readonly ReactNode[])[];
}

export function Table(_props: TableProps): ReactNode {
  throw new Error("todo");
}
