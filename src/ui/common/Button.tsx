import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  type?: "button" | "submit";
  variant?: "default" | "primary";
}

export function Button(_props: ButtonProps): ReactNode {
  throw new Error("todo");
}
