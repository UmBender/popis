import type { ReactNode } from "react";
import "./Form.css";

export interface FieldProps {
  label: string;
  children: ReactNode;
}

export function Field(props: FieldProps): ReactNode {
  void props;
  throw new Error("todo");
}

export interface OptionGroupProps {
  legend: string;
  children: ReactNode;
}

export function OptionGroup(props: OptionGroupProps): ReactNode {
  void props;
  throw new Error("todo");
}

export interface StartButtonProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

export function StartButton(props: StartButtonProps): ReactNode {
  void props;
  throw new Error("todo");
}
