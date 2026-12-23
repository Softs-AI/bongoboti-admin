import { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  formatNumber,
  formatTaka,
  percentOf,
} from "../ReportsUI/reportFormatters";
import ChangeLine from "./ChangeLine";

type StatusKey =
  | "pending"
  | "confirmed"
  | "delivered"
  | "cancelled"
  | "returned";

export interface StatusFigure {
  key: StatusKey;
  label: string;
  count?: number;
  amount?: number;
  previousAmount?: number;
  /** Filtered order list for this status, where one exists. */
  to?: string;
}

const FILL: Record<StatusKey, string> = {
  pending: "bg-amber-500",
  confirmed: "bg-blue-500",
  delivered: "bg-emerald-500",
  cancelled: "bg-red-500",
  returned: "bg-gray-400",
};

/** Where a period's orders stand: one proportion bar over the five states. */
const OrderStatusBreakdown = ({
  statuses,
  total = 0,
  heading = "Order status",
  note,
}: {
  statuses: StatusFigure[];
  total?: number;
  heading?: string;
  note?: ReactNode;
}) => (
  <div className="px-4 py-3">
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <h2 className="text-xs font-medium text-gray-500">{heading}</h2>
      {note ? <p className="text-xs text-gray-500">{note}</p> : null}
    </div>

    <div
      aria-hidden
      className="mt-2 flex h-2 gap-0.5 overflow-hidden rounded-full bg-gray-100"
    >
      {statuses.map(({ key, count }) =>
        count && total ? (
          <div
            key={key}
            className={FILL[key]}
            style={{ width: `${(count / total) * 100}%` }}
          />
        ) : null,
      )}
    </div>

    <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
      {statuses.map((status) => (
        <div key={status.key} className="min-w-0">
          <dt className="flex items-center gap-1.5 text-xs text-gray-700">
            <span
              aria-hidden
              className={`size-2 shrink-0 rounded-full ${FILL[status.key]}`}
            />
            {status.to ? (
              <Link
                to={status.to}
                className="font-medium underline decoration-gray-300 underline-offset-2 hover:text-brand-600"
              >
                {status.label}
              </Link>
            ) : (
              status.label
            )}
          </dt>
          <dd className="mt-0.5">
            <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span
                className={`text-base ${status.count ? "font-semibold text-gray-900" : "text-gray-500"}`}
              >
                {formatNumber(status.count)}
              </span>
              {total && status.count ? (
                <span className="text-xs text-gray-500">
                  {percentOf(status.count, total)}%
                </span>
              ) : null}
              {status.count || status.amount ? (
                <span className="text-xs text-gray-700">
                  {formatTaka(status.amount)}
                </span>
              ) : null}
            </p>
            <ChangeLine
              current={status.amount}
              previous={status.previousAmount}
              format={formatTaka}
              invert={status.key === "cancelled" || status.key === "returned"}
            />
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

export default OrderStatusBreakdown;
