import {
  EmptyState,
  ErrorState,
  IconButton,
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
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";
import { FiBell, FiCheck } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { NotificationIcon } from "./notificationUi";
import { timeAgo, useNotificationSocketRefresh } from "./notificationUtils";

const PANEL_WIDTH = 400;

/**
 * Navbar bell: unread badge plus the latest notifications. The panel is
 * portalled to <body> with fixed positioning so page content (sticky table
 * headers etc.) can never paint over it.
 */
const NotificationBell = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useNotificationSocketRefresh(true);

  const countApi = getUnreadNotificationCountApi();
  const { data: countData } = useQuery(countApi.getKey(), countApi.api, {
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
  });
  const unread = countData?.unreadCount ?? 0;

  const listApi = getNotificationsApi({ page: 1, size: 8, status: tab });
  const { data: listData, isLoading, isError, refetch } = useQuery(
    listApi.getKey(),
    listApi.api,
    { enabled: open },
  );

  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.min(window.innerWidth - 16, PANEL_WIDTH);
    setPos({
      top: rect.bottom + 10,
      // Under the bell, but never past either edge of the screen.
      right: Math.min(
        Math.max(8, window.innerWidth - rect.right),
        window.innerWidth - width - 8,
      ),
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !buttonRef.current?.contains(target) &&
        !panelRef.current?.contains(target)
      )
        setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: [NOTIFICATIONS_KEY] });

  const markAll = useMutation(markAllNotificationsReadApi, {
    onSuccess: (data) => {
      toast.success(data?.message ?? "All marked as read");
      refresh();
    },
    onError: () => toast.error("Could not mark all as read"),
  });

  const markOne = useMutation(markNotificationReadApi, { onSuccess: refresh });

  const items = listData?.results ?? [];

  const panel = (
    <div
      ref={panelRef}
      role="dialog"
      tabIndex={-1}
      aria-label="Notifications"
      style={{
        top: pos.top,
        right: pos.right,
        width: `min(calc(100vw - 16px), ${PANEL_WIDTH}px)`,
      }}
      className="fixed z-[1000] flex max-h-[min(560px,calc(100dvh-80px))] flex-col overflow-hidden rounded-lg bg-white text-gray-900 shadow-popover outline-none"
    >
      <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-1">
        <h2 className="text-sm font-semibold">Notifications</h2>
        <button
          type="button"
          disabled={!unread || markAll.isLoading}
          onClick={() => markAll.mutate()}
          className="rounded text-xs font-medium text-brand-600 hover:text-brand-700 disabled:text-gray-400"
        >
          Mark all read
        </button>
      </div>

      <Tabs
        label="Filter notifications"
        value={tab}
        onChange={setTab}
        options={[
          { value: "all", label: "All" },
          { value: "unread", label: "Unread", count: unread },
        ]}
        className="overflow-y-hidden px-4"
      />

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div role="status" aria-label="Loading" className="divide-y divide-line">
            {[0, 1, 2].map((key) => (
              <div key={key} className="space-y-2 px-4 py-3.5 pl-9">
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
                className="group relative m-0 flex items-start transition-colors hover:bg-gray-50"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate(ROUTES.NOTIFICATIONS.VIEW(item._id));
                  }}
                  className="flex min-w-0 flex-1 gap-3 py-3 pr-4 pl-4 text-left focus-visible:-outline-offset-2"
                >
                  <NotificationIcon
                    type={item.type}
                    severity={item.severity}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span
                        className={`truncate text-[13px] ${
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
                    <span className="mt-0.5 line-clamp-2 text-xs text-gray-600">
                      {item.message}
                    </span>
                    {item.entityLabel ? (
                      <span className="mt-1 block truncate text-xs text-gray-500">
                        {item.entityLabel}
                      </span>
                    ) : null}
                  </span>
                </button>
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
        onClick={() => setOpen(false)}
        className="border-t border-line py-2.5 text-center text-xs font-medium text-brand-600 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
      >
        View all notifications
      </Link>
    </div>
  );

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        title="Notifications"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open}
        className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-md transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 ${
          open ? "bg-gray-100 text-gray-900" : "text-gray-500"
        }`}
      >
        <FiBell aria-hidden className="size-4" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-2xs font-semibold text-white tabular-nums ring-2 ring-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && createPortal(panel, document.body)}
    </>
  );
};

export default NotificationBell;
