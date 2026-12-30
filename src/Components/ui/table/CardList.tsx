import { ComponentPropsWithoutRef, ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";
import { IconButton } from "../Button";
import { Skeleton } from "../States";
import type { Column } from "./DataTable";

const isBlank = (content: ReactNode) =>
  content === undefined || content === null || content === "";

interface Props<T> {
  label: string;
  rows: T[];
  keys: string[];
  columns: Column<T>[];
  loading: boolean;
  /** Inside a panel: rows with a hairline instead of cards of their own. */
  bare: boolean;
  /** Checkbox of a row, when rows can be selected. */
  control?: (key: string) => ReactNode;
  isSelected: (key: string) => boolean;
  rowClassName?: (row: T) => string;
  rowEvents: (row: T) => Pick<
    ComponentPropsWithoutRef<"li">,
    "onClick" | "onKeyDown" | "tabIndex"
  >;
  expandedRow?: (row: T) => ReactNode;
  openKeys: string[];
  onToggle: (key: string) => void;
}

/**
 * The rows of a `DataTable` on a phone. The first column is the heading of the
 * card, columns without a header are its actions, the rest are labelled values.
 */
export const CardList = <T,>({
  label,
  rows,
  keys,
  columns,
  loading,
  bare,
  control,
  isSelected,
  rowClassName,
  rowEvents,
  expandedRow,
  openKeys,
  onToggle,
}: Props<T>) => {
  const actions = columns.filter((column) => column.header === "");
  const [main, ...details] = columns.filter((column) => column.header !== "");
  const card = bare
    ? "border-b border-line last:border-b-0"
    : "rounded-lg border border-line shadow-panel";

  if (loading)
    return (
      <div
        role="status"
        aria-label="Loading"
        className={bare ? "" : "flex flex-col gap-2.5"}
      >
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className={`bg-surface p-4 ${card}`}>
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="mt-2 h-3 w-1/3" />
            {details.length ? <Skeleton className="mt-4 h-3 w-4/5" /> : null}
          </div>
        ))}
      </div>
    );

  return (
    <ul
      aria-label={label}
      className={`m-0 list-none p-0 ${bare ? "" : "flex flex-col gap-2.5"}`}
    >
      {rows.map((row, index) => {
        const key = keys[index];
        const isOpen = openKeys.includes(key);
        const detail = expandedRow?.(row);
        const values = details
          .map((column) => ({ column, content: column.cell(row, index) }))
          .filter(({ content }) => !isBlank(content));
        // Three short values fit side by side; four read better two by two.
        const shortCount = values.filter(({ column }) => !column.wideOnPhone).length;
        const events = rowEvents(row);
        return (
          <li
            key={key}
            className={`group/row m-0 p-4 transition-colors duration-150 ${card} ${
              isSelected(key) ? "bg-brand-50" : "bg-surface"
            } ${events.onClick ? "cursor-pointer active:bg-gray-50" : ""} ${
              rowClassName?.(row) ?? ""
            }`}
            {...events}
          >
            <div className="flex items-start gap-3">
              {control ? <div className="pt-0.5">{control(key)}</div> : null}
              <div className="min-w-0 flex-1 text-ui text-gray-700">
                {main?.cell(row, index)}
              </div>
              {detail || actions.length ? (
                <div className="-my-1 -mr-2 flex shrink-0 items-center">
                  {detail ? (
                    <IconButton
                      label={isOpen ? "Hide details" : "Show details"}
                      aria-expanded={isOpen}
                      onClick={() => onToggle(key)}
                    >
                      <FiChevronDown
                        className={`size-4 transition-transform duration-150 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </IconButton>
                  ) : null}
                  {actions.map((column) => (
                    <div key={column.key}>{column.cell(row, index)}</div>
                  ))}
                </div>
              ) : null}
            </div>
            {values.length ? (
              <dl
                className={`mt-3 grid gap-x-4 gap-y-3 border-t border-line pt-3 ${
                  shortCount === 3 ? "grid-cols-3" : "grid-cols-2"
                }`}
              >
                {values.map(({ column, content }) => (
                  <div
                    key={column.key}
                    className={`min-w-0 ${column.wideOnPhone ? "col-span-full" : ""}`}
                  >
                    <dt className="text-xs text-gray-500">{column.header}</dt>
                    <dd
                      className={`mt-0.5 text-ui wrap-anywhere text-gray-700 ${
                        // The table cuts these to its column; here there is room.
                        column.wideOnPhone
                          ? "[&_.truncate]:max-w-full [&_.truncate]:whitespace-normal"
                          : ""
                      }`}
                    >
                      {content}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {detail && isOpen ? (
              <div className="mt-3 border-t border-line pt-3 text-ui">
                {detail}
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
};
