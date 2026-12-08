import type { ReactNode } from "react";

export type LevelTipItem = {
  readonly code?: string;
  readonly text: string;
};

export type LevelOption<T extends string | number = string | number> = {
  readonly value: T;
  readonly label: string;
  readonly tipTitle: string;
  readonly items: readonly LevelTipItem[];
};

export type LevelPickerProps<T extends string | number = string | number> = {
  readonly options: readonly LevelOption<T>[];
  readonly value: T;
  readonly disabled?: boolean;
  readonly hint?: string;
  readonly legend?: string;
  readonly ariaLabel?: string;
  readonly tipTestId?: string;
  readonly onChange: (value: T) => void;
};

/** Shared segmented level picker with hover/focus preview tooltip (T95 AC-3). */
export function LevelPicker<T extends string | number>(props: LevelPickerProps<T>): ReactNode {
  void props;
  throw new Error("todo");
}
