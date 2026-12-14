import { SevenAndThirtyDaysResult } from "@/Types/dashboardTypes";
import { formatAmount, formatNumber } from "./reportFormatters";

interface Props {
  report: SevenAndThirtyDaysResult[];
  /** Label for the first column, e.g. "Date" or "Month". */
  periodLabel?: string;
}

const DailyBreakdownTable = ({ report, periodLabel = "Date" }: Props) => {
  const peakAmount = report.reduce(
    (max, row) => Math.max(max, row.totalOrderAmount ?? 0),
    0
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-2.5 font-bold">{periodLabel}</th>
            <th className="px-4 py-2.5 text-right font-bold">Orders</th>
            <th className="px-4 py-2.5 text-right font-bold">Total</th>
            <th className="px-4 py-2.5 text-right font-bold">Delivered</th>
            <th className="px-4 py-2.5 text-right font-bold">In Progress</th>
            <th className="px-4 py-2.5 text-right font-bold">Pending</th>
            <th className="px-4 py-2.5 text-right font-bold">Cancelled</th>
          </tr>
        </thead>
        <tbody>
          {report.map((row) => {
            const isPeak =
              peakAmount > 0 && row.totalOrderAmount === peakAmount;

            return (
              <tr
                key={row.date}
                className={`border-t border-gray-50 transition hover:bg-blue-50/40 ${
                  isPeak ? "bg-blue-50/60" : ""
                }`}
              >
                <td className="px-4 py-2.5 font-semibold text-gray-700">
                  <div className="flex items-center gap-2">
                    <span>{row.date}</span>
                    {isPeak && (
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-600">
                        PEAK
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2.5 text-right font-bold text-gray-800">
                  {formatNumber(row.totalOrderCount)}
                </td>
                <td className="px-4 py-2.5 text-right font-bold text-blue-600">
                  {formatAmount(row.totalOrderAmount)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-green-600">
                  {formatAmount(row.deliveredOrderAmount)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-gray-600">
                  {formatAmount(row.inProgressOrderAmount)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-amber-600">
                  {formatAmount(row.pendingOrderAmount)}
                </td>
                <td className="px-4 py-2.5 text-right font-semibold text-red-500">
                  {formatAmount(row.cancelledOrderAmount)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DailyBreakdownTable;
