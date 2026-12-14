import { useEffect, useState } from "react";
import { IconType } from "react-icons";
import { FiChevronDown, FiSearch, FiX } from "react-icons/fi";

/**
 * Compact, modern filter controls shared by the admin list pages
 * (orders, products…): search box, select and removable "active filter" chip.
 */
/* --------------------------------- fields --------------------------------- */

/** Search box: applies on Enter / blur-free search button, clears with ×. */
export const SearchField = ({
  icon: Icon,
  placeholder,
  value,
  onSubmit,
  className = "",
  inputMode,
}: {
  icon: IconType;
  placeholder: string;
  value: string;
  onSubmit: (value: string) => void;
  className?: string;
  inputMode?: "numeric" | "text";
}) => {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  const submit = () => {
    if (draft.trim() !== value) onSubmit(draft.trim());
  };

  return (
    <div
      className={`group relative flex h-9 items-center rounded-lg border bg-white transition focus-within:border-[#8a1538] focus-within:ring-2 focus-within:ring-[#8a1538]/15 ${
        value ? "border-[#8a1538]/60 bg-[#8a1538]/[0.04]" : "border-gray-200 hover:border-gray-300"
      } ${className}`}
    >
      <Icon className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-gray-400 group-focus-within:text-[#8a1538]" />
      <input
        type="text"
        inputMode={inputMode}
        value={draft}
        placeholder={placeholder}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") submit();
          if (e.key === "Escape") setDraft(value);
        }}
        className="h-full w-full min-w-0 rounded-lg bg-transparent pl-8 pr-14 text-xs text-gray-800 outline-none placeholder:text-gray-400"
        style={{ border: "none" }}
      />
      <div className="absolute right-1 flex items-center gap-0.5">
        {(draft || value) && (
          <button
            type="button"
            onClick={() => {
              setDraft("");
              if (value) onSubmit("");
            }}
            className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            aria-label={`Clear ${placeholder}`}
          >
            <FiX className="h-3 w-3" />
          </button>
        )}
        <button
          type="button"
          onClick={submit}
          className="rounded-md bg-[#8a1538] p-1.5 text-white transition hover:bg-[#6b1030]"
          aria-label={`Search ${placeholder}`}
        >
          <FiSearch className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

export const SelectField = ({
  icon: Icon,
  value,
  allLabel,
  options,
  onChange,
  className = "",
}: {
  icon: IconType;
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
      className={`relative flex h-9 items-center rounded-lg border transition focus-within:ring-2 focus-within:ring-[#8a1538]/15 ${
        value
          ? "border-[#8a1538]/60 bg-[#8a1538]/[0.06] text-[#6b1030]"
          : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
      } ${className}`}
    >
      <Icon
        className={`pointer-events-none absolute left-2.5 h-3.5 w-3.5 ${
          value ? "text-[#8a1538]" : "text-gray-400"
        }`}
      />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-full w-full cursor-pointer appearance-none rounded-lg bg-transparent pl-8 pr-7 text-xs font-medium capitalize outline-none"
        style={{ border: "none" }}
      >
        <option value="">{allLabel}</option>
        {list.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <FiChevronDown className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-gray-400" />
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
  <span className="inline-flex items-center gap-1 rounded-full bg-[#8a1538]/10 py-0.5 pl-2.5 pr-1 text-[11px] text-[#6b1030]">
    <span className="text-[#8a1538]/80">{label}:</span>
    <span className="max-w-[140px] truncate font-semibold capitalize">{value}</span>
    <button
      type="button"
      onClick={onRemove}
      className="rounded-full p-0.5 hover:bg-[#8a1538]/20"
      aria-label={`Remove ${label} filter`}
    >
      <FiX className="h-3 w-3" />
    </button>
  </span>
);

