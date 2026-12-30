import { formatTaka, formatDay } from "@/Components/ui";
import { SingleIncompleteOrderDetails } from "@/Types/adminOrdersTypes";

export const money = (value?: number) => formatTaka(value, 2);

const MESSENGER_PREFIX = "messenger-";

/** Where the order came from. The Messenger AI's drafts carry the id of their chat. */
export const sourceOf = (order: Pick<SingleIncompleteOrderDetails, "sessionId">) => {
  const isMessenger = Boolean(order.sessionId?.startsWith(MESSENGER_PREFIX));
  return {
    isMessenger,
    label: isMessenger ? "Messenger AI" : "Website",
    conversationId: isMessenger ? order.sessionId.slice(MESSENGER_PREFIX.length) : "",
  };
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
  if (!raw || raw === "not-found") return "";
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

/** With seconds: these events follow each other closely. */
export const formatDateTimeFull = (date?: string) =>
  date
    ? `${formatDay(date)}, ${new Date(date).toLocaleTimeString("en-US")}`
    : "–";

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
