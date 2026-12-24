import {
  Combobox as HeadlessCombobox,
  ComboboxButton,
  ComboboxInput,
} from "@headlessui/react";
import { useRef } from "react";
import { FiChevronDown, FiX } from "react-icons/fi";
import type { SearchableSelectProps } from "./Combobox";
import { ComboInput } from "./ComboInput";
import { controlClass } from "./controlClass";
import { Field } from "./Field";
import { OptionList } from "./optionList";
import { useOptionSearch } from "./useOptionSearch";

export interface MultiSelectProps extends SearchableSelectProps {
  value: readonly string[];
  onChange: (value: string[]) => void;
  /** Offers to add the typed text when no option has that name. */
  onCreate?: (text: string) => void;
}

const CREATE = "__create__:";

/** Searchable select for several values, shown as chips above the text. */
export const MultiSelect = ({
  value,
  options,
  onChange,
  onSearch,
  onCreate,
  loading = false,
  placeholder = "Search and choose",
  emptyText = "No matches",
  disabled,
  name,
  onBlur,
  "aria-label": ariaLabel,
  size = "md",
  ...field
}: MultiSelectProps) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { query, search, matches, labelOf } = useOptionSearch(options, onSearch);

  const typed = query.trim();
  const offerCreate =
    onCreate &&
    typed &&
    !options.some((o) => o.label.trim().toLowerCase() === typed.toLowerCase());
  const shown = offerCreate
    ? [...matches, { value: `${CREATE}${typed}`, label: `Add "${typed}"` }]
    : matches;

  const remove = (entry: string) => {
    onChange(value.filter((chosen) => chosen !== entry));
    inputRef.current?.focus();
  };

  return (
    <Field {...field} size={size}>
      {(control) => (
        <HeadlessCombobox
          multiple
          value={[...value]}
          disabled={disabled}
          onChange={(next: string[]) => {
            const created = next.find((entry) => entry.startsWith(CREATE));
            if (created) onCreate?.(created.slice(CREATE.length));
            else onChange(next);
            if (inputRef.current) inputRef.current.value = "";
            search("");
          }}
          onClose={() => search("")}
        >
          {({ open }) => (
            <div
              className={controlClass(
                { size, invalid: Boolean(field.error), disabled },
                "relative",
              )}
            >
              {value.length ? (
                <ul className="m-0 flex list-none flex-wrap gap-1 px-1.5 pt-1.5">
                  {value.map((entry) => {
                    const text = labelOf(entry) ?? entry;
                    return (
                      <li
                        key={entry}
                        className="m-0 inline-flex h-6 max-w-full items-center rounded-sm bg-gray-100 pl-2 text-xs text-gray-900"
                      >
                        <span title={text} className="truncate">
                          {text}
                        </span>
                        <button
                          type="button"
                          aria-label={`Remove ${text}`}
                          disabled={disabled}
                          onClick={() => remove(entry)}
                          className="flex size-6 shrink-0 items-center justify-center rounded-sm text-gray-500 transition-colors duration-150 enabled:hover:text-gray-900 focus-visible:-outline-offset-2"
                        >
                          <FiX aria-hidden className="size-3" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
              <ComboboxInput
                {...control}
                as={ComboInput}
                describedBy={control["aria-describedby"]}
                ref={inputRef}
                name={name}
                aria-label={ariaLabel}
                autoComplete="off"
                placeholder={value.length ? "Add another" : placeholder}
                displayValue={() => ""}
                onChange={(event) => search(event.target.value)}
                onBlur={onBlur}
                onClick={() => {
                  if (open) return;
                  // Headless UI opens on typing or its button, not on a click here.
                  buttonRef.current?.dispatchEvent(
                    new PointerEvent("pointerdown", { bubbles: true }),
                  );
                }}
                onKeyDown={(event) => {
                  if (event.key === "Backspace" && !query && value.length)
                    onChange(value.slice(0, -1));
                }}
                className={`block w-full min-w-0 truncate bg-transparent pr-8 outline-none placeholder:text-gray-500 disabled:cursor-not-allowed ${
                  size === "sm"
                    ? "h-[calc(var(--control-sm)-2px)] pl-2.5"
                    : "h-[calc(var(--control-md)-2px)] pl-3"
                }`}
              />
              <ComboboxButton
                ref={buttonRef}
                aria-label="Show options"
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center text-gray-500 disabled:cursor-not-allowed"
              >
                <FiChevronDown aria-hidden className="size-4" />
              </ComboboxButton>
              <OptionList
                options={shown}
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
