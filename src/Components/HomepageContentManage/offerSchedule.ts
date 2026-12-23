import type { Tone } from "@/Components/ui";

/** Live / Scheduled / Expired from the offer's own window. */
export const getOfferSchedule = (
  startTime?: string | null,
  endTime?: string | null,
): { label: string; tone: Tone } => {
  const now = Date.now();
  if (endTime && new Date(endTime).getTime() < now)
    return { label: "Expired", tone: "neutral" };
  if (startTime && new Date(startTime).getTime() > now)
    return { label: "Scheduled", tone: "info" };
  return { label: "Live", tone: "success" };
};
