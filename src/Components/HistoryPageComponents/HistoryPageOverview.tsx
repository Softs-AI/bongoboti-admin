import { ROUTES } from "@/Routes";
import { getAdminHistoryListApi } from "@/services/historyPageServices";
import { getAdminListApi } from "@/services/manageAdminServices";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { HistoryDetails } from "@/Types/historyTypes";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import Avatar from "@/Components/Navbar/Avatar";
import {
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
  Toolbar,
} from "@/Components/ui";
import { AdminListFooter } from "../ReusableComponents/AdminTable/AdminTable";
import { SelectField } from "../ReusableComponents/FilterControls/FilterControls";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";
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

/** Removals and blocks are the entries worth spotting in the log. */
const isDestructiveAction = (title: string) => {
  const value = title?.toLowerCase() ?? "";
  if (value.includes("unblock")) return false;
  return ["delete", "remove", "block"].some((word) => value.includes(word));
};

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

type DayGroup = {
  label: string;
  /** `index` is the position on the page, for record numbers. */
  entries: { history: HistoryDetails; index: number }[];
};

/** Splits the page into runs of the same calendar day, in the given order. */
const groupByDay = (histories: HistoryDetails[]) => {
  const format = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const groups: DayGroup[] = [];
  histories.forEach((history, index) => {
    const label = format.format(new Date(history.createdAt));
    const last = groups[groups.length - 1];
    if (last?.label === label) last.entries.push({ history, index });
    else groups.push({ label, entries: [{ history, index }] });
  });
  return groups;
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
  const { data, isLoading, isError, isFetching, refetch } = useQuery(getKey(), api, {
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
  const histories: HistoryDetails[] = data?.results ?? [];
  const total = data?.total ?? 0;
  const startIndex = (Number(page) - 1) * PAGE_SIZE;

  const days = groupByDay(histories);

  return (
    <div className="flex flex-col md:h-full md:min-h-0">
      <PageHeader
        title="History"
        count={isLoading ? undefined : `${total.toLocaleString()} records`}
        description="Every action taken by your admin team, newest first."
      />

      <Toolbar>
        <SelectField
          allLabel="All admins"
          value={userId}
          options={(users?.results ?? []).map(
            (option: AdminSingleUserDetails) => ({
              value: option._id,
              label: option.name,
            })
          )}
          onChange={(value) => handleFilter(value, "userId")}
          className="w-full sm:w-44"
        />
        <SelectField
          allLabel="All actions"
          value={title}
          options={ACTION_TITLES.map((option) => ({
            value: option,
            label: option,
          }))}
          onChange={(value) => handleFilter(value, "title")}
          className="w-full sm:w-52"
        />
        <input
          type="date"
          aria-label="Date"
          value={date}
          onChange={(event) => handleFilter(event.target.value, "date")}
          max={maxDate.toISOString().substring(0, 10)}
          className={getFieldClass(
            false,
            "not-[textarea]:h-8 px-2.5 sm:w-40"
          )}
        />
        {activeFilterCount ? (
          <Button size="sm" variant="ghost" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
        {isFetching && !isLoading ? (
          <span role="status" className="text-xs text-gray-500">
            Updating…
          </span>
        ) : null}
      </Toolbar>

      <div className="min-h-0 overflow-auto rounded-lg border border-line bg-surface">
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="History could not be loaded."
            onRetry={() => refetch()}
          />
        ) : histories.length ? (
          days.map((day) => (
            <section key={day.label} aria-label={day.label}>
              <h2 className="sticky top-0 z-10 border-b border-line bg-gray-50 px-4 py-2 text-xs font-medium text-gray-700">
                {day.label}
              </h2>
              <ol className="m-0 list-none divide-y divide-line border-b border-line">
                {day.entries.map(({ history, index }) => (
                  <li
                    key={history._id ?? index}
                    className="m-0 grid grid-cols-[6.5rem_minmax(0,1fr)] gap-x-3 px-4 py-3 md:grid-cols-[6.5rem_12rem_minmax(0,1fr)]"
                  >
                    <time
                      dateTime={history.createdAt}
                      title={`Record ${startIndex + index + 1}, ${formatDateTime(history.createdAt)}`}
                      className="pt-0.5 text-xs text-gray-500 tabular-nums"
                    >
                      {formatTime(history.createdAt)}
                      <span className="block">
                        {getRelativeTime(history.createdAt)}
                      </span>
                    </time>
                    <div className="flex min-w-0 items-start gap-2.5">
                      <Avatar
                        name={history.userDetails?.name}
                        className="size-7 text-2xs"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm leading-5 text-gray-900">
                          {history.userDetails?.name || "Unknown user"}
                        </p>
                        <p className="truncate text-xs text-gray-500 first-letter:uppercase">
                          {(history.userDetails?.role || "No role").replace(
                            "-",
                            " "
                          )}
                        </p>
                      </div>
                    </div>
                    <div className="col-start-2 mt-2 min-w-0 md:col-start-3 md:mt-0">
                      <p
                        className={`mb-1 text-sm font-medium ${
                          isDestructiveAction(history.title)
                            ? "text-red-700"
                            : "text-gray-900"
                        }`}
                      >
                        {history.title || "Untitled action"}
                      </p>
                      <HistoryDescription descriptions={history.descriptions} />
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))
        ) : (
          <EmptyState
            title="No history found"
            message={
              activeFilterCount
                ? "No activity matches these filters. Try fewer of them."
                : "Admin activity will appear here as soon as actions are performed."
            }
            action={
              activeFilterCount ? (
                <Button onClick={clearFilters}>Clear filters</Button>
              ) : undefined
            }
          />
        )}
      </div>

      {total ? (
        <AdminListFooter
          totalCount={total}
          page={Number(page)}
          pageSize={PAGE_SIZE}
          totalPages={Math.ceil(total / PAGE_SIZE)}
          onPageChange={(value) => handleFilter(value.toString(), "page")}
        />
      ) : null}
    </div>
  );
};

export default HistoryPageOverview;
