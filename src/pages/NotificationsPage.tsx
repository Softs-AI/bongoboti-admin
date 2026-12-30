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
import {
  Button,
  EmptyState,
  ErrorState,
  FilterSelect,
  IconButton,
  PageHeader,
  Pagination,
  Panel,
  SearchField,
  TableSkeleton,
  Tabs,
  Toolbar,
} from "@/Components/ui";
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
import { FiCheck, FiMail } from "react-icons/fi";
import { Link, useSearchParams } from "react-router-dom";

const PAGE_SIZE = 20;

const STATUS_TABS = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "read", label: "Read" },
] as const;

const TYPE_OPTIONS = [
  { value: "order", label: "All order events" },
  { value: "order_cancelled", label: "Order cancelled" },
  { value: "order_status_changed", label: "Order status" },
  { value: "order_updated", label: "Order updated" },
  { value: "product", label: "All product events" },
  { value: "product_updated", label: "Product updated" },
  { value: "product_deleted", label: "Product deleted" },
  { value: "messenger_needs_human", label: "Messenger: needs a person" },
  { value: "messenger_order_draft", label: "Messenger: order draft" },
  { value: "messenger_order_update", label: "Messenger: order update" },
  { value: "messenger_assigned", label: "Messenger: customer given" },
  { value: "automation", label: "Automation" },
  { value: "confirmation_call", label: "Confirmation call" },
];

const SEVERITY_OPTIONS = [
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
      if (value === undefined || value === "" || value === "all")
        next.delete(key);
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
  const { data, isLoading, isError, isFetching, refetch } = useQuery(
    getKey(),
    api,
    {
      enabled: allowed,
      keepPreviousData: true,
    },
  );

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
      <EmptyState
        title="Admins only"
        message="Notifications are available to admins only."
      />
    );
  }

  const items = data?.results ?? [];
  const total = data?.count ?? 0;
  const unread = data?.unreadCount ?? 0;
  const isFiltered = Boolean(
    search || status !== "all" || type !== "all" || severity !== "all",
  );
  const clearFilters = () => {
    setSearchInput("");
    setParam({
      search: undefined,
      status: undefined,
      type: undefined,
      severity: undefined,
    });
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        count={unread ? `${unread} unread` : undefined}
        description="Cancelled and edited orders, edited and deleted products."
        actions={
          <Button
            disabled={!unread}
            loading={markAll.isLoading}
            onClick={() => markAll.mutate()}
          >
            Mark all as read
          </Button>
        }
      />

      <Tabs
        label="Read state"
        value={status}
        onChange={(value) => setParam({ status: value })}
        options={STATUS_TABS.map((tab) => ({
          value: tab.value,
          label: tab.label,
          count: tab.value === "unread" && unread ? unread : undefined,
        }))}
        className="mb-3"
      />

      <Toolbar>
        <SearchField
          live
          value={searchInput}
          onSubmit={setSearchInput}
          placeholder="Search order id, product, admin"
          className="w-full sm:w-72"
        />
        <FilterSelect
          allLabel="All types"
          value={type === "all" ? "" : type}
          options={TYPE_OPTIONS}
          onChange={(value) => setParam({ type: value })}
        />
        <FilterSelect
          allLabel="All severities"
          value={severity === "all" ? "" : severity}
          options={SEVERITY_OPTIONS}
          onChange={(value) => setParam({ severity: value })}
        />
        {isFiltered ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear all
          </Button>
        ) : null}
      </Toolbar>

      <Panel flush className="overflow-hidden">
        {isLoading ? (
          <TableSkeleton rows={6} />
        ) : isError ? (
          <ErrorState
            message="Notifications could not be loaded."
            onRetry={() => refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={
              isFiltered ? "No notifications match" : "No notifications yet"
            }
            message={
              isFiltered
                ? "Change or clear the filters to see more."
                : "Cancelled or edited orders and product changes appear here."
            }
          />
        ) : (
          <ul
            className={`m-0 list-none divide-y divide-line transition-opacity ${isFetching ? "opacity-60" : ""}`}
          >
            {items.map((item) => (
              <li
                key={item._id}
                className="m-0 flex items-start transition-colors hover:bg-gray-50"
              >
                <Link
                  to={ROUTES.NOTIFICATIONS.VIEW(item._id)}
                  className="flex min-w-0 flex-1 items-start gap-3 py-3 pr-2 pl-5 focus-visible:-outline-offset-2"
                >
                  <span
                    className={`mt-1.5 size-1.5 shrink-0 rounded-full ${item.isRead ? "" : "bg-brand-600"}`}
                  />
                  <NotificationIcon
                    type={item.type}
                    severity={item.severity}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      {!item.isRead ? (
                        <span className="sr-only">Unread:</span>
                      ) : null}
                      <span
                        className={`text-sm ${item.isRead ? "text-gray-700" : "font-semibold text-gray-900"}`}
                      >
                        {item.title}
                      </span>
                      {item.severity !== "info" ? (
                        <SeverityBadge severity={item.severity} />
                      ) : null}
                    </span>
                    <span className="mt-0.5 block text-ui break-words text-gray-600">
                      {item.message}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {[
                        TYPE_LABELS[item.type] ?? item.type,
                        item.actorName ? `by ${item.actorName}` : "",
                        item.changeCount > 0
                          ? `${item.changeCount} change${item.changeCount === 1 ? "" : "s"}`
                          : "",
                        `read by ${item.readCount} admin${item.readCount === 1 ? "" : "s"}`,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                      <span className="block sm:hidden">
                        {timeAgo(item.createdAt)}
                      </span>
                    </span>
                  </span>
                  <span
                    title={formatDateTime(item.createdAt)}
                    className="hidden shrink-0 pt-0.5 text-xs whitespace-nowrap text-gray-500 sm:block"
                  >
                    {timeAgo(item.createdAt)}
                  </span>
                </Link>
                <IconButton
                  label={item.isRead ? "Mark as unread" : "Mark as read"}
                  onClick={() =>
                    item.isRead
                      ? markUnread.mutate(item._id)
                      : markRead.mutate(item._id)
                  }
                  className="mt-2 mr-3"
                >
                  {item.isRead ? (
                    <FiMail aria-hidden className="size-4" />
                  ) : (
                    <FiCheck aria-hidden className="size-4" />
                  )}
                </IconButton>
              </li>
            ))}
          </ul>
        )}
        {total > PAGE_SIZE && !isError ? (
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={total}
            onPageChange={(next) => setParam({ page: next })}
            className="min-h-12 border-t border-line py-2 pr-3 pl-5"
          />
        ) : null}
      </Panel>
    </div>
  );
};

export default NotificationsPage;
