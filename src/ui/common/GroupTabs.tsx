import type { ReactNode } from "react";
import "./GroupTabs.css";

export interface GroupTab<T extends string = string> {
  readonly id: T;
  readonly label: string;
}

export interface GroupTabsProps<T extends string = string> {
  readonly title: string;
  readonly tabs: readonly GroupTab<T>[];
  readonly active: T;
  readonly onSelect: (id: T) => void;
  readonly autoFocusActive?: boolean;
}

/** Group heading paired with a joined bar of screen-switching buttons. */
export function GroupTabs<T extends string = string>(props: GroupTabsProps<T>): ReactNode {
  void props;
  throw new Error("todo");
}
