import { AdminSession, AdminSessionUser } from "@/Types/adminSessionTypes";
import { readCookie } from "@/services/apiResource";
import {
  getAllAdminSessionsApi,
  terminateAdminSessionApi,
} from "@/services/adminSessionServices";
import { getSessionIdFromToken } from "@/utils/clientDeviceInfo";
import { logoutAdmin } from "@/utils/adminAuth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { FiRefreshCw } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { dialogOptions, escapeHtml } from "../utils/commonModal";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
} from "../ReusableComponents/AdminListPage";
import { Button, ErrorState, TableSkeleton } from "@/Components/ui";
import { UserAvatar } from "./AdminRoleBits";
import { roleMeta } from "./adminRoles";

/** A session counts as online if it reported activity this recently. */
const ONLINE_WINDOW_MS = 5 * 60 * 1000;

const getSessionUser = (session: AdminSession): AdminSessionUser | null => {
  if (!session.userId || typeof session.userId === "string") return null;
  return session.userId;
};

const isSessionOnline = (session: AdminSession) => {
  const lastActive = new Date(session.lastActiveAt).getTime();
  if (Number.isNaN(lastActive)) return false;
  return Date.now() - lastActive < ONLINE_WINDOW_MS;
};

/** Time between login and the last reported activity. */
const getActiveDuration = (session: AdminSession) => {
  const start = new Date(session.createdAt).getTime();
  const end = new Date(session.lastActiveAt).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return end - start;
};

const formatDuration = (milliseconds: number) => {
  if (!milliseconds) return "—";
  const minutes = Math.floor(milliseconds / 60000);
  if (minutes < 1) return "< 1m";
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (days) return `${days}d ${hours % 24}h`;
  if (hours) return `${hours}h ${minutes % 60}m`;
  return `${minutes}m`;
};

const formatRelative = (value?: string) => {
  if (!value) return "—";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "—";
  const diffSeconds = (Date.now() - time) / 1000;
  if (diffSeconds < 60) return "just now";

  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [604800, "week"],
  ];
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let matched = units[0];
  for (const unit of units) if (diffSeconds >= unit[0]) matched = unit;
  return formatter.format(-Math.floor(diffSeconds / matched[0]), matched[1]);
};

