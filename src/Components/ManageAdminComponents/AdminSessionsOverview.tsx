import { AdminSession, AdminSessionUser } from "@/Types/adminSessionTypes";
import { AWS_IMAGE_URL } from "@/environment/environment";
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
import {
  FiClock,
  FiLogOut,
  FiMapPin,
  FiMonitor,
  FiRefreshCw,
  FiShield,
  FiSmartphone,
  FiUsers,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  AdminColumn,
  AdminDataTable,
  AdminListEmptyState,
  AdminListHeader,
  DateCell,
} from "../ReusableComponents/AdminListPage";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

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

const avatarSrc = (user: AdminSessionUser | null) => {
  if (!user?.profilePicture) return "";
  return user.profilePicture.includes("http")
    ? user.profilePicture
    : `${AWS_IMAGE_URL}/${user.profilePicture}`;
};

const initials = (name?: string) =>
  (name ?? "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

const AdminSessionsOverview = () => {
  const navigate = useNavigate();
  const currentSessionId = getSessionIdFromToken(String(readCookie() || ""));
  const [search, setSearch] = useState("");

  const { api, getKey } = getAllAdminSessionsApi();
  const { data, isLoading, isFetching, refetch } = useQuery(getKey(), api, {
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
      title: "Terminate session?",
      html: `End the session for <strong>${
        user?.name ?? "this admin"
      }</strong> on <strong>${session.deviceName}</strong> (${
        session.browser
      })?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Terminate",
      confirmButtonColor: "#dc2626",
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
      width: "w-60",
      render: (session) => {
        const user = getSessionUser(session);
        const isCurrent = session.sessionId === currentSessionId;
        const src = avatarSrc(user);

        return (
          <div className="flex items-center gap-2.5">
            {src ? (
              <img
                src={src}
                alt={user?.name}
                className="size-9 shrink-0 rounded-full object-cover ring-2 ring-gray-100"
              />
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#8a1538]/10 text-[11px] font-bold text-[#8a1538]">
                {initials(user?.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-gray-800">
                {user?.name ?? "—"}
                {isCurrent ? (
                  <span className="rounded-full bg-[#8a1538]/10 px-1.5 py-0.5 text-[9px] font-bold text-[#8a1538]">
                    YOU
                  </span>
                ) : null}
              </p>
              <p className="truncate text-[11px] text-gray-500">
                {user?.email ?? "—"}
              </p>
              <p className="mt-0.5 text-[10px] text-gray-400 capitalize">
                {user?.role ?? "—"}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      width: "w-32",
      render: (session) => {
        const online = isSessionOnline(session);
        return (
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                online
                  ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                  : "bg-gray-100 text-gray-500 ring-gray-200"
              }`}
            >
              <span className="relative flex size-1.5">
                {online ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                ) : null}
                <span
                  className={`relative inline-flex size-1.5 rounded-full ${
                    online ? "bg-emerald-500" : "bg-gray-400"
                  }`}
                />
              </span>
              {online ? "Active now" : "Idle"}
            </span>
            <p className="mt-1 text-[10px] text-gray-400">
              {formatRelative(session.lastActiveAt)}
            </p>
          </div>
        );
      },
    },
    {
      key: "activeFor",
      label: "Active for",
      width: "w-28",
      render: (session) => (
        <div className="leading-tight">
          <p className="flex items-center gap-1 text-xs font-bold text-gray-800">
            <FiClock className="size-3 text-gray-400" />
            {formatDuration(getActiveDuration(session))}
          </p>
          <p className="text-[10px] text-gray-400">since login</p>
        </div>
      ),
    },
    {
      key: "device",
      label: "Device",
      width: "w-44",
      render: (session) => (
        <div className="flex items-center gap-2">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
            {session.deviceType?.toLowerCase() === "mobile" ? (
              <FiSmartphone className="size-3.5" />
            ) : (
              <FiMonitor className="size-3.5" />
            )}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-gray-800">
              {session.deviceName}
            </p>
            <p className="truncate text-[10px] text-gray-400">
              {session.browser} · {session.deviceType}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "location",
      label: "Location",
      width: "w-40",
      render: (session) => (
        <div className="leading-tight">
          <p className="flex items-center gap-1 text-xs text-gray-700">
            <FiMapPin className="size-3 shrink-0 text-gray-400" />
            {session.locationLabel || "Unknown"}
          </p>
          <p className="font-mono text-[10px] text-gray-400">
            {session.ipAddress || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "loggedIn",
      label: "Logged in",
      width: "w-28",
      render: (session) => DateCell(session.createdAt),
    },
    {
      key: "actions",
      label: "Actions",
      width: "w-28",
      align: "center",
      render: (session) => {
        const isCurrent = session.sessionId === currentSessionId;
        return isCurrent ? (
          <span
            title="You cannot terminate the session you are signed in with"
            className="inline-flex cursor-not-allowed items-center gap-1 rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-400"
          >
            <FiShield className="size-3" /> Protected
          </span>
        ) : (
          <button
            type="button"
            onClick={() => handleTerminate(session)}
            disabled={isTerminating}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1 text-[11px] font-semibold text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiLogOut className="size-3" /> Terminate
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex flex-col gap-3 pb-6">
      <AdminListHeader
        title="Admin Sessions"
        icon={<FiShield />}
        count={sessions.length}
        countLabel="sessions"
        matchCount={filteredSessions.length}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search admin, device, IP"
        extra={
          <button
            onClick={() => refetch()}
            disabled={isLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
          >
            <FiRefreshCw className={isFetching ? "animate-spin" : undefined} />
            Refresh
          </button>
        }
      />

      {/* ------------------------------ who is online ------------------------------ */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-4 xl:col-span-3">
          <div className="flex h-full flex-col justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-gray-500">
                Active right now
              </span>
              <FiUsers className="text-gray-300" />
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-3xl leading-none font-bold text-gray-900">
                {onlineAdmins.length}
              </span>
              <span className="relative flex size-2">
                {onlineAdmins.length ? (
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                ) : null}
                <span
                  className={`relative inline-flex size-2 rounded-full ${
                    onlineAdmins.length ? "bg-emerald-500" : "bg-gray-300"
                  }`}
                />
              </span>
            </div>
            <p className="mt-1 text-[10px] text-gray-400">
              {onlineSessions.length} live session
              {onlineSessions.length === 1 ? "" : "s"} · active in the last 5
              minutes
            </p>
          </div>
        </div>

        <div className="col-span-12 md:col-span-8 xl:col-span-9">
          <div className="h-full rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <p className="mb-2.5 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
              Who is active now
            </p>
            {onlineAdmins.length ? (
              <div className="flex flex-wrap gap-2">
                {onlineAdmins.map((entry, index) => {
                  const src = avatarSrc(entry.user);
                  return (
                    <div
                      key={entry.user?._id ?? index}
                      className="flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/60 py-1 pr-3 pl-1"
                    >
                      {src ? (
                        <img
                          src={src}
                          alt={entry.user?.name}
                          className="size-7 rounded-full object-cover"
                        />
                      ) : (
                        <span className="flex size-7 items-center justify-center rounded-full bg-white text-[10px] font-bold text-emerald-700">
                          {initials(entry.user?.name)}
                        </span>
                      )}
                      <div className="leading-tight">
                        <p className="text-[11px] font-semibold text-gray-800">
                          {entry.user?.name ?? "Unknown"}
                        </p>
                        <p className="text-[10px] text-emerald-700">
                          {entry.sessions} session
                          {entry.sessions === 1 ? "" : "s"} ·{" "}
                          {formatRelative(entry.lastActiveAt)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="py-2 text-xs text-gray-400 italic">
                Nobody has been active in the last 5 minutes.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* --------------------------------- table --------------------------------- */}
      {isLoading ? (
        <SpinnerLoader />
      ) : filteredSessions.length ? (
        <AdminDataTable
          columns={columns}
          rows={filteredSessions}
          rowKey={(session) => session.sessionId}
          minWidth="min-w-[1040px]"
        />
      ) : (
        <AdminListEmptyState
          icon={<FiShield />}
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
