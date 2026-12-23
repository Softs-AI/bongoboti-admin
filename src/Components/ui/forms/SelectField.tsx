import { ComponentPropsWithRef } from "react";
import { FiChevronDown } from "react-icons/fi";
import { CONTROL_HEIGHT, ControlSize, controlClass } from "./controlClass";
import { Field, FieldProps } from "./Field";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Second line in searchable lists. */
  description?: string;
}

const Chevron = ({ active = false }: { active?: boolean }) => (
  <FiChevronDown
    aria-hidden
    className={`pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 ${
      active ? "text-brand-600" : "text-gray-500"
    }`}
  />
);

export interface SelectFieldProps
  extends Omit<
      ComponentPropsWithRef<"select">,
      "size" | "className" | "id" | "required" | "multiple"
    >,
    FieldProps {
  options: readonly SelectOption[];
  /** Shown while the value is empty; it can't be chosen from the list. */
  placeholder?: string;
}

/** Native select for short lists. Use `Combobox` above about 12 options. */
export const SelectField = ({
  label,
  required,
  helper,
  error,
  labelAside,
  size = "md",
  className,
  id,
  options,
  placeholder,
  disabled,
  value,
  ...select
}: SelectFieldProps) => {
  const hasEmptyOption = options.some((option) => option.value === "");
  // A value the list doesn't hold (yet) reads as empty: the browser would show
  // the first option as if it were chosen.
  const isEmpty = !options.some((option) => option.value === String(value));
  return (
    <Field
      label={label}
      required={required}
      helper={helper}
      error={error}
      labelAside={labelAside}
      className={className}
      id={id}
    >
      {(control) => (
        <div className="relative">
          <select
            {...control}
            {...select}
            value={value === undefined || !isEmpty ? value : ""}
            disabled={disabled}
            className={controlClass(
              { size, invalid: Boolean(error), disabled },
              `cursor-pointer appearance-none truncate pr-8 ${CONTROL_HEIGHT[size]} ${
                size === "sm" ? "pl-2.5" : "pl-3"
              } ${isEmpty && !hasEmptyOption && value !== undefined ? "text-gray-500" : ""}`,
            )}
          >
            {placeholder !== undefined && !hasEmptyOption ? (
              <option value="" disabled hidden>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          <Chevron />
        </div>
      )}
    </Field>
  );
};

/** Toolbar filter: reads as its own label until a value is chosen. */
export const FilterSelect = ({
  value,
  allLabel,
  options,
  onChange,
  size = "sm",
  disabled,
  className = "",
  "aria-label": ariaLabel,
}: {
  value: string;
  /** "All brands". Doubles as the accessible name. */
  allLabel: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  size?: ControlSize;
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
}) => {
  // A value from the URL stays selectable even if it isn't in the list now.
  const list =
    value && !options.some((option) => option.value === value)
      ? [{ value, label: value }, ...options]
      : options;
  return (
    <div className={`relative min-w-0 ${className}`}>
      <select
        aria-label={ariaLabel ?? allLabel}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={controlClass(
          { size, active: Boolean(value), disabled },
          `cursor-pointer appearance-none truncate pr-8 pl-2.5 font-medium first-letter:uppercase ${CONTROL_HEIGHT[size]} ${
            value ? "" : "text-gray-700"
          }`,
        )}
      >
        <option value="">{allLabel}</option>
        {list
          .filter((option) => option.value !== "")
          .map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {option.label}
            </option>
          ))}
      </select>
      <Chevron active={Boolean(value)} />
    </div>
  );
};
