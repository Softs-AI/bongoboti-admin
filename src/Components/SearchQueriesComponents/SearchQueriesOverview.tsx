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
import { FiRefreshCw } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  StatStrip,
  TableSkeleton,
  Toolbar,
  Tone,
} from "@/Components/ui";
import {
  AdminListFooter,
  AdminTable,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import {
  SearchField,
  SelectField,
} from "../ReusableComponents/FilterControls/FilterControls";

const PAGE_SIZE = 30;
const TOP_LIMIT = 15;

const formatDateTime = (value?: string) => {
  if (!value) return "–";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "–";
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

const MATCH_TONES: Record<string, Tone> = {
  exact: "success",
  suggestion: "warning",
  none: "danger",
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
    isError: isSummaryError,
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
    isError: isListError,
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

  const hasFilters = Boolean(search || from || to || hasResults !== "all");
  const dateClass =
    "h-8 rounded-md border border-gray-300 bg-white px-2 text-sm text-gray-900 transition-colors outline-none hover:border-gray-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15";

  return (
    <div className="flex flex-col pb-6">
      <PageHeader
        title="Search queries"
        description="Every term customers typed into product search, with how often and what it found."
        actions={
          <Button
            icon={
              <FiRefreshCw
                className={
                  isSummaryFetching || isListFetching ? "animate-spin" : ""
                }
              />
            }
            onClick={() => {
              refetchSummary();
              refetchList();
            }}
          >
            Refresh
          </Button>
        }
      />

      <StatStrip
        className="mb-4"
        items={[
          {
            key: "total",
            label: "Total searches",
            value: (totals?.totalSearches ?? 0).toLocaleString(),
            hint: from || to ? "In selected range" : "All time",
          },
          {
            key: "unique",
            label: "Unique terms",
            value: (totals?.uniqueTerms ?? 0).toLocaleString(),
            hint: "Distinct search words",
          },
          {
            key: "none",
            label: "Searches with no result",
            value: (totals?.noResultSearches ?? 0).toLocaleString(),
            hint: `${noResultRate}% of all searches`,
          },
          {
            key: "sessions",
            label: "Searching sessions",
            value: (totals?.uniqueSessions ?? 0).toLocaleString(),
            hint: "Unique visitors",
          },
        ]}
      />

      <Toolbar>
        <SearchField
          placeholder="Search term"
          value={search}
          onSubmit={(value) => pushFilters({ search: value })}
          className="w-full sm:w-56"
        />
        <label className="flex items-center gap-1.5 text-sm text-gray-600">
          From
          <input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(event) => pushFilters({ from: event.target.value })}
            className={dateClass}
          />
        </label>
        <label className="flex items-center gap-1.5 text-sm text-gray-600">
          To
          <input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(event) => pushFilters({ to: event.target.value })}
            className={dateClass}
          />
        </label>
        <SelectField
          value={hasResults === "all" ? "" : hasResults}
          allLabel="All outcomes"
          options={[
            { value: "true", label: "With results" },
            { value: "false", label: "No results" },
          ]}
          onChange={(value) => pushFilters({ hasResults: value || "all" })}
        />
        {hasFilters ? (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        ) : null}
      </Toolbar>

      <div className="mb-4 grid items-start gap-4 lg:grid-cols-2">
        <Panel
          title="Most searched terms"
          description="Ranked by number of searches"
          flush
        >
          {isSummaryLoading ? (
            <TableSkeleton rows={6} />
          ) : isSummaryError ? (
            <ErrorState onRetry={() => refetchSummary()} />
          ) : topQueries.length ? (
            <ol className="m-0 list-none p-0 divide-y divide-line">
              {topQueries.map((item, index) => (
                <TermRow
                  key={item.normalizedQuery}
                  rank={index + 1}
                  term={item.query}
                  count={item.count}
                  share={(item.count / topMax) * 100}
                  detail={[
                    `${item.avgResultCount ?? 0} results on average`,
                    item.noResultCount ? `${item.noResultCount} empty` : "",
                    getRelativeTime(item.lastSearchedAt),
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  onClick={() => pushFilters({ search: item.query })}
                />
              ))}
            </ol>
          ) : (
            <EmptyState title="No searches in this range" />
          )}
        </Panel>

        <Panel
          title="Searches with no results"
          description="Demand you are not stocking or not naming right"
          flush
        >
          {isSummaryLoading ? (
            <TableSkeleton rows={6} />
          ) : isSummaryError ? (
            <ErrorState onRetry={() => refetchSummary()} />
          ) : noResultQueries.length ? (
            <ol className="m-0 list-none p-0 divide-y divide-line">
              {noResultQueries.map((item, index) => (
                <TermRow
                  key={item.normalizedQuery}
                  rank={index + 1}
                  term={item.query}
                  count={item.count}
                  detail={`Last searched ${getRelativeTime(item.lastSearchedAt)}`}
                  onClick={() =>
                    pushFilters({ search: item.query, hasResults: "false" })
                  }
                />
              ))}
            </ol>
          ) : (
            <EmptyState
              title="Nothing missing"
              message="Every search in this range returned products."
            />
          )}
        </Panel>
      </div>

      <Panel title="Recent searches" description="Newest first" flush>
        {isListLoading ? (
          <TableSkeleton />
        ) : isListError ? (
          <ErrorState onRetry={() => refetchList()} />
        ) : rows.length ? (
          <div className="max-h-[70dvh] overflow-auto rounded-b-lg">
            <AdminTable minWidth="min-w-[820px]">
              <thead>
                <tr>
                  <th className={`${adminTh} w-12`}>#</th>
                  <th className={adminTh}>Search term</th>
                  <th className={adminThRight}>Results</th>
                  <th className={adminTh}>Outcome</th>
                  <th className={adminTh}>Customer</th>
                  <th className={adminTh}>Time</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr key={row._id} className={adminRowClass()}>
                    <td className={`${adminTd} text-xs text-gray-500`}>
                      {startIndex + index + 1}
                    </td>
                    <td className={adminTd}>
                      <p className="font-medium text-gray-900">{row.query}</p>
                      <p className="text-xs text-gray-500">
                        {row.device ?? "Unknown device"}, {row.source ?? "Direct"}
                      </p>
                    </td>
                    <td className={adminTdRight}>
                      {row.resultCount.toLocaleString()}
                    </td>
                    <td className={adminTd}>
                      <Badge tone={MATCH_TONES[row.matchType] ?? "danger"}>
                        {MATCH_LABELS[row.matchType] ?? "No result"}
                      </Badge>
                    </td>
                    <td className={adminTd}>
                      <p>{row.userId?.name ?? "Guest"}</p>
                      <p
                        className="max-w-[200px] truncate text-xs text-gray-500"
                        title={row.userId?.mobileNumber ?? row.sessionId}
                      >
                        {row.userId?.mobileNumber ?? row.sessionId ?? "–"}
                      </p>
                    </td>
                    <td className={`${adminTd} whitespace-nowrap`}>
                      {formatDateTime(row.createdAt)}
                      <p className="text-xs text-gray-500">
                        {getRelativeTime(row.createdAt)}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </AdminTable>
          </div>
        ) : (
          <EmptyState
            title={hasFilters ? "No matching searches" : "No searches yet"}
            message={
              hasFilters
                ? "Try a different term or clear the filters."
                : "Customer searches appear here as soon as the storefront records them."
            }
          />
        )}
      </Panel>

      <AdminListFooter
        totalCount={totalCount}
        page={page}
        pageSize={PAGE_SIZE}
        totalPages={Math.ceil(totalCount / PAGE_SIZE)}
        emptyLabel="No searches"
        onPageChange={(value) => pushFilters({ page: value })}
      />
    </div>
  );
};

/** Clicking a term filters the log below to it. */
const TermRow = ({
  rank,
  term,
  detail,
  count,
  share,
  onClick,
}: {
  rank: number;
  term: string;
  detail: string;
  count: number;
  share?: number;
  onClick: () => void;
}) => (
  <li className="m-0">
    <button
      type="button"
      onClick={onClick}
      title={`Show searches for ${term}`}
      className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
    >
      <span className="w-5 shrink-0 text-xs text-gray-500 tabular-nums">
        {rank}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-gray-900">
          {term}
        </span>
        <span className="block truncate text-xs text-gray-500">{detail}</span>
        {share !== undefined ? (
          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-gray-100">
            <span
              className="block h-full rounded-full bg-brand-600"
              style={{ width: `${Math.max(share, 4)}%` }}
            />
          </span>
        ) : null}
      </span>
      <span className="shrink-0 text-sm font-medium text-gray-900 tabular-nums">
        {count.toLocaleString()}
      </span>
    </button>
  </li>
);

export default SearchQueriesOverview;
