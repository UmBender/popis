import type { ReactNode } from "react";

export type VimLevelTipItem = {
  readonly code?: string;
  readonly text: string;
};

export type VimLevelOption<T extends string | number = string | number> = {
  readonly value: T;
  readonly label: string;
  readonly tipTitle: string;
  readonly items: readonly VimLevelTipItem[];
};

export type VimLevelPickerProps<T extends string | number = string | number> = {
  readonly options: readonly VimLevelOption<T>[];
  readonly value: T;
  readonly disabled?: boolean;
  readonly hint?: string;
  readonly onChange: (value: T) => void;
};

/** Segmented level picker with hover/focus command preview tooltip (T90 AC-9). */
export function VimLevelPicker<T extends string | number>(
  props: VimLevelPickerProps<T>,
): ReactNode {
  void props;
  throw new Error("todo");
}
