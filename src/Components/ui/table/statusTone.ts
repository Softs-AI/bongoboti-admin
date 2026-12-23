import type { Tone } from "../Badge";

/** Waiting on us: warning. In progress: info. Done: success. Lost: danger. */
const STATUS_TONES: Record<string, Tone> = {
  pending: "warning",
  "refund request": "warning",
  scheduled: "warning",
  "low stock": "warning",
  processing: "info",
  confirmed: "info",
  packaging: "info",
  "tracking id added": "info",
  "parcel sent": "info",
  "refund request accepted": "info",
  "payment received": "success",
  delivered: "success",
  success: "success",
  completed: "success",
  approved: "success",
  paid: "success",
  verified: "success",
  active: "success",
  published: "success",
  "in stock": "success",
  "delivery failed": "danger",
  failed: "danger",
  cancelled: "danger",
  canceled: "danger",
  rejected: "danger",
  blocked: "danger",
  expired: "danger",
  "out of stock": "danger",
};

export const statusTone = (status: string): Tone =>
  STATUS_TONES[status.toLowerCase().trim()] ?? "neutral";
