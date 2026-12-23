import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  Popover,
  Skeleton,
  Tabs,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  getNotificationsApi,
  getUnreadNotificationCountApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  NOTIFICATIONS_KEY,
} from "@/services/notificationServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiBell, FiCheck } from "react-icons/fi";
import { Link } from "react-router-dom";
import { NotificationIcon } from "./notificationUi";
import { timeAgo, useNotificationSocketRefresh } from "./notificationUtils";

type ReadFilter = "all" | "unread";

/** Latest notifications. Mounted only while the panel is open. */
const NotificationPanel = ({
  unread,
  tab,
  onTabChange,
  onClose,
}: {
  unread: number;
  tab: ReadFilter;
  onTabChange: (tab: ReadFilter) => void;
  onClose: () => void;
}) => {
  const queryClient = useQueryClient();
  const { api, getKey } = getNotificationsApi({
    page: 1,
    size: 8,
    status: tab,
  });
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });

  const markAll = useMutation(markAllNotificationsReadApi, {
    onSuccess: (response) => {
      toast.success(response?.message ?? "All marked as read");
      refresh();
    },
    onError: () => toast.error("Could not mark all as read"),
  });
  const markOne = useMutation(markNotificationReadApi, { onSuccess: refresh });

  const items = data?.results ?? [];

  return (
    <>
      <div className="flex shrink-0 items-center justify-between gap-3 pt-2 pr-2 pl-4">
        <h2 className="text-sm font-semibold text-gray-900">Notifications</h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={!unread}
          loading={markAll.isLoading}
          onClick={() => markAll.mutate()}
        >
          Mark all read
        </Button>
      </div>

      <Tabs
        label="Filter notifications"
        value={tab}
        onChange={onTabChange}
        options={[
          { value: "all", label: "All" },
          { value: "unread", label: "Unread", count: unread },
        ]}
        className="px-4"
      />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div
            role="status"
            aria-label="Loading"
            className="divide-y divide-line"
          >
            {[0, 1, 2].map((key) => (
              <div key={key} className="space-y-2 py-3.5 pr-4 pl-11">
                <Skeleton className="h-3.5 w-1/2" />
                <Skeleton className="h-3 w-5/6" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <ErrorState
            message="Notifications could not be loaded."
            onRetry={() => refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={tab === "unread" ? "Nothing unread" : "No notifications yet"}
            message={
              tab === "unread"
                ? "New alerts from other admins show up here."
                : "Cancelled or edited orders and product changes appear here."
            }
          />
        ) : (
          <ul className="m-0 list-none divide-y divide-line">
            {items.map((item) => (
              <li
                key={item._id}
                className="m-0 flex items-start transition-colors duration-150 hover:bg-gray-50"
              >
                <Link
                  to={ROUTES.NOTIFICATIONS.VIEW(item._id)}
                  onClick={onClose}
                  className="flex min-w-0 flex-1 gap-3 px-4 py-3 focus-visible:-outline-offset-2"
                >
                  <NotificationIcon
                    type={item.type}
                    severity={item.severity}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span
                        className={`truncate text-ui ${
                          item.isRead
                            ? "text-gray-700"
                            : "font-semibold text-gray-900"
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="flex shrink-0 items-center gap-1.5 text-xs text-gray-500">
                        {timeAgo(item.createdAt)}
                        {!item.isRead ? (
                          <span
                            role="img"
                            aria-label="Unread"
                            className="size-1.5 rounded-full bg-brand-600"
                          />
                        ) : null}
                      </span>
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-xs break-words text-gray-600">
                      {item.message}
                    </span>
                    {item.entityLabel ? (
                      <span className="mt-1 block truncate text-xs text-gray-500">
                        {item.entityLabel}
                      </span>
                    ) : null}
                  </span>
                </Link>
                {!item.isRead ? (
                  <IconButton
                    label="Mark as read"
                    onClick={() => markOne.mutate(item._id)}
                    className="mt-2 mr-2 -ml-2"
                  >
                    <FiCheck aria-hidden className="size-4" />
                  </IconButton>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link
        to={ROUTES.NOTIFICATIONS.HOME}
        onClick={onClose}
        className="shrink-0 border-t border-line py-2.5 text-center text-xs font-medium text-brand-600 transition-colors duration-150 hover:bg-gray-50 focus-visible:-outline-offset-2"
      >
        View all notifications
      </Link>
    </>
  );
};

/** Header bell: unread badge, with the latest notifications behind it. */
const NotificationBell = () => {
  const [tab, setTab] = useState<ReadFilter>("all");

  useNotificationSocketRefresh(true);

  const { api, getKey } = getUnreadNotificationCountApi();
  const { data } = useQuery(getKey(), api, {
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const unread = data?.unreadCount ?? 0;

  return (
    <Popover
      label="Notifications"
      align="end"
      gap={10}
      className="flex max-h-[min(35rem,calc(100dvh-5rem))]! w-100 flex-col overflow-hidden!"
      trigger={
        <button
          type="button"
          title="Notifications"
          aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
          className="relative inline-flex size-(--control-sm) shrink-0 items-center justify-center rounded-md text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white data-open:bg-white/15 data-open:text-white"
        >
          <FiBell aria-hidden className="size-4" />
          {unread > 0 ? (
            <span className="absolute -top-0.5 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white px-1 text-2xs font-semibold text-brand-700 tabular-nums ring-2 ring-brand-700">
              {unread > 99 ? "99+" : unread}
            </span>
          ) : null}
        </button>
      }
    >
      {(close) => (
        <NotificationPanel
          unread={unread}
          tab={tab}
          onTabChange={setTab}
          onClose={close}
        />
      )}
    </Popover>
  );
};

export default NotificationBell;
