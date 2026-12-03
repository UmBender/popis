import type { ReactNode } from "react";

export interface CardProps {
  title?: string;
  className?: string;
  children: ReactNode;
}

export function Card(_props: CardProps): ReactNode {
  throw new Error("todo");
}
