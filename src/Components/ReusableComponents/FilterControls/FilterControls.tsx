import { useEffect, useState } from "react";
import { IconType } from "react-icons";
import { FiChevronDown, FiSearch, FiX } from "react-icons/fi";

/** Toolbar filters shared by the list pages: search, select, active filter. */

const IDLE = "border-gray-300 bg-white hover:border-gray-400";
const ACTIVE = "border-brand-300 bg-brand-50";
const FOCUS =
  "focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-600/15";

/** Applies on Enter or the search button, clears with the x. */
export const SearchField = ({
  icon: Icon = FiSearch,
  placeholder,
  value,
  onSubmit,
  className = "",
  inputMode,
}: {
  icon?: IconType;
  placeholder: string;
  value: string;
  onSubmit: (value: string) => void;
  className?: string;
  inputMode?: "numeric" | "text";
}) => {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const pending = draft.trim() !== value;
  const submit = () => {
    if (pending) onSubmit(draft.trim());
  };

  return (
    <div
      className={`relative flex h-8 items-center rounded-md border transition-colors ${FOCUS} ${
        value ? ACTIVE : IDLE
      } ${className}`}
    >
      <Icon
        aria-hidden
        className="pointer-events-none absolute left-2.5 size-3.5 text-gray-400"
      />
      <input
        type="text"
        aria-label={placeholder}
        inputMode={inputMode}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") setDraft(value);
        }}
        className="h-full w-full min-w-0 rounded-md bg-transparent pr-1 pl-8 text-sm text-gray-900 outline-none placeholder:text-gray-500"
      />
      {draft || value ? (
        <button
          type="button"
          onClick={() => {
            setDraft("");
            if (value) onSubmit("");
          }}
          className="flex h-full w-6 shrink-0 items-center justify-center rounded text-gray-500 transition-colors hover:text-gray-900"
          aria-label={`Clear ${placeholder}`}
        >
          <FiX aria-hidden className="size-3.5" />
        </button>
      ) : null}
      {pending ? (
        <button
          type="button"
          onClick={submit}
          className="mr-1 flex size-6 shrink-0 items-center justify-center rounded text-brand-600 transition-colors hover:bg-brand-100"
          aria-label={`Search ${placeholder}`}
        >
          <FiSearch aria-hidden className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
};

export const SelectField = ({
  value,
  allLabel,
  options,
  onChange,
  className = "",
}: {
  /** Kept for existing callers; the label already says what the filter is. */
  icon?: IconType;
  value: string;
  allLabel: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) => {
  // Keep a value from the URL selectable even if it isn't in the list now.
  const list =
    value && !options.some((o) => o.value === value)
      ? [{ value, label: value }, ...options]
      : options;

  return (
    <div
      className={`relative flex h-8 items-center rounded-md border transition-colors ${FOCUS} ${
        value ? `${ACTIVE} text-brand-700` : `${IDLE} text-gray-700`
      } ${className}`}
    >
      <select
        aria-label={allLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full w-full cursor-pointer appearance-none truncate rounded-md bg-transparent pr-7 pl-2.5 text-sm capitalize outline-none [&>option]:bg-white [&>option]:text-gray-900"
      >
        <option value="">{allLabel}</option>
        {list.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FiChevronDown
        aria-hidden
        className="pointer-events-none absolute right-2 size-3.5 text-gray-400"
      />
    </div>
  );
};

export const ActiveChip = ({
  label,
  value,
  onRemove,
}: {
  label: string;
  value: string;
  onRemove: () => void;
}) => (
  <span className="inline-flex h-6 items-center gap-1 rounded-md bg-gray-100 pr-0.5 pl-2 text-xs text-gray-600">
    {label}
    <span className="max-w-[140px] truncate font-medium text-gray-900 capitalize">
      {value}
    </span>
    <button
      type="button"
      onClick={onRemove}
      className="flex size-5 items-center justify-center rounded text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-900"
      aria-label={`Remove ${label} filter`}
    >
      <FiX aria-hidden className="size-3" />
    </button>
  </span>
);
