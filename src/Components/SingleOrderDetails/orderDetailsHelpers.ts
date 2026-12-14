export const BRAND = "#8a1538";

export interface StatusTone {
  badge: string;
  dot: string;
}

const STATUS_TONES: Record<string, StatusTone> = {
  Pending: { badge: "bg-amber-50 text-amber-700 ring-amber-200", dot: "bg-amber-500" },
  Confirmed: { badge: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  "Payment Received": { badge: "bg-sky-50 text-sky-700 ring-sky-200", dot: "bg-sky-500" },
  Packaging: { badge: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  "Tracking Id Added": { badge: "bg-violet-50 text-violet-700 ring-violet-200", dot: "bg-violet-500" },
  "Parcel Sent": { badge: "bg-indigo-50 text-indigo-700 ring-indigo-200", dot: "bg-indigo-500" },
  Delivered: { badge: "bg-emerald-50 text-emerald-700 ring-emerald-200", dot: "bg-emerald-500" },
  "Delivery Failed": { badge: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  Cancelled: { badge: "bg-rose-50 text-rose-700 ring-rose-200", dot: "bg-rose-500" },
  "Refund Request": { badge: "bg-orange-50 text-orange-700 ring-orange-200", dot: "bg-orange-500" },
  "Refund Request Accepted": { badge: "bg-orange-50 text-orange-700 ring-orange-200", dot: "bg-orange-500" },
  Refunded: { badge: "bg-slate-100 text-slate-700 ring-slate-200", dot: "bg-slate-500" },
};

export const getStatusTone = (status?: string): StatusTone =>
  STATUS_TONES[status ?? ""] ?? {
    badge: "bg-gray-100 text-gray-700 ring-gray-200",
    dot: "bg-gray-400",
  };

export const formatOrderDate = (value?: string | Date) => {
  const date = new Date(value ?? new Date());
  if (Number.isNaN(date.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date)} · ${new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
};

export const formatShortDate = (value?: string | Date) => {
  const date = new Date(value ?? new Date());
  if (Number.isNaN(date.getTime())) return "—";
  return `${new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
  }).format(date)} · ${new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)}`;
};

export const money = (value?: number) => `৳${(value ?? 0).toLocaleString()}`;
