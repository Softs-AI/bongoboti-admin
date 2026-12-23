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
import { useState } from "react";
import {
  Badge,
  Button,
  CellMain,
  DataTable,
  DateRangeField,
  EmptyState,
  ErrorState,
  FilterBar,
  FilterSelect,
  PageHeader,
  Panel,
  Skeleton,
  StatStrip,
  TableSkeleton,
  Tabs,
  Tone,
  formatNumber,
  formatDayTime,
} from "@/Components/ui";

type View = "log" | "terms";

const PAGE_SIZE = 30;
const TOP_LIMIT = 15;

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
  const [view, setView] = useState<View>("log");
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

  const topMax = Math.max(...topQueries.map((item) => item.count), 1);
  const noResultRate = totals?.totalSearches
    ? Math.round((totals.noResultSearches / totals.totalSearches) * 100)
    : 0;

  const showTerm = (changes: Record<string, string>) => {
    pushFilters(changes);
    setView("log");
  };
  const figure = (value?: number) =>
    isSummaryLoading ? (
      <Skeleton className="my-1.5 h-4 w-16" />
    ) : value === undefined ? (
      "–"
    ) : (
      formatNumber(value)
    );

  const hasFilters = Boolean(search || from || to || hasResults !== "all");
  return (
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="Search queries"
        description="Every term customers typed into product search, with how often and what it found."
        actions={
          <Button
            icon={
              <FiRefreshCw
                aria-hidden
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
        className="mb-3"
        items={[
          {
            key: "total",
            label: "Total searches",
            value: figure(totals?.totalSearches),
            hint: from || to ? "In selected range" : "All time",
          },
          {
            key: "unique",
            label: "Unique terms",
            value: figure(totals?.uniqueTerms),
            hint: "Distinct search words",
          },
          {
            key: "none",
            label: "Searches with no result",
            value: figure(totals?.noResultSearches),
            hint: `${noResultRate}% of all searches`,
          },
          {
            key: "sessions",
            label: "Searching sessions",
            value: figure(totals?.uniqueSessions),
            hint: "Unique visitors",
          },
        ]}
      />

      <Tabs
        label="View"
        value={view}
        onChange={setView}
        options={[
          { value: "log", label: "All searches" },
          { value: "terms", label: "Top terms" },
        ]}
        className="mb-3"
      />

      <FilterBar
        search={{
          placeholder: "Search term",
          value: search,
          onSubmit: (value) => pushFilters({ search: value }),
          className: "w-full sm:w-56",
        }}
        onClear={hasFilters ? clearFilters : undefined}
      >
        <DateRangeField
          filter
          clearable
          size="sm"
          aria-label="Date range"
          placeholder="Any date"
          className="min-w-40 flex-1 sm:flex-none"
          value={{ from, to }}
          onChange={({ from, to }) => pushFilters({ from, to })}
        />
        <FilterSelect
          value={hasResults === "all" ? "" : hasResults}
          allLabel="All outcomes"
          options={[
            { value: "true", label: "With results" },
            { value: "false", label: "No results" },
          ]}
          onChange={(value) => pushFilters({ hasResults: value || "all" })}
          className="flex-1 sm:flex-none"
        />
      </FilterBar>

      {view === "log" ? (
        <DataTable
          fill
          label="Searches"
          rows={rows}
          rowKey={(row) => row._id}
          minWidth={820}
          loading={isListLoading}
          fetching={isListFetching}
          error={isListError ? "Searches could not be loaded." : undefined}
          onRetry={() => refetchList()}
          columns={[
            {
              key: "query",
              header: "Search term",
              cell: (row) => (
                <CellMain
                  title={row.query}
                  meta={`${row.device ?? "Unknown device"}, ${row.source ?? "Direct"}`}
                />
              ),
            },
            {
              key: "outcome",
              header: "Outcome",
              cell: (row) => (
                <Badge dot tone={MATCH_TONES[row.matchType] ?? "danger"}>
                  {MATCH_LABELS[row.matchType] ?? "No result"}
                </Badge>
              ),
            },
            {
              key: "results",
              header: "Results",
              align: "right",
              cell: (row) => formatNumber(row.resultCount),
            },
            {
              key: "customer",
              header: "Customer",
              cell: (row) => (
                <div className="max-w-52">
                  <p className="truncate">{row.userId?.name ?? "Guest"}</p>
                  <p
                    className="truncate text-xs text-gray-500"
                    title={row.userId?.mobileNumber ?? row.sessionId}
                  >
                    {row.userId?.mobileNumber ?? row.sessionId ?? "–"}
                  </p>
                </div>
              ),
            },
            {
              key: "time",
              header: "Time",
              className: "whitespace-nowrap",
              cell: (row) => (
                <>
                  {formatDayTime(row.createdAt)}
                  <span className="block text-xs text-gray-500">
                    {getRelativeTime(row.createdAt)}
                  </span>
                </>
              ),
            },
          ]}
          empty={
            <EmptyState
              title={hasFilters ? "No matching searches" : "No searches yet"}
              message={
                hasFilters
                  ? "Try a different term or clear the filters."
                  : "Customer searches appear here as soon as the storefront records them."
              }
            />
          }
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: totalCount,
            onPageChange: (value) => pushFilters({ page: value }),
          }}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2">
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
              <ol className="m-0 list-none divide-y divide-line">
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
                    onClick={() => showTerm({ search: item.query })}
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
              <ol className="m-0 list-none divide-y divide-line">
                {noResultQueries.map((item, index) => (
                  <TermRow
                    key={item.normalizedQuery}
                    rank={index + 1}
                    term={item.query}
                    count={item.count}
                    detail={`Last searched ${getRelativeTime(item.lastSearchedAt)}`}
                    onClick={() =>
                      showTerm({ search: item.query, hasResults: "false" })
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
      )}
    </div>
  );
};

/** Clicking a term opens the log filtered to it. */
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
      className="flex w-full items-center gap-3 px-5 py-2.5 text-left transition-colors duration-150 hover:bg-gray-50 focus-visible:-outline-offset-2"
    >
      <span className="w-5 shrink-0 text-xs text-gray-500 tabular-nums">
        {rank}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-ui font-medium text-gray-900">
          {term}
        </span>
        <span className="block truncate text-xs text-gray-500">{detail}</span>
        {share !== undefined ? (
          <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-gray-100">
            <span
              className="block h-full rounded-full bg-chart-1"
              style={{ width: `${Math.max(share, 4)}%` }}
            />
          </span>
        ) : null}
      </span>
      <span className="shrink-0 text-ui font-medium text-gray-900 tabular-nums">
        {formatNumber(count)}
      </span>
    </button>
  </li>
);

export default SearchQueriesOverview;
