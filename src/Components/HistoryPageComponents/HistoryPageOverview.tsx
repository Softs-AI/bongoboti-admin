import { ROUTES } from "@/Routes";
import { getAdminHistoryListApi } from "@/services/historyPageServices";
import { getAdminListApi } from "@/services/manageAdminServices";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { HistoryDetails } from "@/Types/historyTypes";
import { useQuery } from "@tanstack/react-query";
import { FiCalendar, FiClock, FiFilter, FiUser, FiX } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
import HistoryDescription from "./HistoryDescription";
import { formatDateTime } from "./historyDescriptionUtils";

const PAGE_SIZE = 20;

const ACTION_TITLES = [
  "Log In",
  "Added New Product",
  "Update Product",
  "Delete Product",
  "Order Status Update",
  "Delivery Address Update",
  "Delivery Charge Update",
  "Blocked",
  "Unblocked",
  "IP Unblocked",
];

const AVATAR_COLORS = [
  "bg-amber-100 text-amber-700",
  "bg-sky-100 text-sky-700",
  "bg-emerald-100 text-emerald-700",
  "bg-violet-100 text-violet-700",
  "bg-rose-100 text-rose-700",
  "bg-teal-100 text-teal-700",
];

/** Colour-codes an action badge by what the action actually does. */
const getActionStyle = (title: string) => {
  const value = title?.toLowerCase() ?? "";
  if (value.includes("delete") || value.includes("remove"))
    return "bg-rose-50 text-rose-700 ring-rose-200";
  if (value.includes("unblock"))
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (value.includes("block")) return "bg-rose-50 text-rose-700 ring-rose-200";
  if (value.includes("add") || value.includes("new") || value.includes("create"))
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  if (value.includes("log in") || value.includes("login"))
    return "bg-sky-50 text-sky-700 ring-sky-200";
  if (
    value.includes("update") ||
    value.includes("edit") ||
    value.includes("change")
  )
    return "bg-amber-50 text-amber-700 ring-amber-200";
  return "bg-gray-100 text-gray-700 ring-gray-200";
};

const getInitials = (name?: string) =>
  (name ?? "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

const getAvatarColor = (name?: string) => {
  const seed = (name ?? "")
    .split("")
    .reduce((total, char) => total + char.charCodeAt(0), 0);
  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
};

const getRelativeTime = (value: string) => {
  const diffInSeconds = (Date.now() - new Date(value).getTime()) / 1000;
  if (Number.isNaN(diffInSeconds)) return "";
  if (diffInSeconds < 60) return "just now";
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "minute"],
    [3600, "hour"],
    [86400, "day"],
    [604800, "week"],
    [2592000, "month"],
    [31536000, "year"],
  ];
  const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  let matched: [number, Intl.RelativeTimeFormatUnit] = units[0];
  for (const unit of units) {
    if (diffInSeconds >= unit[0]) matched = unit;
  }
  return formatter.format(-Math.floor(diffInSeconds / matched[0]), matched[1]);
};

