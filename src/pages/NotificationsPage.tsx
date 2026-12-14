import {
  NotificationIcon,
  SeverityBadge,
} from "@/Components/NotificationComponents/notificationUi";
import {
  formatDateTime,
  NOTIFICATION_ROLES,
  timeAgo,
  TYPE_LABELS,
  useNotificationSocketRefresh,
} from "@/Components/NotificationComponents/notificationUtils";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import {
  getNotificationsApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  markNotificationUnreadApi,
  NOTIFICATIONS_KEY,
} from "@/services/notificationServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiMail,
  FiSearch,
} from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";

const PAGE_SIZE = 20;

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
] as const;

const TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "order", label: "All order events" },
  { value: "order_cancelled", label: "Order cancelled" },
  { value: "order_status_changed", label: "Order status" },
  { value: "order_updated", label: "Order updated" },
  { value: "product", label: "All product events" },
  { value: "product_updated", label: "Product updated" },
  { value: "product_deleted", label: "Product deleted" },
];

const SEVERITY_OPTIONS = [
  { value: "all", label: "All severities" },
  { value: "critical", label: "Critical" },
  { value: "warning", label: "Warning" },
  { value: "info", label: "Info" },
];

const NotificationsPage = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const allowed = NOTIFICATION_ROLES.includes(userDetails?.role ?? "");
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();

  const page = Math.max(1, Number(params.get("page")) || 1);
  const status = (params.get("status") ?? "all") as "all" | "unread" | "read";
  const type = params.get("type") ?? "all";
  const severity = params.get("severity") ?? "all";
  const search = params.get("search") ?? "";
  const [searchInput, setSearchInput] = useState(search);

  useNotificationSocketRefresh(allowed);

  const setParam = (updates: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === "" || value === "all") next.delete(key);
      else next.set(key, String(value));
    });
    if (!("page" in updates)) next.delete("page");
    setParams(next);
  };

  // Debounced search into the URL.
  useEffect(() => {
    const id = setTimeout(() => {
      if (searchInput !== search) setParam({ search: searchInput.trim() });
    }, 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const { api, getKey } = getNotificationsApi({
    page,
    size: PAGE_SIZE,
    status,
    type,
    severity,
    search,
  });
  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    enabled: allowed,
    keepPreviousData: true,
  });

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });

  const markAll = useMutation(markAllNotificationsReadApi, {
    onSuccess: (res) => {
      toast.success(res?.message ?? "All marked as read");
      refresh();
    },
    onError: () => toast.error("Could not mark all as read"),
  });
  const markRead = useMutation(markNotificationReadApi, { onSuccess: refresh });
  const markUnread = useMutation(markNotificationUnreadApi, {
    onSuccess: refresh,
  });

  if (userDetails && !allowed) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Notifications are available to admins only.
      </div>
    );
  }

  const items = data?.results ?? [];
  const total = data?.count ?? 0;
  const unread = data?.unreadCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="space-y-4">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538]">
            <FiBell className="size-5" />
          </span>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">
              Notifications
            </h1>
            <p className="text-xs text-gray-500">
              Cancelled and edited orders, edited and deleted products.{" "}
              {unread ? (
                <span className="font-semibold text-[#8a1538]">
                  {unread} unread
                </span>
              ) : (
                "All caught up."
              )}
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={!unread || markAll.isLoading}
          onClick={() => markAll.mutate()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#8a1538] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#850f2c] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <FiCheckCircle className="size-4" /> Mark all as read
        </button>
      </div>

      {/* filters */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-gray-200 bg-white p-3">
        <div className="flex rounded-lg bg-gray-100 p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setParam({ status: tab.value })}
              className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                status === tab.value
                  ? "bg-white text-[#8a1538] shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {tab.label}
              {tab.value === "unread" && unread ? ` (${unread})` : ""}
            </button>
          ))}
        </div>
        <select
          value={type}
          onChange={(event) => setParam({ type: event.target.value })}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#8a1538]"
        >
          {TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <select
          value={severity}
          onChange={(event) => setParam({ severity: event.target.value })}
          className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-[#8a1538]"
        >
          {SEVERITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <label className="relative ml-auto w-full sm:w-64">
          <FiSearch className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search order id, product, admin…"
            className="w-full rounded-lg border border-gray-200 py-2 pr-3 pl-8 text-xs outline-none focus:border-[#8a1538]"
          />
        </label>
      </div>

      {/* list */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {isLoading ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-lg bg-gray-100" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
            <FiBell className="size-8 text-gray-300" />
            <p className="text-sm font-medium text-gray-700">
              No notifications found
            </p>
            <p className="text-xs text-gray-500">
              Try a different filter.
            </p>
          </div>
        ) : (
          <ul className={`divide-y divide-gray-100 ${isFetching ? "opacity-70" : ""}`}>
            {items.map((item) => (
              <li
                key={item._id}
                className={`group flex items-start gap-3 px-4 py-3.5 transition hover:bg-gray-50 ${
                  item.isRead ? "" : "bg-[#faf3f5]"
                }`}
              >
                <NotificationIcon type={item.type} severity={item.severity} />
                <Link
                  to={ROUTES.NOTIFICATIONS.VIEW(item._id)}
                  className="min-w-0 flex-1"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    {!item.isRead && (
                      <span className="size-2 rounded-full bg-[#8a1538]" title="Unread" />
                    )}
                    <span
                      className={`text-sm text-gray-900 ${item.isRead ? "font-medium" : "font-semibold"}`}
                    >
                      {item.title}
                    </span>
                    <SeverityBadge severity={item.severity} />
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] text-gray-600">
                      {TYPE_LABELS[item.type] ?? item.type}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-600">{item.message}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-[11px] text-gray-400">
                    <span title={formatDateTime(item.createdAt)}>
                      {timeAgo(item.createdAt)}
                    </span>
                    {item.actorName && <span>by {item.actorName}</span>}
                    {item.changeCount > 0 && (
                      <span>
                        {item.changeCount} change{item.changeCount === 1 ? "" : "s"}
                      </span>
                    )}
                    <span>
                      read by {item.readCount} admin{item.readCount === 1 ? "" : "s"}
                    </span>
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() =>
                    item.isRead
                      ? markUnread.mutate(item._id)
                      : markRead.mutate(item._id)
                  }
                  title={item.isRead ? "Mark as unread" : "Mark as read"}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] font-medium text-gray-600 transition hover:border-[#8a1538] hover:text-[#8a1538]"
                >
                  {item.isRead ? (
                    <>
                      <FiMail className="size-3" /> Unread
                    </>
                  ) : (
                    <>
                      <FiCheck className="size-3" /> Read
                    </>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}

        {/* pagination */}
        {total > PAGE_SIZE && (
          <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-xs text-gray-600">
            <span>
              {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of{" "}
              {total}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setParam({ page: page - 1 })}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronLeft />
              </button>
              <span className="px-2">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setParam({ page: page + 1 })}
                className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border border-gray-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationsPage;
