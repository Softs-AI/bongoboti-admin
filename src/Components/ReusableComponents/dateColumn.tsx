import { Column, EmptyCell } from "@/Components/ui";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
});

type Stamped = { createdAt?: string; updatedAt?: string };

/** Sortable "Created" or "Updated" column: the day with the time under it. */
export const dateColumn = (key: keyof Stamped): Column<Stamped> => ({
  key,
  header: key === "createdAt" ? "Created" : "Updated",
  width: 128,
  sortable: true,
  sortValue: (row) => new Date(row[key] ?? 0).getTime() || 0,
  cell: (row) => {
    const date = new Date(row[key] ?? "");
    if (Number.isNaN(date.getTime())) return <EmptyCell />;
    return (
      <div className="whitespace-nowrap tabular-nums">
        {dateFormat.format(date)}
        <div className="text-xs text-gray-500">{timeFormat.format(date)}</div>
      </div>
    );
  },
});
