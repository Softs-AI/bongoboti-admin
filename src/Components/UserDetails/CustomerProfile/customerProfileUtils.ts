import { AWS_IMAGE_URL } from "@/environment/environment";

export const imageUrl = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

export const taka = (value?: number) =>
  `৳${Math.round(Number(value) || 0).toLocaleString("en-US")}`;

export const formatDate = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(new Date(value))
    : "—";

export const formatDateTime = (value?: string | null) =>
  value
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(value))
    : "—";

export const timeAgo = (value?: string | null) => {
  if (!value) return "—";
  const diff = Date.now() - new Date(value).getTime();
  const day = 86_400_000;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < day) return `${Math.floor(diff / 3_600_000)}h ago`;
  const days = Math.floor(diff / day);
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${(days / 365).toFixed(1)}y ago`;
};

export const initials = (name?: string) =>
  String(name ?? "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const whatsappNumber = (phone?: string) => {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.startsWith("880")) return digits;
  if (digits.startsWith("0")) return `88${digits}`;
  return digits;
};

export const LOST_STATUSES = new Set([
  "Cancelled",
  "Refunded",
  "Delivery Failed",
  "Duplicate Order",
  "Refund Request Accepted",
]);

export type OrderBucket = "all" | "open" | "delivered" | "lost";

export const orderBucket = (status: string): Exclude<OrderBucket, "all"> =>
  status === "Delivered" ? "delivered" : LOST_STATUSES.has(status) ? "lost" : "open";

/** Bar colour for a status in breakdown charts. */
export const statusColor = (status: string) => {
  const bucket = orderBucket(status);
  if (bucket === "delivered") return "bg-emerald-500";
  if (bucket === "lost") return "bg-rose-500";
  if (status === "Pending") return "bg-amber-400";
  return "bg-sky-500";
};

/** How the shop should treat this customer, from their record. */
export const customerSegment = (stats: {
  totalOrders: number;
  deliveredOrders: number;
  lostOrders: number;
  daysSinceLastOrder: number | null;
}) => {
  if (stats.lostOrders > stats.deliveredOrders && stats.lostOrders >= 2)
    return { label: "Risky", tone: "bg-rose-50 text-rose-700 ring-rose-200" };
  if (!stats.totalOrders)
    return { label: "No orders yet", tone: "bg-slate-100 text-slate-600 ring-slate-200" };
  if (stats.deliveredOrders >= 5)
    return { label: "Loyal", tone: "bg-emerald-50 text-emerald-700 ring-emerald-200" };
  if (stats.deliveredOrders >= 2)
    return { label: "Repeat", tone: "bg-sky-50 text-sky-700 ring-sky-200" };
  if (stats.daysSinceLastOrder !== null && stats.daysSinceLastOrder > 90)
    return { label: "Dormant", tone: "bg-amber-50 text-amber-700 ring-amber-200" };
  return { label: "New", tone: "bg-violet-50 text-violet-700 ring-violet-200" };
};
