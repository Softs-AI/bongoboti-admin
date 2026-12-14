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
import { FiBell, FiCheck, FiCheckCircle, FiChevronRight } from "react-icons/fi";
import { Link, useNavigate } from "react-router-dom";
import { NotificationIcon } from "./notificationUi";
import {
  SEVERITY_STYLES,
  timeAgo,
  useNotificationSocketRefresh,
} from "./notificationUtils";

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
  const { data: listData, isLoading } = useQuery(
    listApi.getKey(),
    listApi.api,
    { enabled: open },
  );

  const place = useCallback(() => {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPos({
      top: rect.bottom + 10,
      right: Math.max(8, window.innerWidth - rect.right),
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
      if (event.key === "Escape") setOpen(false);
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
      aria-label="Notifications"
      style={{
        top: pos.top,
        right: pos.right,
        width: `min(calc(100vw - 16px), ${PANEL_WIDTH}px)`,
      }}
      className="fixed z-[1000] flex max-h-[min(560px,calc(100vh-80px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-gray-800 shadow-2xl ring-1 ring-black/5"
    >
      {/* header */}
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-[#faf3f5] to-white px-4 pt-4 pb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-[15px] font-semibold text-gray-900">
            Notifications
          </h3>
          {unread > 0 && (
            <span className="rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-bold text-white">
              {unread} new
            </span>
          )}
        </div>
        <button
          type="button"
          disabled={!unread || markAll.isLoading}
          onClick={() => markAll.mutate()}
          className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#8a1538] transition hover:bg-[#8a1538]/10 disabled:cursor-default disabled:text-gray-400 disabled:hover:bg-transparent"
        >
          <FiCheckCircle className="size-3.5" /> Mark all read
        </button>
      </div>

      {/* tabs */}
      <div className="flex gap-5 border-b border-gray-100 px-4">
        {(["all", "unread"] as const).map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            className={`-mb-px cursor-pointer border-b-2 pt-1 pb-2 text-xs font-semibold capitalize transition ${
              tab === value
                ? "border-[#8a1538] text-[#8a1538]"
                : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            {value}
            {value === "unread" && unread > 0 ? (
              <span className="ml-1.5 rounded-full bg-[#8a1538]/10 px-1.5 py-px text-[10px] text-[#8a1538]">
                {unread}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* list */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div className="space-y-2 p-3">
            {[0, 1, 2].map((key) => (
              <div key={key} className="flex gap-3 rounded-xl p-2">
                <div className="size-9 animate-pulse rounded-full bg-gray-100" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-3 w-1/2 animate-pulse rounded bg-gray-100" />
                  <div className="h-3 w-5/6 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-[#8a1538]/10 text-[#8a1538]">
              <FiBell className="size-5" />
            </span>
            <p className="text-sm font-medium text-gray-700">
              {tab === "unread" ? "You're all caught up" : "No notifications yet"}
            </p>
            <p className="text-xs text-gray-500">
              {tab === "unread"
                ? "New alerts from other admins will show up here."
                : "Cancelled or edited orders and product changes appear here."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {items.map((item) => {
              const accent =
                SEVERITY_STYLES[item.severity] ?? SEVERITY_STYLES.info;
              return (
                <li
                  key={item._id}
                  className={`group relative flex gap-3 px-4 py-3 transition hover:bg-gray-50 ${
                    item.isRead ? "" : "bg-[#faf3f5]/70"
                  }`}
                >
                  {!item.isRead && (
                    <span
                      className={`absolute inset-y-0 left-0 w-[3px] ${accent.dot}`}
                    />
                  )}
                  <NotificationIcon type={item.type} severity={item.severity} />
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      navigate(ROUTES.NOTIFICATIONS.VIEW(item._id));
                    }}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <p
                        className={`truncate text-[13px] text-gray-900 ${
                          item.isRead ? "font-medium" : "font-semibold"
                        }`}
                      >
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[11px] text-gray-400">
                        {timeAgo(item.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-gray-600">
                      {item.message}
                    </p>
                    {item.entityLabel && (
                      <span className="mt-1.5 inline-block max-w-full truncate rounded-md bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-600">
                        {item.entityLabel}
                      </span>
                    )}
                  </button>
                  {!item.isRead ? (
                    <button
                      type="button"
                      title="Mark as read"
                      onClick={() => markOne.mutate(item._id)}
                      className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center self-center rounded-full text-gray-400 opacity-0 transition group-hover:opacity-100 hover:bg-white hover:text-[#8a1538] hover:shadow-sm"
                    >
                      <FiCheck className="size-4" />
                    </button>
                  ) : (
                    <FiChevronRight className="size-4 shrink-0 self-center text-gray-300" />
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* footer */}
      <Link
        to={ROUTES.NOTIFICATIONS.HOME}
        onClick={() => setOpen(false)}
        className="flex items-center justify-center gap-1 border-t border-gray-100 bg-gray-50/60 py-3 text-xs font-semibold text-[#8a1538] transition hover:bg-[#faf3f5]"
      >
        View all notifications <FiChevronRight className="size-3.5" />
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
        className={`relative inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-white ring-1 ring-white/30 backdrop-blur transition ${
          open ? "bg-white/30" : "bg-white/15 hover:bg-white/25"
        }`}
      >
        <FiBell className="size-4" />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white shadow ring-2 ring-white">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>
      {open && createPortal(panel, document.body)}
    </>
  );
};

export default NotificationBell;
