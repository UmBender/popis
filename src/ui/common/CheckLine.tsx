import type { ReactNode } from "react";
import "./CheckLine.css";

export interface CheckLineProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly disabled?: boolean;
  readonly ariaLabel?: string;
  readonly className?: string;
  readonly children: ReactNode;
}

/** Flat checkable row backed by a drawn checkbox input. */
export function CheckLine({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  className,
  children,
}: CheckLineProps): ReactNode {
  const classes =
    className !== undefined && className !== "" ? `check-line ${className}` : "check-line";
  return (
    <label className={classes}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => {
          onChange(e.target.checked);
        }}
      />
      {children}
    </label>
  );
}
