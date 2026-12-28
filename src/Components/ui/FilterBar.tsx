import { ReactNode, useState } from "react";
import { FiSliders, FiX } from "react-icons/fi";
import { Button } from "./Button";
import { SearchField, SearchFieldProps } from "./forms/SearchField";

export interface ActiveFilter {
  key: string;
  /** What is filtered: "Brand". */
  label: string;
  /** The readable value: "Aarong". */
  value: ReactNode;
  onRemove: () => void;
}

/** Row above a list: search, filters, list actions, and what is applied. */
export const FilterBar = ({
  search,
  active = [],
  onClear,
  foldedCount,
  actions,
  className = "",
  children,
}: {
  search?: SearchFieldProps;
  /**
   * Applied filters, as removable chips. Only list what the controls above
   * don't already show, e.g. a range or a value from a link.
   */
  active?: ActiveFilter[];
  /** Shows "Clear all" while set; pass it only when something is applied. */
  onClear?: () => void;
  /**
   * On a phone, puts the filters behind a button beside the search. The number
   * is how many of them are applied; it shows on the button.
   */
  foldedCount?: number;
  /** Right side: a view switch, an export. */
  actions?: ReactNode;
  className?: string;
  /** `FilterSelect`, `Combobox filter`, `DateRangeField filter`. */
  children?: ReactNode;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const canFold = foldedCount !== undefined;
  const clear = onClear ? (
    <Button size="sm" variant="ghost" onClick={onClear}>
      Clear all
    </Button>
  ) : null;
  return (
    <div className={`mb-3 shrink-0 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {search ? <SearchField {...search} /> : null}
        {canFold ? (
          <Button
            size="sm"
            className="sm:hidden"
            icon={<FiSliders aria-hidden />}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            Filters{foldedCount ? ` (${foldedCount})` : ""}
          </Button>
        ) : null}
        {canFold ? (
          <div className={isOpen ? "contents" : "hidden sm:contents"}>
            {children}
          </div>
        ) : (
          children
        )}
        {active.length ? null : clear}
        {actions ? (
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {actions}
          </div>
        ) : null}
      </div>
      {active.length ? (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {active.map((filter) => (
            <span
              key={filter.key}
              className="inline-flex h-7 max-w-full items-center gap-1 rounded-sm bg-gray-200/60 pl-2 text-xs text-gray-600"
            >
              <span className="shrink-0">{filter.label}</span>
              <span className="max-w-48 truncate font-medium text-gray-900">
                {filter.value}
              </span>
              <button
                type="button"
                aria-label={`Remove ${filter.label.toLowerCase()} filter`}
                onClick={filter.onRemove}
                className="flex size-7 shrink-0 items-center justify-center rounded-sm text-gray-500 transition-colors duration-150 hover:text-gray-900 focus-visible:-outline-offset-2"
              >
                <FiX aria-hidden className="size-3" />
              </button>
            </span>
          ))}
          {clear}
        </div>
      ) : null}
    </div>
  );
};
