import {
  ComponentPropsWithRef,
  ReactNode,
  useEffect,
  useId,
  useRef,
} from "react";
import { FiCheck, FiMinus } from "react-icons/fi";
import { Field, FieldProps } from "./Field";

interface ChoiceText {
  label?: ReactNode;
  description?: ReactNode;
}

type NativeChoice = Omit<
  ComponentPropsWithRef<"input">,
  "type" | "size" | "className" | "ref"
>;

const BOX =
  "peer size-4 shrink-0 cursor-pointer appearance-none border border-gray-400 bg-surface transition-colors duration-150 hover:border-gray-500 checked:border-brand-600 checked:bg-brand-600 checked:hover:border-brand-700 checked:hover:bg-brand-700 disabled:cursor-not-allowed disabled:border-field disabled:bg-gray-100 disabled:checked:border-gray-400 disabled:checked:bg-gray-400";

const ChoiceLabel = ({
  label,
  description,
  descriptionId,
}: ChoiceText & { descriptionId: string }) => (
  <span className="min-w-0 flex-1">
    <span className="block text-sm leading-5 text-gray-900">{label}</span>
    {description ? (
      <span id={descriptionId} className="mt-0.5 block text-xs text-gray-500">
        {description}
      </span>
    ) : null}
  </span>
);

const Row = ({
  disabled,
  className = "",
  children,
}: {
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) => (
  <label
    className={`flex min-w-0 items-start gap-2.5 ${
      disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"
    } ${className}`}
  >
    {children}
  </label>
);

export interface CheckboxProps extends NativeChoice, ChoiceText {
  indeterminate?: boolean;
  className?: string;
}

/** Without a `label`, pass `aria-label`. */
export const Checkbox = ({
  label,
  description,
  indeterminate = false,
  className = "",
  disabled,
  ...input
}: CheckboxProps) => {
  const ref = useRef<HTMLInputElement>(null);
  const descriptionId = useId();
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);

  const Icon = indeterminate ? FiMinus : FiCheck;
  const box = (
    <span className={`relative inline-flex ${label ? "mt-0.5" : className}`}>
      <input
        aria-describedby={description ? descriptionId : undefined}
        {...input}
        ref={ref}
        type="checkbox"
        disabled={disabled}
        className={`${BOX} rounded-[4px] indeterminate:border-brand-600 indeterminate:bg-brand-600`}
      />
      <Icon
        aria-hidden
        strokeWidth={3.5}
        className="pointer-events-none absolute inset-0 m-auto size-3 text-white opacity-0 peer-checked:opacity-100 peer-indeterminate:opacity-100"
      />
    </span>
  );
  if (!label) return box;
  return (
    <Row disabled={disabled} className={className}>
      {box}
      <ChoiceLabel
        label={label}
        description={description}
        descriptionId={descriptionId}
      />
    </Row>
  );
};

export interface RadioProps extends NativeChoice, ChoiceText {
  className?: string;
}

export const Radio = ({
  label,
  description,
  className = "",
  disabled,
  ...input
}: RadioProps) => {
  const descriptionId = useId();
  const dot = (
    <span className={`relative inline-flex ${label ? "mt-0.5" : className}`}>
      <input
        aria-describedby={description ? descriptionId : undefined}
        {...input}
        type="radio"
        disabled={disabled}
        className={`${BOX} rounded-full`}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 m-auto size-1.5 rounded-full bg-white opacity-0 peer-checked:opacity-100"
      />
    </span>
  );
  if (!label) return dot;
  return (
    <Row disabled={disabled} className={className}>
      {dot}
      <ChoiceLabel
        label={label}
        description={description}
        descriptionId={descriptionId}
      />
    </Row>
  );
};

export interface RadioOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export const RadioGroup = <T extends string>({
  value,
  options,
  onChange,
  name,
  direction = "column",
  variant = "plain",
  disabled,
  "aria-label": ariaLabel,
  ...field
}: FieldProps & {
  value: T | "";
  options: readonly RadioOption<T>[];
  onChange: (value: T) => void;
  name?: string;
  /** `grid` fills the width with equal cards. */
  direction?: "row" | "column" | "grid";
  /** `card` puts each option in a bordered row, for choices that need reading. */
  variant?: "plain" | "card";
  disabled?: boolean;
  "aria-label"?: string;
}) => {
  const generatedName = useId();
  return (
    <Field {...field} group>
      <div
        role="radiogroup"
        aria-label={
          ariaLabel ??
          (typeof field.label === "string" ? field.label : undefined)
        }
        className={
          direction === "row"
            ? `flex flex-wrap ${variant === "card" ? "gap-2" : "gap-x-5 gap-y-2"}`
            : `grid ${variant === "card" ? "gap-2" : "gap-3"} ${
                direction === "grid" ? "sm:grid-cols-2 2xl:grid-cols-4" : ""
              }`
        }
      >
        {options.map((option) => (
          <Radio
            key={option.value}
            name={name ?? generatedName}
            value={option.value}
            checked={option.value === value}
            disabled={disabled || option.disabled}
            onChange={() => onChange(option.value)}
            label={option.label}
            description={option.description}
            className={
              variant === "card"
                ? "rounded-md border border-field bg-surface px-3 py-2.5 transition-colors duration-150 hover:border-gray-400 has-checked:border-brand-600 has-checked:bg-brand-50"
                : ""
            }
          />
        ))}
      </div>
    </Field>
  );
};

export interface SwitchProps extends ChoiceText {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** `end` puts the switch on the right edge, for lists of settings. */
  placement?: "start" | "end";
  className?: string;
  id?: string;
  name?: string;
  "aria-label"?: string;
}

/** On/off setting; the whole row toggles it. Without a label pass `aria-label`. */
export const Switch = ({
  checked,
  onChange,
  label,
  description,
  disabled,
  placement = "start",
  className = "",
  ...input
}: SwitchProps) => {
  const descriptionId = useId();
  const control = (
    <span
      className={`relative inline-flex h-5 w-8 shrink-0 ${
        label ? "" : className
      }`}
    >
      <input
        {...input}
        type="checkbox"
        role="switch"
        checked={checked}
        disabled={disabled}
        aria-describedby={description ? descriptionId : undefined}
        onChange={(event) => onChange(event.target.checked)}
        className="peer absolute inset-x-0 inset-y-0.5 h-4.5 cursor-pointer appearance-none rounded-full bg-gray-400 transition-colors duration-150 hover:bg-gray-500 checked:bg-brand-600 checked:hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1 left-0.5 size-3.5 rounded-full bg-white shadow-control transition-transform duration-150 ease-out peer-checked:translate-x-3.5"
      />
    </span>
  );
  if (!label) return control;
  const text = (
    <ChoiceLabel
      label={<span className="font-medium">{label}</span>}
      description={description}
      descriptionId={descriptionId}
    />
  );
  return (
    <Row
      disabled={disabled}
      className={`${placement === "end" ? "justify-between gap-4" : ""} ${className}`}
    >
      {placement === "end" ? (
        <>
          {text}
          {control}
        </>
      ) : (
        <>
          {control}
          {text}
        </>
      )}
    </Row>
  );
};
