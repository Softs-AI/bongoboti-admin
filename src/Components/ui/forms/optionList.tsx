import { formatNumber } from "../format";
import { ComboboxOption, ComboboxOptions } from "@headlessui/react";
import { FiCheck } from "react-icons/fi";
import { POPOVER_PANEL } from "./controlClass";
import type { SelectOption } from "./SelectField";

/** Rows drawn at once; the rest is reached by typing. */
const LIMIT = 100;

/** The list behind `Combobox` and `MultiSelect`. */
export const OptionList = ({
  options,
  loading,
  emptyText,
}: {
  options: readonly SelectOption[];
  loading: boolean;
  emptyText: string;
}) => (
  <ComboboxOptions
    transition
    modal={false}
    anchor="bottom start"
    className={`${POPOVER_PANEL} max-h-72! w-(--input-width) min-w-52 overflow-y-auto overscroll-contain p-1 text-ui empty:hidden`}
  >
    {options.slice(0, LIMIT).map((option) => (
      <ComboboxOption
        key={option.value}
        value={option.value}
        disabled={option.disabled}
        className="group flex min-h-8 cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-gray-700 select-none data-disabled:cursor-not-allowed data-disabled:text-gray-400 data-focus:bg-gray-100 data-focus:text-gray-900 data-selected:font-medium data-selected:text-brand-700"
      >
        <span className="min-w-0 flex-1">
          <span className="block break-words">{option.label}</span>
          {option.description ? (
            <span className="block truncate text-xs font-normal text-gray-500">
              {option.description}
            </span>
          ) : null}
        </span>
        <FiCheck
          aria-hidden
          className="invisible size-3.5 shrink-0 text-brand-600 group-data-selected:visible"
        />
      </ComboboxOption>
    ))}
    {loading || options.length === 0 || options.length > LIMIT ? (
      <p role="status" className="px-2 py-1.5 text-xs text-gray-500">
        {loading
          ? "Loading…"
          : options.length === 0
            ? emptyText
            : `${formatNumber(options.length - LIMIT)} more. Type to narrow the list.`}
      </p>
    ) : null}
  </ComboboxOptions>
);
