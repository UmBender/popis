import type { ReactNode } from "react";

export interface CheckLineProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Flat checkable row backed by a drawn checkbox input. */
export function CheckLine(props: CheckLineProps): ReactNode {
  void props;
  throw new Error("todo");
}
