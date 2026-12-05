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

export interface ChoiceCardProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly example?: string;
  readonly disabled?: boolean;
  readonly testId?: string;
}

/** Checkable card wrapping an accessible checkbox with an optional example formula. */
export function ChoiceCard(props: ChoiceCardProps): ReactNode {
  void props;
  throw new Error("todo");
}

export interface SwitchProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly detail?: string;
  readonly hint?: string;
  readonly disabled?: boolean;
}

/** Accessible toggle switch backed by a checkbox input. */
export function Switch(props: SwitchProps): ReactNode {
  void props;
  throw new Error("todo");
}

export interface SegmentedOption<T extends string = string> {
  readonly value: T;
  readonly label: string;
}

export interface SegmentedProps<T extends string = string> {
  readonly legend: string;
  readonly ariaLabel?: string;
  readonly name: string;
  readonly options: readonly SegmentedOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly hint?: string;
}

/** Segmented pill radio group with keyboard arrow navigation. */
export function Segmented<T extends string>(props: SegmentedProps<T>): ReactNode {
  void props;
  throw new Error("todo");
}
