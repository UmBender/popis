import type { ReactNode } from "react";
import type { KeyboardLayout } from "../../typing/learn/layouts";

export type VirtualKeyboardProps = {
  readonly layout: KeyboardLayout;
  /** Next char to type; its key gets `data-next="true"`. */
  readonly next: string | null;
  /** Last wrong char; its key gets `data-wrong="true"`. */
  readonly wrong: string | null;
};

export function VirtualKeyboard(_props: VirtualKeyboardProps): ReactNode {
  throw new Error("todo");
}
