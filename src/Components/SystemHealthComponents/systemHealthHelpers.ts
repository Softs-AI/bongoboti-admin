import { Tone, formatNumber } from "@/Components/ui";
import { ComponentState } from "@/Types/systemHealthTypes";

export const STATE_TONES: Record<
  ComponentState,
  { tone: Tone; label: string }
> = {
  operational: { tone: "success", label: "Operational" },
  degraded: { tone: "warning", label: "Degraded" },
  down: { tone: "danger", label: "Down" },
  unknown: { tone: "neutral", label: "Unknown" },
};

export const formatUptime = (seconds?: number) => {
  if (!seconds || seconds < 0) return "–";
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
  if (!value) return "–";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "–";
  return new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
};

export const compactNumber = (value?: number) => {
  if (value === undefined || value === null) return "–";
  return formatNumber(value);
};
