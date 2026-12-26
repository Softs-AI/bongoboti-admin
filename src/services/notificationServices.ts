import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/* Admin notifications: sensitive actions (order cancelled / changed, product
   changed / deleted). Read state is per admin. */

export type NotificationSeverity = "info" | "warning" | "critical";

export interface NotificationChange {
  field: string;
  label: string;
  from: string;
  to: string;
}

export interface NotificationListItem {
  _id: string;
  type: string;
  severity: NotificationSeverity;
  title: string;
  message: string;
  entityType: "order" | "product" | "conversation";
  entityId: string;
  entityLabel: string;
  link: string;
  actorName: string;
  actorRole: string;
  changeCount: number;
  readCount: number;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationPerson {
  _id: string;
  name: string;
  email?: string;
  role?: string;
  profilePicture?: string;
}

export interface NotificationDetails
  extends Omit<NotificationListItem, "changeCount" | "readCount"> {
  actor?: NotificationPerson | null;
  changes: NotificationChange[];
  meta: Record<string, any>;
  readBy: { user: NotificationPerson; readAt: string }[];
  notReadBy: NotificationPerson[];
  updatedAt: string;
}

export interface NotificationListResponse {
  status: boolean;
  count: number;
  unreadCount: number;
  page: number;
  size: number;
  results: NotificationListItem[];
}

export interface NotificationFilters {
  page?: number;
  size?: number;
  status?: "all" | "unread" | "read";
  type?: string;
  severity?: string;
  search?: string;
}

const clean = (filters: NotificationFilters) => {
  const params: Record<string, string> = {};
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "" && value !== "all")
      params[key] = String(value);
  });
  return params;
};

export const NOTIFICATIONS_KEY = "adminNotifications";

export const getNotificationsApi = (filters: NotificationFilters) => ({
  api() {
    return axios
      .get<NotificationListResponse>(`${BASE_URL_ADMIN}/notifications`, {
        params: clean(filters),
      })
      .then(({ data }) => data);
  },
  getKey() {
    return [NOTIFICATIONS_KEY, "list", clean(filters)];
  },
});

export const getUnreadNotificationCountApi = () => ({
  api() {
    return axios
      .get<{ status: boolean; unreadCount: number }>(
        `${BASE_URL_ADMIN}/notifications/unread-count`,
      )
      .then(({ data }) => data);
  },
  getKey() {
    return [NOTIFICATIONS_KEY, "unread-count"];
  },
});

export const getNotificationDetailsApi = (id: string) => ({
  api() {
    return axios
      .get<{ status: boolean; result: NotificationDetails; unreadCount: number }>(
        `${BASE_URL_ADMIN}/notifications/${id}`,
      )
      .then(({ data }) => data);
  },
  getKey() {
    return [NOTIFICATIONS_KEY, "details", id];
  },
});

export const markNotificationReadApi = (id: string) =>
  axios
    .patch(`${BASE_URL_ADMIN}/notifications/${id}/read`)
    .then(({ data }) => data);

export const markNotificationUnreadApi = (id: string) =>
  axios
    .patch(`${BASE_URL_ADMIN}/notifications/${id}/unread`)
    .then(({ data }) => data);

export const markAllNotificationsReadApi = () =>
  axios
    .patch(`${BASE_URL_ADMIN}/notifications/read-all`)
    .then(({ data }) => data);