const AdminSessionsOverview = () => {
  const navigate = useNavigate();
  const currentSessionId = getSessionIdFromToken(String(readCookie() || ""));
  const [search, setSearch] = useState("");

  const { api, getKey } = getAllAdminSessionsApi();
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
    refetchInterval: 30_000,
  });

  const { api: terminateApi } = terminateAdminSessionApi();
  const { mutateAsync: terminateSession, isLoading: isTerminating } =
    useMutation(terminateApi, {
      onSuccess: (result) => {
        refetch();
        if (result.isCurrentSession) {
          logoutAdmin(navigate);
        }
      },
    });

  const sessions = useMemo(() => data?.results ?? [], [data?.results]);

  const onlineSessions = useMemo(
    () => sessions.filter(isSessionOnline),
    [sessions]
  );

  /** One entry per admin who has at least one live session. */
  const onlineAdmins = useMemo(() => {
    const map = new Map<
      string,
      { user: AdminSessionUser | null; sessions: number; lastActiveAt: string }
    >();

    for (const session of onlineSessions) {
      const user = getSessionUser(session);
      const key = user?._id ?? session.sessionId;
      const existing = map.get(key);
      if (existing) {
        existing.sessions += 1;
        if (
          new Date(session.lastActiveAt).getTime() >
          new Date(existing.lastActiveAt).getTime()
        ) {
          existing.lastActiveAt = session.lastActiveAt;
        }
      } else {
        map.set(key, {
          user,
          sessions: 1,
          lastActiveAt: session.lastActiveAt,
        });
      }
    }
    return Array.from(map.values());
  }, [onlineSessions]);

  const filteredSessions = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return sessions;
    return sessions.filter((session) => {
      const user = getSessionUser(session);
      return `${user?.name ?? ""} ${user?.email ?? ""} ${session.deviceName} ${
        session.browser
      } ${session.locationLabel ?? ""} ${session.ipAddress ?? ""}`
        .toLowerCase()
        .includes(term);
    });
  }, [sessions, search]);

  const handleTerminate = async (session: AdminSession) => {
    // The session you are signed in with is never terminable from this screen.
    if (session.sessionId === currentSessionId) {
      toast.error("You cannot terminate the session you are signed in with");
      return;
    }

    const user = getSessionUser(session);
    const confirmed = await Swal.fire({
      ...dialogOptions(true),
      title: "Terminate session?",
      html: `End the session for <strong>${escapeHtml(
        user?.name ?? "this admin",
      )}</strong> on <strong>${escapeHtml(
        session.deviceName,
      )}</strong> (${escapeHtml(session.browser)})?`,
      confirmButtonText: "Terminate",
    });

    if (!confirmed.isConfirmed) return;

    toast.promise(terminateSession(session.sessionId), {
      loading: "Terminating session...",
      success: "Session terminated",
      error: "Failed to terminate session",
    });
  };

  const columns: AdminColumn<AdminSession>[] = [
    {
      key: "admin",
      label: "Admin",
      render: (session) => {
        const user = getSessionUser(session);
        const isCurrent = session.sessionId === currentSessionId;

        return (
          <div className="flex items-center gap-3">
            <UserAvatar name={user?.name} picture={user?.profilePicture} />
            <div className="min-w-0">
              <p className="truncate font-medium text-gray-900">
                {user?.name ?? "–"}
                {isCurrent ? (
                  <span className="font-normal text-gray-500"> (you)</span>
                ) : null}
              </p>
              <p className="truncate text-xs text-gray-500">
                {[roleMeta(user?.role).label, user?.email]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      width: "w-36",
      render: (session) => {
        const online = isSessionOnline(session);
        return (
          <div className="whitespace-nowrap">
            <span
              className={`inline-flex items-center gap-1.5 ${
                online ? "text-gray-900" : "text-gray-500"
              }`}
            >
              <span
                aria-hidden
                className={`size-1.5 rounded-full ${
                  online ? "bg-emerald-500" : "bg-gray-300"
                }`}
              />
              {online ? "Active now" : "Idle"}
            </span>
            <p className="text-xs text-gray-500">
              {formatRelative(session.lastActiveAt)}
            </p>
          </div>
        );
      },
    },
    {
      key: "device",
      label: "Device",
      width: "w-52",
      render: (session) => (
        <div className="min-w-0">
          <p className="truncate">{session.deviceName}</p>
          <p className="truncate text-xs text-gray-500">
            {session.browser} · {session.deviceType}
          </p>
        </div>
      ),
    },
    {
      key: "location",
      label: "Location",
      width: "w-44",
      render: (session) => (
        <div>
          <p>{session.locationLabel || "Unknown"}</p>
          <p className="text-xs text-gray-500 tabular-nums">
            {session.ipAddress || "–"}
          </p>
        </div>
      ),
    },
    {
      key: "loggedIn",
      label: "Logged in",
      width: "w-32",
      render: (session) => DateCell(session.createdAt),
    },
    {
      key: "activeFor",
      label: "Active for",
      width: "w-28",
      align: "right",
      render: (session) => (
        <span title="From login to last activity" className="whitespace-nowrap">
          {formatDuration(getActiveDuration(session))}
        </span>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-32",
      align: "right",
      render: (session) => {
        const isCurrent = session.sessionId === currentSessionId;
        return isCurrent ? (
          <span
            title="You cannot terminate the session you are signed in with"
            className="text-xs whitespace-nowrap text-gray-500"
          >
            This session
          </span>
        ) : (
          <Button
            size="sm"
            variant="danger-soft"
            onClick={() => handleTerminate(session)}
            disabled={isTerminating}
          >
            Terminate
          </Button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col md:h-full md:min-h-0">
      <AdminListHeader
        title="Admin sessions"
        count={sessions.length}
        countLabel="sessions"
        matchCount={filteredSessions.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search admin, device, IP"
        extra={
          <Button
            onClick={() => refetch()}
            disabled={isLoading}
            icon={
              <FiRefreshCw
                aria-hidden
                className={isFetching ? "animate-spin" : undefined}
              />
            }
          >
            Refresh
          </Button>
        }
      />

      {/* ------------------------------ who is online ------------------------------ */}
      <section
        aria-label="Active now"
        className="mb-4 flex shrink-0 flex-wrap items-center gap-x-8 gap-y-3 rounded-lg border border-line bg-surface px-4 py-3"
      >
        <div>
          <p className="text-sm text-gray-900">
            <span className="text-lg font-semibold tabular-nums">
              {onlineAdmins.length}
            </span>{" "}
            active now
          </p>
          <p className="text-xs text-gray-500">
            {onlineSessions.length} live session
            {onlineSessions.length === 1 ? "" : "s"} in the last 5 minutes
          </p>
        </div>
        {onlineAdmins.length ? (
          <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2">
            {onlineAdmins.map((entry, index) => (
              <li
                key={entry.user?._id ?? index}
                className="m-0 flex items-center gap-2"
              >
                <UserAvatar
                  name={entry.user?.name}
                  picture={entry.user?.profilePicture}
                  className="size-7 text-2xs"
                />
                <div>
                  <p className="text-[13px] leading-4 font-medium text-gray-900">
                    {entry.user?.name ?? "Unknown"}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.sessions} session{entry.sessions === 1 ? "" : "s"} ·{" "}
                    {formatRelative(entry.lastActiveAt)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {/* --------------------------------- table --------------------------------- */}
      {isLoading ? (
        <div className="rounded-lg border border-line bg-surface">
          <TableSkeleton rows={6} />
        </div>
      ) : isError ? (
        <div className="rounded-lg border border-line bg-surface">
          <ErrorState
            message="Sessions could not be loaded."
            onRetry={() => refetch()}
          />
        </div>
      ) : filteredSessions.length ? (
        <AdminDataTable
          columns={columns}
          rows={filteredSessions}
          rowKey={(session) => session.sessionId}
          minWidth="min-w-[1040px]"
        />
      ) : (
        <AdminListEmptyState
          title={
            search.trim() ? "No sessions match your search" : "No active sessions"
          }
          message={
            search.trim()
              ? "Try a different admin, device or IP."
              : "Admin logins will appear here with their device and location."
          }
        />
      )}
    </div>
  );
};

export default AdminSessionsOverview;
