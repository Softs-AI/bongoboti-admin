import { ComponentState } from "@/Types/systemHealthTypes";

export const BRAND = "#8a1538";

export const STATE_TONES: Record<
  ComponentState,
  { badge: string; dot: string; bar: string; text: string; label: string }
> = {
  operational: {
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    text: "text-emerald-600",
    label: "Operational",
  },
  degraded: {
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    text: "text-amber-600",
    label: "Degraded",
  },
  down: {
    badge: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    text: "text-rose-600",
    label: "Down",
  },
  unknown: {
    badge: "bg-gray-100 text-gray-600 ring-gray-200",
    dot: "bg-gray-400",
    bar: "bg-gray-400",
    text: "text-gray-500",
    label: "Unknown",
  },
};

export const getUsageState = (percent: number): ComponentState =>
  percent >= 90 ? "down" : percent >= 75 ? "degraded" : "operational";

export const formatUptime = (seconds?: number) => {
  if (!seconds || seconds < 0) return "—";
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = Math.floor(seconds % 60);
  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${remaining}s`;
  return `${remaining}s`;
};

export const formatClock = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
};

export const compactNumber = (value?: number) => {
  if (value === undefined || value === null) return "—";
  return value.toLocaleString();
};
