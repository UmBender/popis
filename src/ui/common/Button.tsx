import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./Button.css";

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  type?: "button" | "submit";
  variant?: "default" | "primary";
}

export function Button({
  type = "button",
  variant = "default",
  className,
  ...rest
}: ButtonProps): ReactNode {
  const classes = ["btn", variant === "primary" ? "btn-primary" : undefined, className]
    .filter(Boolean)
    .join(" ");
  return <button {...rest} type={type} className={classes} />;
}
