import { ReactNode } from "react";

export interface TabOption<T extends string> {
  value: T;
  label: ReactNode;
  count?: number;
}

interface Props<T extends string> {
  value: T;
  options: TabOption<T>[];
  onChange: (value: T) => void;
  /** Accessible name for the group. */
  label: string;
  className?: string;
}

/** Underlined tabs: switch between views of a page or filter a list by state. */
export const Tabs = <T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: Props<T>) => (
  <div
    role="group"
    aria-label={label}
    className={`flex shrink-0 gap-5 overflow-x-auto overflow-y-hidden border-b border-line ${className}`}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(option.value)}
          className={`-mb-px flex items-center gap-1.5 border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 ${
            active
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          {option.label}
          {option.count !== undefined ? (
            <span className="text-xs text-gray-500 tabular-nums">
              {option.count}
            </span>
          ) : null}
        </button>
      );
    })}
  </div>
);

/** Compact toggle for two to four modes of the same panel. */
export const Segmented = <T extends string>({
  value,
  options,
  onChange,
  label,
  className = "",
}: Props<T>) => (
  <div
    role="group"
    aria-label={label}
    className={`inline-flex shrink-0 rounded-md bg-gray-100 p-0.5 ${className}`}
  >
    {options.map((option) => {
      const active = option.value === value;
      return (
        <button
          key={option.value}
          type="button"
          aria-pressed={active}
          onClick={() => onChange(option.value)}
          className={`h-7 rounded px-2.5 text-xs font-medium whitespace-nowrap transition-colors ${
            active
              ? "bg-white text-gray-900 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          {option.label}
        </button>
      );
    })}
  </div>
);
