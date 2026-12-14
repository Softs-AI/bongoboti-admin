import { ROUTES } from "@/Routes";
import {
  getSearchQueriesListApi,
  getSearchQuerySummaryApi,
} from "@/services/searchQueryServices";
import {
  NoResultSearchQuery,
  SearchQueryRow,
  TopSearchQuery,
} from "@/Types/searchQueryTypes";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiClock,
  FiRefreshCw,
  FiSearch,
  FiTrendingUp,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

const PAGE_SIZE = 30;
const TOP_LIMIT = 15;

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getRelativeTime = (value?: string) => {
  if (!value) return "";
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

const MATCH_STYLES: Record<string, string> = {
  exact: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  suggestion: "bg-amber-50 text-amber-700 ring-amber-200",
  none: "bg-rose-50 text-rose-700 ring-rose-200",
};

const MATCH_LABELS: Record<string, string> = {
  exact: "Matched",
  suggestion: "Suggested",
  none: "No result",
};

const SearchQueriesOverview = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const page = Number(searchParams.get("page") ?? 1) || 1;
  const search = searchParams.get("search") ?? "";
  const from = searchParams.get("from") ?? "";
  const to = searchParams.get("to") ?? "";
  const hasResults = searchParams.get("hasResults") ?? "all";

  // Keeps the text box responsive while the URL stays the single source of
  // truth for what is actually being fetched.
  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const pushFilters = (changes: Record<string, string | number>) => {
    navigate(
      ROUTES.SEARCH_QUERIES({
        page: 1,
        search,
        from,
        to,
        hasResults,
        ...changes,
      }),
    );
  };

  const clearFilters = () => navigate(ROUTES.SEARCH_QUERIES({ page: 1 }));

  const { api: summaryApi, getKey: summaryKey } = getSearchQuerySummaryApi({
    from: from || undefined,
    to: to || undefined,
    limit: TOP_LIMIT,
  });
  const {
    data: summaryData,
    isLoading: isSummaryLoading,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useQuery(summaryKey(), summaryApi, { refetchOnWindowFocus: false });

  const { api: listApi, getKey: listKey } = getSearchQueriesListApi({
    search: search || undefined,
    from: from || undefined,
    to: to || undefined,
    hasResults,
    page,
    size: PAGE_SIZE,
  });
  const {
    data: listData,
    isLoading: isListLoading,
    isFetching: isListFetching,
    refetch: refetchList,
  } = useQuery(listKey(), listApi, { refetchOnWindowFocus: false });

  const totals = summaryData?.result?.totals;
  const topQueries: TopSearchQuery[] = summaryData?.result?.topQueries ?? [];
  const noResultQueries: NoResultSearchQuery[] =
    summaryData?.result?.noResultQueries ?? [];
  const rows: SearchQueryRow[] = listData?.results ?? [];
  const totalCount = listData?.totalCount ?? 0;
  const startIndex = (page - 1) * PAGE_SIZE;

  const topMax = Math.max(...topQueries.map((item) => item.count), 1);
  const noResultRate = totals?.totalSearches
    ? Math.round((totals.noResultSearches / totals.totalSearches) * 100)
    : 0;

  const activeFilters = [
    search ? { key: "search", label: "Term", value: search } : null,
    from ? { key: "from", label: "From", value: from } : null,
    to ? { key: "to", label: "To", value: to } : null,
    hasResults !== "all"
      ? {
          key: "hasResults",
          label: "Outcome",
          value: hasResults === "true" ? "With results" : "No results",
        }
      : null,
  ].filter(Boolean) as { key: string; label: string; value: string }[];

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition outline-none hover:border-[#8a1538]/50 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">
            Search Queries
          </h1>
          <p className="text-xs text-gray-500">
            Every term customers typed into product search, with how often and
            what it found.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            refetchSummary();
            refetchList();
          }}
          className="flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition hover:border-[#8a1538]/50"
        >
          <FiRefreshCw
            className={
              isSummaryFetching || isListFetching ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* -------------------------------- counts -------------------------------- */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          icon={<FiSearch />}
          label="Total searches"
          value={totals?.totalSearches ?? 0}
          hint={from || to ? "in selected range" : "all time"}
          tone="bg-[#8a1538]/10 text-[#8a1538]"
        />
        <StatTile
          icon={<FiTrendingUp />}
          label="Unique terms"
          value={totals?.uniqueTerms ?? 0}
          hint="distinct search words"
          tone="bg-sky-50 text-sky-600"
        />
        <StatTile
          icon={<FiAlertCircle />}
          label="No result searches"
          value={totals?.noResultSearches ?? 0}
          hint={`${noResultRate}% of all searches`}
          tone="bg-rose-50 text-rose-600"
        />
        <StatTile
          icon={<FiUsers />}
          label="Searching sessions"
          value={totals?.uniqueSessions ?? 0}
          hint="unique visitors"
          tone="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* -------------------------------- filters ------------------------------- */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="grid gap-2 md:grid-cols-4">
          <form
            className="relative"
            onSubmit={(event) => {
              event.preventDefault();
              pushFilters({ search: searchInput.trim() });
            }}
          >
            <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-xs text-gray-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Filter by term"
              className={`${inputClass} pl-8`}
            />
          </form>
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => pushFilters({ from: event.target.value })}
            className={inputClass}
          />
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => pushFilters({ to: event.target.value })}
            className={inputClass}
          />
          <select
            value={hasResults}
            onChange={(event) =>
              pushFilters({ hasResults: event.target.value })
            }
            className={`${inputClass} cursor-pointer`}
          >
            <option value="all">All searches</option>
            <option value="true">With results</option>
            <option value="false">No results</option>
          </select>
        </div>

        {activeFilters.length ? (
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {activeFilters.map((filter) => (
              <FilterChip
                key={filter.key}
                label={filter.label}
                value={filter.value}
                onRemove={() =>
                  pushFilters({
                    [filter.key]: filter.key === "hasResults" ? "all" : "",
                  })
                }
              />
            ))}
            <button
              type="button"
              onClick={clearFilters}
              className="cursor-pointer text-[11px] font-medium text-gray-500 underline underline-offset-2 hover:text-[#8a1538]"
            >
              Clear all
            </button>
          </div>
        ) : null}
      </div>

      {/* ------------------------ top terms + zero results ---------------------- */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <PanelHeader
            title="Most searched terms"
            subtitle="Ranked by number of searches"
            icon={<FiTrendingUp />}
          />
          {isSummaryLoading ? (
            <SpinnerLoader />
          ) : topQueries.length ? (
            <ul className="divide-y divide-gray-100">
              {topQueries.map((item, index) => (
                <li
                  key={item.normalizedQuery}
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <span className="w-5 shrink-0 text-[11px] font-semibold text-gray-400">
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => pushFilters({ search: item.query })}
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <p className="truncate text-xs font-semibold text-gray-800">
                      {item.query}
                    </p>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <span
                        className="block h-full rounded-full bg-[#8a1538]"
                        style={{
                          width: `${Math.max((item.count / topMax) * 100, 4)}%`,
                        }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-gray-400">
                      avg {item.avgResultCount ?? 0} results
                      {item.noResultCount
                        ? ` · ${item.noResultCount} empty`
                        : ""}
                      {` · ${getRelativeTime(item.lastSearchedAt)}`}
                    </p>
                  </button>
                  <span className="shrink-0 rounded-full bg-[#8a1538]/10 px-2.5 py-1 text-[11px] font-semibold text-[#8a1538]">
                    {item.count.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyPanel message="No searches recorded for this range yet." />
          )}
        </div>

        <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
          <PanelHeader
            title="Searches with no results"
            subtitle="Demand you are not stocking or not naming right"
            icon={<FiAlertCircle />}
          />
          {isSummaryLoading ? (
            <SpinnerLoader />
          ) : noResultQueries.length ? (
            <ul className="divide-y divide-gray-100">
              {noResultQueries.map((item, index) => (
                <li
                  key={item.normalizedQuery}
                  className="flex items-center gap-3 px-3 py-2.5"
                >
                  <span className="w-5 shrink-0 text-[11px] font-semibold text-gray-400">
                    {index + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      pushFilters({ search: item.query, hasResults: "false" })
                    }
                    className="min-w-0 flex-1 cursor-pointer text-left"
                  >
                    <p className="truncate text-xs font-semibold text-gray-800">
                      {item.query}
                    </p>
                    <p className="mt-0.5 text-[11px] text-gray-400">
                      last searched {getRelativeTime(item.lastSearchedAt)}
                    </p>
                  </button>
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-600">
                    {item.count.toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyPanel message="Every search in this range returned products." />
          )}
        </div>
      </div>

      {/* ------------------------------ raw log --------------------------------- */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <PanelHeader
          title="Recent searches"
          subtitle={
            totalCount
              ? `Showing ${startIndex + 1}-${Math.min(
                  page * PAGE_SIZE,
                  totalCount,
                )} out of ${totalCount.toLocaleString()}`
              : "Newest first"
          }
          icon={<FiClock />}
        />
        {isListLoading ? (
          <SpinnerLoader />
        ) : rows.length ? (
          <div className="max-h-[60vh] overflow-auto">
            <table className="w-full min-w-[820px] border-collapse">
              <thead className="sticky top-0 z-10 bg-[#f2e5e8]/95 backdrop-blur">
                <tr className="border-b border-[#8a1538]/20">
                  <th className="w-14 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    No
                  </th>
                  <th className="px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Search term
                  </th>
                  <th className="w-28 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Results
                  </th>
                  <th className="w-32 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Outcome
                  </th>
                  <th className="w-48 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Customer
                  </th>
                  <th className="w-44 px-3 py-3 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row, index) => (
                  <tr
                    key={row._id}
                    className={`transition-colors hover:bg-[#8a1538]/[0.07] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
                    }`}
                  >
                    <td className="px-3 py-3 text-xs font-medium text-gray-400">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-xs font-semibold text-gray-800">
                        {row.query}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {row.device ?? "Unknown"} · {row.source ?? "Direct"}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-xs font-medium text-gray-700">
                      {row.resultCount.toLocaleString()}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset ${
                          MATCH_STYLES[row.matchType] ?? MATCH_STYLES.none
                        }`}
                      >
                        {MATCH_LABELS[row.matchType] ?? "No result"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <p className="truncate text-xs font-medium text-gray-700">
                        {row.userId?.name ?? "Guest"}
                      </p>
                      <p className="truncate text-[11px] text-gray-400">
                        {row.userId?.mobileNumber ?? row.sessionId ?? "—"}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="text-xs font-medium text-gray-700">
                        {formatDateTime(row.createdAt)}
                      </p>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-gray-400">
                        <FiClock /> {getRelativeTime(row.createdAt)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyPanel
            message={
              activeFilters.length
                ? "No searches match the selected filters."
                : "Customer searches will appear here as soon as the storefront records them."
            }
          />
        )}
      </div>

      {totalCount > PAGE_SIZE ? (
        <div className="flex justify-end">
          <CustomPagination
            currentPage={page}
            totalPages={Math.ceil(totalCount / PAGE_SIZE)}
            handlePageChange={(value: number) =>
              navigate(
                ROUTES.SEARCH_QUERIES({
                  page: value,
                  search,
                  from,
                  to,
                  hasResults,
                }),
              )
            }
          />
        </div>
      ) : null}
    </div>
  );
};

const StatTile = ({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  tone: string;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
    <div className="flex items-center gap-2">
      <span
        className={`flex size-8 items-center justify-center rounded-lg text-sm ${tone}`}
      >
        {icon}
      </span>
      <p className="text-[10px] font-semibold tracking-wider text-gray-400 uppercase">
        {label}
      </p>
    </div>
    <p className="mt-2 text-xl font-bold text-gray-900">
      {value.toLocaleString()}
    </p>
    <p className="text-[11px] text-gray-400">{hint}</p>
  </div>
);

const PanelHeader = ({
  title,
  subtitle,
  icon,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
}) => (
  <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2.5">
    <span className="flex size-7 items-center justify-center rounded-lg bg-[#8a1538]/10 text-xs text-[#8a1538]">
      {icon}
    </span>
    <div>
      <p className="text-xs font-semibold text-gray-800">{title}</p>
      <p className="text-[11px] text-gray-400">{subtitle}</p>
    </div>
  </div>
);

const EmptyPanel = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
      <FiSearch />
    </span>
    <p className="max-w-xs text-xs text-gray-500">{message}</p>
  </div>
);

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

export default SearchQueriesOverview;
