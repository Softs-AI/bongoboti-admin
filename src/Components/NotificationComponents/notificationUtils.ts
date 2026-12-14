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
  { label: string; badge: string; dot: string; iconWrap: string }
> = {
  critical: {
    label: "Critical",
    badge: "bg-red-50 text-red-700 ring-red-200",
    dot: "bg-red-500",
    iconWrap: "bg-red-50 text-red-600",
  },
  warning: {
    label: "Warning",
    badge: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    iconWrap: "bg-amber-50 text-amber-600",
  },
  info: {
    label: "Info",
    badge: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
    iconWrap: "bg-sky-50 text-sky-600",
  },
};

export const TYPE_LABELS: Record<string, string> = {
  order_cancelled: "Order cancelled",
  order_status_changed: "Order status",
  order_updated: "Order updated",
  product_updated: "Product updated",
  product_deleted: "Product deleted",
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

export const formatDateTime = (value: string | Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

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
