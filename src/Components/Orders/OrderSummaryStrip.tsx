import { AdminOrderListSummary } from "@/services/adminOrdersServices";

const STATUS_TONE: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700 ring-amber-200",
  Confirmed: "bg-sky-50 text-sky-700 ring-sky-200",
  Delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Completed: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  Cancelled: "bg-rose-50 text-rose-700 ring-rose-200",
  "Duplicate Order": "bg-rose-50 text-rose-700 ring-rose-200",
  "Delivery Failed": "bg-violet-50 text-violet-700 ring-violet-200",
  Refunded: "bg-violet-50 text-violet-700 ring-violet-200",
  Return: "bg-violet-50 text-violet-700 ring-violet-200",
  "Paid Return": "bg-violet-50 text-violet-700 ring-violet-200",
};
const DEFAULT_TONE = "bg-slate-50 text-slate-700 ring-slate-200";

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
 * One-line, horizontally scrollable status summary for the order list's
 * current filters. Clicking a chip filters the list to that status.
 */
const OrderSummaryStrip = ({ summary, activeStatus, onSelect }: Props) => {
  if (!summary) {
    return <div className="mb-2 h-7 animate-pulse rounded-md bg-gray-100" />;
  }

  const total = summary.total;
  const chip = (
    key: string,
    label: string,
    count: number,
    amount: number,
    tone: string
  ) => {
    const active = (activeStatus || "") === key;
    return (
      <button
        key={label}
        type="button"
        onClick={() => onSelect(active && key ? "" : key)}
        title={`${label}: ${count.toLocaleString()} orders · ৳${Math.round(
          amount
        ).toLocaleString()}`}
        className={`flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] ring-1 ring-inset transition ${tone} ${
          active ? "font-semibold ring-2 ring-orange-500" : "hover:opacity-80"
        }`}
      >
        <span>{label}</span>
        <span className="font-bold">{count.toLocaleString()}</span>
        <span className="opacity-60">· {compactTaka(amount)}</span>
      </button>
    );
  };

  const percent = (count: number) =>
    total.count ? Math.round((count / total.count) * 100) : 0;
  const delivered =
    summary.statuses.find((s) => s.status === "Delivered")?.count ?? 0;
  const cancelled = summary.statuses
    .filter((s) => ["Cancelled", "Duplicate Order"].includes(s.status))
    .reduce((n, s) => n + s.count, 0);

  return (
    <div className="mb-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap pb-1 [scrollbar-width:thin]">
      {chip("", "All", total.count, total.amount, "bg-gray-900 text-white ring-gray-900")}
      {summary.statuses.map((s) =>
        chip(s.status, s.status || "Unknown", s.count, s.amount, STATUS_TONE[s.status] ?? DEFAULT_TONE)
      )}
      <span className="ml-1 shrink-0 text-[11px] text-gray-500">
        Delivered {percent(delivered)}% · Cancelled {percent(cancelled)}%
      </span>
    </div>
  );
};

export default OrderSummaryStrip;
