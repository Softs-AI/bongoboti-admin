import { formatDayTime } from "@/Components/ui";
import type { Tone } from "@/Components/ui";
import {
  NOTIFICATIONS_KEY,
  NotificationSeverity,
} from "@/services/notificationServices";
import socket from "@/utils/socket";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

/** Roles that receive admin notifications (same list as the backend). */
export const NOTIFICATION_ROLES = ["super-admin", "admin"];

export const SEVERITY_STYLES: Record<
  NotificationSeverity,
  { label: string; badge: Tone; dot: string; iconWrap: string }
> = {
  critical: {
    label: "Critical",
    badge: "danger",
    dot: "bg-red-500",
    iconWrap: "text-red-600",
  },
  warning: {
    label: "Warning",
    badge: "warning",
    dot: "bg-amber-500",
    iconWrap: "text-amber-600",
  },
  info: {
    label: "Info",
    badge: "info",
    dot: "bg-blue-500",
    iconWrap: "text-blue-600",
  },
};

export const TYPE_LABELS: Record<string, string> = {
  order_cancelled: "Order cancelled",
  order_status_changed: "Order status",
  order_updated: "Order updated",
  product_updated: "Product updated",
  product_deleted: "Product deleted",
  messenger_needs_human: "Messenger: needs a person",
  messenger_order_draft: "Messenger: order draft",
  messenger_order_update: "Messenger: order update",
  messenger_assigned: "Messenger: customer given",
  automation: "Automation",
  confirmation_call: "Confirmation call",
};

export const timeAgo = (value: string | Date) => {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 45) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return formatDateTime(value);
};

export const formatDateTime = (value: string | Date) => formatDayTime(value);

/**
 * Refetch every notification query when the server says something changed
 * (a new notification, or another tab / admin changed read state). The socket
 * only carries a ping; the data comes from the authenticated API.
 */
export const useNotificationSocketRefresh = (enabled: boolean) => {
  const queryClient = useQueryClient();
  useEffect(() => {
    if (!enabled) return;
    const handler = () =>
      queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });
    socket.on("adminNotifications:changed", handler);
    return () => {
      socket.off("adminNotifications:changed", handler);
    };
  }, [enabled, queryClient]);
};
