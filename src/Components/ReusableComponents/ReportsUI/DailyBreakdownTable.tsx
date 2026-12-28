import { Badge, Column, DataTable } from "@/Components/ui";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { formatNumber, formatTaka } from "./reportFormatters";

type AmountKey =
  | "deliveredOrderAmount"
  | "inProgressOrderAmount"
  | "pendingOrderAmount"
  | "cancelledOrderAmount";

const AMOUNTS: { key: AmountKey; header: string }[] = [
  { key: "deliveredOrderAmount", header: "Delivered" },
  { key: "inProgressOrderAmount", header: "In progress" },
  { key: "pendingOrderAmount", header: "Pending" },
  { key: "cancelledOrderAmount", header: "Cancelled" },
];

/** One row per day, with the best day marked. */
const DailyBreakdownTable = ({
  report,
}: {
  report: SevenAndThirtyDaysResult[];
}) => {
  const peakAmount = report.reduce(
    (max, row) => Math.max(max, row.totalOrderAmount ?? 0),
    0,
  );

  const columns: Column<SevenAndThirtyDaysResult>[] = [
    {
      key: "date",
      header: "Date",
      sortable: true,
      // Days arrive in order, and their labels don't sort.
      sortValue: (row) => report.indexOf(row),
      sticky: "left",
      cell: (row) => (
        <span className="flex items-center gap-2 whitespace-nowrap text-gray-900">
          {row.date}
          {peakAmount > 0 && row.totalOrderAmount === peakAmount ? (
            <Badge tone="brand">Best</Badge>
          ) : null}
        </span>
      ),
    },
    {
      key: "orders",
      header: "Orders",
      align: "right",
      sortable: true,
      sortValue: (row) => row.totalOrderCount ?? 0,
      cell: (row) => formatNumber(row.totalOrderCount),
    },
    {
      key: "total",
      header: "Total",
      align: "right",
      sortable: true,
      sortValue: (row) => row.totalOrderAmount ?? 0,
      className: "font-medium text-gray-900!",
      cell: (row) => formatTaka(row.totalOrderAmount),
    },
    ...AMOUNTS.map(
      ({ key, header }): Column<SevenAndThirtyDaysResult> => ({
        key,
        header,
        align: "right",
        sortable: true,
        sortValue: (row) => row[key] ?? 0,
        cell: (row) => formatTaka(row[key]),
      }),
    ),
  ];

  return (
    <DataTable
      bare
      label="Day by day"
      cards={false}
      rows={report}
      rowKey={(row) => row.date}
      columns={columns}
      minWidth={820}
      density="compact"
    />
  );
};

export default DailyBreakdownTable;
