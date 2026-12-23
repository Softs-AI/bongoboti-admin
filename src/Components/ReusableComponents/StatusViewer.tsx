import { Badge, Tone } from "@/Components/ui";
import React from "react";

interface StatusViewerProps {
  status?: string;
}

/** Waiting on us: warning. In progress: info. Done: success. Lost: danger. */
const STATUS_TONES: Record<string, Tone> = {
  pending: "warning",
  processing: "info",
  confirmed: "info",
  packaging: "info",
  "tracking id added": "info",
  "parcel sent": "info",
  "payment received": "success",
  delivered: "success",
  success: "success",
  completed: "success",
  approved: "success",
  paid: "success",
  verified: "success",
  "delivery failed": "danger",
  failed: "danger",
  cancelled: "danger",
  canceled: "danger",
  rejected: "danger",
  "refund request": "warning",
  "refund request accepted": "info",
  returned: "neutral",
  refunded: "neutral",
};

const StatusViewer: React.FC<StatusViewerProps> = ({ status }) => {
  if (!status) return <span className="text-gray-400">—</span>;
  return (
    <Badge dot tone={STATUS_TONES[status.toLowerCase().trim()] ?? "neutral"}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </Badge>
  );
};

export default StatusViewer;
