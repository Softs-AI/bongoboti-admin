import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";

export const money = (value?: number) => `৳${(value || 0).toLocaleString()}`;

/** Left accent on each order card, keyed by lower-cased status. */
export const STATUS_ACCENT: Record<string, string> = {
  pending: "border-l-amber-400",
  cancelled: "border-l-rose-500",
  returned: "border-l-purple-500",
  success: "border-l-emerald-500",
};

/** Cart value at the prices shown to the customer, before delivery. */
export const estimateIncompleteTotal = (order?: SingleIncompleteOrderDetails) =>
  order?.products?.reduce(
    (total, item) =>
      total +
      (item.productDetails?.discountPrice || item.productDetails?.price || 0) *
        item.quantity,
    0,
  ) || 0;

/** IPs are saved as a JSON string like {"at":…,"value":"1.2.3.4"}. */
export const parseIpAddress = (raw?: unknown): string => {
  if (!raw) return "";
  if (typeof raw === "object") {
    return String((raw as { value?: string }).value ?? "");
  }
  try {
    const parsed = JSON.parse(String(raw));
    return typeof parsed === "object" && parsed
      ? String(parsed.value ?? "")
      : String(parsed);
  } catch {
    return String(raw);
  }
};

export const formatDateTimeFull = (date?: string) =>
  date
    ? new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }).format(new Date(date))
    : "N/A";

/** "3d 4h", "12m", "40s" — the two largest units. */
export const formatDuration = (milliseconds: number) => {
  const seconds = Math.floor(Math.abs(milliseconds) / 1000);
  const units: [number, string][] = [
    [Math.floor(seconds / 86400), "d"],
    [Math.floor((seconds % 86400) / 3600), "h"],
    [Math.floor((seconds % 3600) / 60), "m"],
    [seconds % 60, "s"],
  ];
  const parts = units.filter(([value]) => value > 0).slice(0, 2);
  return parts.length
    ? parts.map(([value, unit]) => `${value}${unit}`).join(" ")
    : "0s";
};

export const timeAgo = (date?: string) =>
  date ? `${formatDuration(Date.now() - new Date(date).getTime())} ago` : "";
