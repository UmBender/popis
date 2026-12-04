import type { ReactNode } from "react";
import { Button } from "./Button";
import "./Form.css";

export interface FieldProps {
  label: string;
  children: ReactNode;
}

/** A labelled control: the label text above the select or input. */
export function Field({ label, children }: FieldProps): ReactNode {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  );
}

export interface OptionGroupProps {
  legend: string;
  children: ReactNode;
}

/** A named set of checkboxes or radios. */
export function OptionGroup({ legend, children }: OptionGroupProps): ReactNode {
  return (
    <div role="group" aria-label={legend} className="option-group">
      <span className="option-group-legend">{legend}</span>
      {children}
    </div>
  );
}

export interface StartButtonProps {
  label?: string;
  disabled?: boolean;
  onClick?: () => void;
}

/** The "Começar" button of every setup screen; submits its form unless given `onClick`. */
export function StartButton({ label = "Começar", disabled, onClick }: StartButtonProps): ReactNode {
  return (
    <div className="actions start-row">
      <Button
        variant="primary"
        className="primary start"
        aria-label={label}
        disabled={disabled}
        type={onClick === undefined ? "submit" : "button"}
        onClick={onClick}
      >
        {onClick === undefined ? (
          <>
            {label} <kbd>Enter</kbd>
          </>
        ) : (
          label
        )}
      </Button>
    </div>
  );
}
