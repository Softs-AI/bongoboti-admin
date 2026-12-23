import {
  Combobox as HeadlessCombobox,
  ComboboxButton,
  ComboboxInput,
} from "@headlessui/react";
import { FocusEventHandler, useRef } from "react";
import { FiChevronDown, FiX } from "react-icons/fi";
import { ComboInput } from "./ComboInput";
import { CONTROL_HEIGHT, controlClass, INNER_BUTTON } from "./controlClass";
import { Field, FieldProps } from "./Field";
import { OptionList } from "./optionList";
import type { SelectOption } from "./SelectField";
import { useOptionSearch } from "./useOptionSearch";

export interface SearchableSelectProps extends FieldProps {
  options: readonly SelectOption[];
  /**
   * Loads options from the server; called 250 ms after typing stops, and with
   * "" when the list closes. Without it the options are filtered here.
   */
  onSearch?: (query: string) => void;
  loading?: boolean;
  placeholder?: string;
  emptyText?: string;
  disabled?: boolean;
  name?: string;
  onBlur?: FocusEventHandler<HTMLInputElement>;
  "aria-label"?: string;
}

export interface ComboboxProps extends SearchableSelectProps {
  value: string;
  onChange: (value: string) => void;
  /** Lets the value be emptied, with × or by deleting the text. */
  clearable?: boolean;
  /** Text for a value that isn't in `options`, e.g. while they load. */
  valueLabel?: string;
  /** Toolbar filter: tinted while a value is set. */
  filter?: boolean;
}

/** Searchable single select, for lists longer than about 12 options. */
export const Combobox = ({
  value,
  options,
  onChange,
  clearable = false,
  valueLabel,
  filter = false,
  onSearch,
  loading = false,
  placeholder = "Search and choose",
  emptyText = "No matches",
  disabled,
  name,
  onBlur,
  "aria-label": ariaLabel,
  size = "md",
  ...field
}: ComboboxProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { search, matches, labelOf } = useOptionSearch(options, onSearch);
  const showClear = clearable && Boolean(value) && !disabled;

  return (
    <Field {...field} size={size}>
      {(control) => (
        <HeadlessCombobox
          value={value}
          disabled={disabled}
          onChange={(next: string | null) => {
            // Headless UI reports emptied text as null.
            if (next !== null) onChange(next);
            else if (clearable && value) onChange("");
          }}
          onClose={() => search("")}
        >
          {({ open }) => (
            <div className="relative">
              <ComboboxInput
                {...control}
                as={ComboInput}
                describedBy={control["aria-describedby"]}
                name={name}
                aria-label={ariaLabel}
                autoComplete="off"
                placeholder={placeholder}
                displayValue={(chosen: string) =>
                  chosen ? (labelOf(chosen) ?? valueLabel ?? "") : ""
                }
                onChange={(event) => search(event.target.value)}
                onBlur={onBlur}
                onClick={(event) => {
                  if (open) return;
                  event.currentTarget.select();
                  // Headless UI opens on typing or its button, not on a click here.
                  buttonRef.current?.dispatchEvent(
                    new PointerEvent("pointerdown", { bubbles: true }),
                  );
                }}
                className={controlClass(
                  {
                    size,
                    invalid: Boolean(field.error),
                    disabled,
                    active: filter && Boolean(value),
                  },
                  `truncate placeholder:text-gray-500 ${CONTROL_HEIGHT[size]} ${
                    size === "sm" ? "pl-2.5" : "pl-3"
                  } ${showClear ? "pr-14" : "pr-8"} ${
                    filter ? "font-medium placeholder:text-gray-700" : ""
                  }`,
                )}
              />
              {showClear ? (
                <button
                  type="button"
                  aria-label="Clear"
                  onClick={() => onChange("")}
                  className={`absolute top-1/2 right-7.5 -translate-y-1/2 ${INNER_BUTTON}`}
                >
                  <FiX aria-hidden />
                </button>
              ) : null}
              <ComboboxButton
                ref={buttonRef}
                aria-label="Show options"
                className="absolute inset-y-0 right-0 flex w-8 items-center justify-center text-gray-500 disabled:cursor-not-allowed"
              >
                <FiChevronDown aria-hidden className="size-4" />
              </ComboboxButton>
              <OptionList
                options={matches}
                loading={loading}
                emptyText={emptyText}
              />
            </div>
          )}
        </HeadlessCombobox>
      )}
    </Field>
  );
};
