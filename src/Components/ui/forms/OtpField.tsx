import { useState } from "react";
import { Field, FieldProps } from "./Field";

export interface OtpFieldProps extends Omit<FieldProps, "size"> {
  length?: number;
  value: string;
  /** Digits only. */
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  autoFocus?: boolean;
  name?: string;
  "aria-label"?: string;
}

/**
 * One-time code. A single input lies over the boxes, so pasting, SMS autofill
 * and screen readers work as in any text field.
 */
export const OtpField = ({
  length = 6,
  value,
  onChange,
  onBlur,
  disabled,
  autoFocus,
  name,
  "aria-label": ariaLabel,
  ...field
}: OtpFieldProps) => {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, length - 1);
  return (
    <Field {...field}>
      {(control) => (
        <div className="relative">
          <div aria-hidden className="flex gap-2">
            {Array.from({ length }, (_, index) => (
              <span
                key={index}
                className={`flex h-11 max-w-12 min-w-0 flex-1 items-center justify-center rounded-md border text-base font-semibold tabular-nums transition-[border-color,box-shadow] duration-150 ${
                  disabled
                    ? "border-line bg-gray-100 text-gray-500"
                    : focused && index === activeIndex
                      ? field.error
                        ? "border-red-500 bg-surface text-gray-900 ring-3 ring-red-500/15"
                        : "border-brand-600 bg-surface text-gray-900 ring-3 ring-brand-600/12"
                      : `bg-surface text-gray-900 shadow-control ${field.error ? "border-red-500" : "border-field"}`
                }`}
              >
                {value[index] ?? ""}
              </span>
            ))}
          </div>
          <input
            {...control}
            name={name}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            aria-label={ariaLabel}
            value={value}
            disabled={disabled}
            autoFocus={autoFocus}
            onChange={(event) =>
              // No maxLength: it would cut a pasted "123 456" before the filter.
              onChange(event.target.value.replace(/\D/g, "").slice(0, length))
            }
            // The boxes show no caret, so typing always goes at the end.
            onSelect={(event) => {
              const input = event.currentTarget;
              const end = input.value.length;
              const selectsAll =
                input.selectionStart === 0 && input.selectionEnd === end;
              if (!selectsAll && input.selectionStart !== end)
                input.setSelectionRange(end, end);
            }}
            onFocus={() => setFocused(true)}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
            className="absolute inset-0 size-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent selection:text-transparent disabled:cursor-not-allowed"
          />
        </div>
      )}
    </Field>
  );
};
