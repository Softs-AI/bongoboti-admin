import { Badge } from "@/Components/ui";
import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { formatNumber, formatTaka } from "./reportFormatters";
import { reportRowClass, reportTdClass, reportThClass } from "./reportStyles";

interface Props {
  report: SevenAndThirtyDaysResult[];
  /** Label for the first column, e.g. "Date" or "Month". */
  periodLabel?: string;
}

const DailyBreakdownTable = ({ report, periodLabel = "Date" }: Props) => {
  const peakAmount = report.reduce(
    (max, row) => Math.max(max, row.totalOrderAmount ?? 0),
    0,
  );

  return (
    <div className="max-h-[34rem] overflow-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="sticky top-0 bg-gray-50">
          <tr>
            <th className={reportThClass}>{periodLabel}</th>
            {[
              "Orders",
              "Total",
              "Delivered",
              "In progress",
              "Pending",
              "Cancelled",
            ].map((heading) => (
              <th key={heading} className={`${reportThClass} text-right`}>
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {report.map((row) => (
            <tr key={row.date} className={reportRowClass}>
              <td className={reportTdClass}>
                <span className="mr-2">{row.date}</span>
                {peakAmount > 0 && row.totalOrderAmount === peakAmount ? (
                  <Badge tone="brand">Best</Badge>
                ) : null}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatNumber(row.totalOrderCount)}
              </td>
              <td
                className={`${reportTdClass} text-right font-medium text-gray-900`}
              >
                {formatTaka(row.totalOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(row.deliveredOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(row.inProgressOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(row.pendingOrderAmount)}
              </td>
              <td className={`${reportTdClass} text-right`}>
                {formatTaka(row.cancelledOrderAmount)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DailyBreakdownTable;
