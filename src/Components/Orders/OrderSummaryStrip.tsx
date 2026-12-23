import { Skeleton, Tabs } from "@/Components/ui";
import { AdminOrderListSummary } from "@/services/adminOrdersServices";

const compactTaka = (value: number) => {
  const n = Number(value || 0);
  if (n >= 10000000) return `৳${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `৳${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `৳${(n / 1000).toFixed(1)}K`;
  return `৳${Math.round(n)}`;
};

interface Props {
  summary?: AdminOrderListSummary;
  activeStatus: string;
  onSelect: (status: string) => void;
}

/**
 * Status tabs with the count and amount for the list's current filters.
 * Choosing the active status again clears it.
 */
const OrderSummaryStrip = ({ summary, activeStatus, onSelect }: Props) => {
  if (!summary) {
    return (
      <div className="mb-3 flex h-[37px] items-center gap-5 border-b border-line">
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-24" />
      </div>
    );
  }

  const total = summary.total;
  const tab = (value: string, label: string, count: number, amount: number) => ({
    value,
    label: (
      <span
        title={`${label}: ${count.toLocaleString()} orders, ৳${Math.round(
          amount,
        ).toLocaleString()}`}
      >
        {label}{" "}
        <span className="text-gray-900 tabular-nums">
          {count.toLocaleString()}
        </span>{" "}
        <span className="text-xs font-normal text-gray-500 tabular-nums">
          {compactTaka(amount)}
        </span>
      </span>
    ),
  });

  const percent = (count: number) =>
    total.count ? Math.round((count / total.count) * 100) : 0;
  const delivered =
    summary.statuses.find((s) => s.status === "Delivered")?.count ?? 0;
  const cancelled = summary.statuses
    .filter((s) => ["Cancelled", "Duplicate Order"].includes(s.status))
    .reduce((n, s) => n + s.count, 0);

  return (
    <div className="mb-3 flex items-end border-b border-line">
      <Tabs
        label="Order status"
        className="min-w-0 flex-1 border-b-0! [scrollbar-width:none]"
        value={activeStatus || ""}
        onChange={(status) =>
          onSelect(status && status === activeStatus ? "" : status)
        }
        options={[
          tab("", "All", total.count, total.amount),
          ...summary.statuses.map((s) =>
            tab(s.status, s.status || "Unknown", s.count, s.amount),
          ),
        ]}
      />
      <p className="hidden shrink-0 py-2.5 pl-6 text-xs text-gray-500 tabular-nums lg:block">
        {percent(delivered)}% delivered, {percent(cancelled)}% cancelled
      </p>
    </div>
  );
};

export default OrderSummaryStrip;