const HistoryPageOverview = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const page = searchParams.get("page") ?? 1;
  const title = searchParams.get("title") || "";
  const userId = searchParams.get("userId") || "";
  const date = searchParams.get("date") || "";

  const { api: adminApi, getKey: adminKey } = getAdminListApi();
  const { data: users } = useQuery(adminKey(), adminApi, {
    refetchOnWindowFocus: false,
  });

  const { api, getKey } = getAdminHistoryListApi({
    page: page.toString() ?? "1",
    title: title ?? undefined,
    userId: userId ?? undefined,
    date: date ?? undefined,
  });
  const { data, isLoading, isFetching } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.HISTORY({
        page: type === "page" ? value : "1",
        title: type === "title" ? value : title,
        userId: type === "userId" ? value : userId,
        date: type === "date" ? value : date,
      })
    );
  };

  const clearFilters = () => navigate(ROUTES.HISTORY({ page: "1" }));

  const maxDate = new Date();
  maxDate.setHours(maxDate.getHours() + 6);

  const activeFilterCount = [title, userId, date].filter(Boolean).length;
  const selectedUser = users?.results?.find(
    (user: AdminSingleUserDetails) => user._id === userId
  );
  const histories: HistoryDetails[] = data?.results ?? [];
  const total = data?.total ?? 0;
  const startIndex = (Number(page) - 1) * PAGE_SIZE;

  const selectClass =
    "w-full cursor-pointer appearance-none rounded-lg border border-gray-200 bg-white py-2 pr-8 pl-9 text-xs font-medium text-gray-700 shadow-sm transition outline-none hover:border-[#8a1538]/50 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

  return (
    <div className="flex h-full flex-col gap-4">
      {/* header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            Activity History
          </h1>
          <p className="text-xs text-gray-500">
            Track every action performed by your admin team.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isFetching && !isLoading ? (
            <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-200 border-t-[#8a1538]" />
          ) : null}
          <span className="rounded-full bg-[#8a1538]/10 px-3 py-1 text-xs font-semibold text-[#8a1538]">
            {total.toLocaleString()} records
          </span>
        </div>
      </div>

      {/* filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full sm:w-52">
            <label className="mb-1 block text-[11px] font-medium text-gray-500">
              Admin
            </label>
            <div className="relative">
              <FiUser className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-gray-400" />
              <select
                name="userId"
                className={selectClass}
                onChange={(event) => handleFilter(event.target.value, "userId")}
                value={userId}
              >
                <option value="">All admins</option>
                {users?.results?.map((option: AdminSingleUserDetails) => (
                  <option key={option._id} value={option._id}>
                    {option.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-gray-400">
                ▼
              </span>
            </div>
          </div>

          <div className="w-full sm:w-56">
            <label className="mb-1 block text-[11px] font-medium text-gray-500">
              Action
            </label>
            <div className="relative">
              <FiFilter className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-gray-400" />
              <select
                name="title"
                className={selectClass}
                onChange={(event) => handleFilter(event.target.value, "title")}
                value={title}
              >
                <option value="">All actions</option>
                {ACTION_TITLES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[10px] text-gray-400">
                ▼
              </span>
            </div>
          </div>

          <div className="w-full sm:w-48">
            <label className="mb-1 block text-[11px] font-medium text-gray-500">
              Date
            </label>
            <div className="relative">
              <FiCalendar className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-gray-400" />
              <input
                type="date"
                value={date}
                onChange={(event) => handleFilter(event.target.value, "date")}
                max={maxDate.toISOString().substring(0, 10)}
                className="w-full cursor-pointer rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-9 text-xs font-medium text-gray-700 shadow-sm transition outline-none hover:border-[#8a1538]/50 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
              />
            </div>
          </div>

          {activeFilterCount ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <FiX /> Clear ({activeFilterCount})
            </button>
          ) : null}
        </div>

        {activeFilterCount ? (
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3">
            {selectedUser ? (
              <FilterChip
                label="Admin"
                value={selectedUser.name}
                onRemove={() => handleFilter("", "userId")}
              />
            ) : null}
            {title ? (
              <FilterChip
                label="Action"
                value={title}
                onRemove={() => handleFilter("", "title")}
              />
            ) : null}
            {date ? (
              <FilterChip
                label="Date"
                value={date}
                onRemove={() => handleFilter("", "date")}
              />
            ) : null}
          </div>
        ) : null}
      </div>

      {/* list */}
      <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isLoading ? (
          <SpinnerLoader />
        ) : histories.length ? (
          <div className="h-[64vh] overflow-auto">
            <table className="w-full min-w-[900px] border-collapse">
              <thead className="sticky top-0 z-10 bg-[#f2e5e8]/95 backdrop-blur">
                <tr className="border-b border-[#8a1538]/20">
                  <th className="w-14 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    No
                  </th>
                  <th className="w-56 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Admin
                  </th>
                  <th className="w-44 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Action
                  </th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Details
                  </th>
                  <th className="w-44 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {histories.map((history, index) => (
                  <tr
                    key={history._id ?? index}
                    className={`align-top transition-colors hover:bg-[#8a1538]/[0.07] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
                    }`}
                  >
                    <td className="px-3 py-3 text-xs font-medium text-gray-400">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${getAvatarColor(
                            history.userDetails?.name
                          )}`}
                        >
                          {getInitials(history.userDetails?.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-gray-800">
                            {history.userDetails?.name || "Unknown user"}
                          </p>
                          <p className="truncate text-[11px] text-gray-500 capitalize">
                            {history.userDetails?.role || "—"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${getActionStyle(
                          history.title
                        )}`}
                      >
                        {history.title || "—"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <HistoryDescription descriptions={history.descriptions} />
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-xs font-medium text-gray-700">
                        {formatDateTime(history.createdAt)}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-gray-400">
                        <FiClock /> {getRelativeTime(history.createdAt)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex h-[64vh] flex-col items-center justify-center gap-2 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-2xl text-gray-400">
              <FiFilter />
            </span>
            <p className="text-sm font-semibold text-gray-700">
              No history found
            </p>
            <p className="max-w-xs text-xs text-gray-500">
              {activeFilterCount
                ? "No activity matches the selected filters. Try widening your search."
                : "Admin activity will appear here as soon as actions are performed."}
            </p>
            {activeFilterCount ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-1 cursor-pointer rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-medium text-white transition hover:opacity-90"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        )}
      </div>

      {/* footer */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-gray-500">
          {total
            ? `Showing ${startIndex + 1}-${Math.min(
                Number(page) * PAGE_SIZE,
                total
              )} out of ${total.toLocaleString()}`
            : ""}
        </span>
        {total > PAGE_SIZE ? (
          <CustomPagination
            currentPage={Number(page)}
            totalPages={Math.ceil(total / PAGE_SIZE)}
            handlePageChange={(value: number) =>
              handleFilter(value.toString(), "page")
            }
          />
        ) : null}
      </div>
    </div>
  );
};

const FilterChip = ({
  label,
  value,
  onRemove,
}: {
  label: string;
  value: string;
  onRemove: () => void;
}) => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8a1538]/10 py-1 pr-1.5 pl-2.5 text-[11px] font-medium text-[#8a1538]">
    <span className="text-[#8a1538]/70">{label}:</span>
    {value}
    <button
      type="button"
      onClick={onRemove}
      className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full transition hover:bg-[#8a1538]/20"
      aria-label={`Remove ${label} filter`}
    >
      <FiX className="text-[10px]" />
    </button>
  </span>
);

export default HistoryPageOverview;
