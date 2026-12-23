import { formatDayTime } from "@/Components/ui";
export const LANGUAGE_LABELS: Record<string, string> = {
  bn: "Bangla",
  en: "English",
  mixed: "Mixed",
  unknown: "Unknown",
};

export const formatChatDateTime = (value?: string) => formatDayTime(value);
