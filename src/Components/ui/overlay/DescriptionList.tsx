import { ReactNode } from "react";

export interface DescriptionItem {
  key?: string;
  label: ReactNode;
  value: ReactNode;
  /** Takes the whole row in a multi-column list. */
  wide?: boolean;
  hidden?: boolean;
}

const COLUMNS = { 1: "", 2: "sm:grid-cols-2", 3: "sm:grid-cols-2 xl:grid-cols-3" };

const shown = (value: ReactNode) =>
  value === undefined || value === null || value === "" ? (
    <span className="text-gray-400">–</span>
  ) : (
    value
  );

/** Label and value pairs. `inline` puts them on one row, for narrow side columns. */
export const DescriptionList = ({
  items,
  layout = "stacked",
  cols = 1,
  className = "",
}: {
  items: DescriptionItem[];
  layout?: "stacked" | "inline";
  cols?: 1 | 2 | 3;
  className?: string;
}) => {
  const visible = items.filter((item) => !item.hidden);
  if (layout === "inline")
    return (
      <dl className={`divide-y divide-line text-ui ${className}`}>
        {visible.map((item, index) => (
          <div
            key={item.key ?? index}
            className="flex items-baseline justify-between gap-6 py-2.5 first:pt-0 last:pb-0"
          >
            <dt className="shrink-0 text-gray-500">{item.label}</dt>
            <dd className="min-w-0 text-right font-medium break-words text-gray-900">
              {shown(item.value)}
            </dd>
          </div>
        ))}
      </dl>
    );
  return (
    <dl className={`grid gap-x-6 gap-y-4 ${COLUMNS[cols]} ${className}`}>
      {visible.map((item, index) => (
        <div
          key={item.key ?? index}
          className={`min-w-0 ${item.wide ? "sm:col-span-full" : ""}`}
        >
          <dt className="text-xs text-gray-500">{item.label}</dt>
          <dd className="mt-1 text-sm break-words text-gray-900">
            {shown(item.value)}
          </dd>
        </div>
      ))}
    </dl>
  );
};
