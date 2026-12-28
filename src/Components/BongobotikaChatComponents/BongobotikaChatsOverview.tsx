import { ROUTES } from "@/Routes";
import {
  getBongobotikaChatListApi,
  getBongobotikaChatSummaryApi,
} from "@/services/bongobotikaChatServices";
import {
  BongobotikaChatLabelCount,
  BongobotikaChatSessionRow,
  BongobotikaChatTopProduct,
} from "@/Types/bongobotikaChatTypes";
import { useQuery } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { FiRefreshCw } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Button,
  CellMain,
  Checkbox,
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
  Tabs,
  formatNumber,
} from "@/Components/ui";
import { RankedBars } from "@/Components/ui/charts";
import { formatChatDateTime, LANGUAGE_LABELS } from "./chatFormat";

type View = "list" | "insights";

const PAGE_SIZE = 20;
const TOP_LIMIT = 10;

const STATUS_LABELS: Record<string, string> = {
  completed: "Answered",
  refused: "Declined",
  error: "Failed",
  aborted: "Left mid-reply",
};

const BongobotikaChatsOverview = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const page = Number(searchParams.get("page") ?? 1) || 1;
  const filters = {
    search: searchParams.get("search") ?? "",
    from: searchParams.get("from") ?? "",
    to: searchParams.get("to") ?? "",
    customerType: searchParams.get("customerType") ?? "all",
    hasProducts: searchParams.get("hasProducts") ?? "all",
    hasErrors: searchParams.get("hasErrors") ?? "all",
    language: searchParams.get("language") ?? "all",
  };

  const [view, setView] = useState<View>("list");

  const pushFilters = (changes: Partial<typeof filters>) =>
    navigate(ROUTES.BONGOBOTIKA_CHATS({ ...filters, ...changes, page: 1 }));

  // "all" and "" mean no filter; the services drop both.
  const { api: summaryApi, getKey: summaryKey } = getBongobotikaChatSummaryApi({
    ...filters,
    limit: TOP_LIMIT,
  });
  const {
    data: summaryData,
    isLoading: isSummaryLoading,
    isError: isSummaryError,
    isFetching: isSummaryFetching,
    refetch: refetchSummary,
  } = useQuery(summaryKey(), summaryApi, { refetchOnWindowFocus: false });

  const { api: listApi, getKey: listKey } = getBongobotikaChatListApi({
    ...filters,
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

  const summary = summaryData?.result;
  const totals = summary?.totals;
  const rows: BongobotikaChatSessionRow[] = listData?.results ?? [];
  const totalCount = listData?.totalCount ?? 0;

  const percentOf = (part?: number) =>
    totals?.totalSessions
      ? `${Math.round(((part ?? 0) / totals.totalSessions) * 100)}% of conversations`
      : "–";

  const hasActiveFilters =
    Boolean(filters.search || filters.from || filters.to) ||
    [
      filters.customerType,
      filters.hasProducts,
      filters.hasErrors,
      filters.language,
    ].some((value) => value !== "all");

  const figure = (value?: number) =>
    isSummaryLoading ? (
      <Skeleton className="my-1.5 h-4 w-14" />
    ) : value === undefined ? (
      "–"
    ) : (
      formatNumber(value)
    );

  return (
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="Bongobotika chats"
        count={listData ? totalCount : undefined}
        description="What customers asked, and which products Bongobotika showed them."
        actions={
          <Button
            onClick={() => {
              refetchSummary();
              refetchList();
            }}
            icon={
              <FiRefreshCw
                aria-hidden
                className={
                  isSummaryFetching || isListFetching ? "animate-spin" : ""
                }
              />
            }
          >
            Refresh
          </Button>
        }
      />

      <StatStrip
        className="mb-3"
        items={[
          {
            key: "conversations",
            label: "Conversations",
            value: figure(totals?.totalSessions),
            hint: `${formatNumber(totals?.uniqueVisitors)} visitors`,
          },
          {
            key: "messages",
            label: "Messages",
            value: figure(totals?.totalTurns),
            hint: `${totals?.averageTurns ?? 0} per conversation`,
          },
          {
            key: "signed-in",
            label: "Signed in",
            value: figure(totals?.registeredSessions),
            hint: percentOf(totals?.registeredSessions),
          },
          {
            key: "products",
            label: "Showed products",
            value: figure(totals?.sessionsWithProducts),
            hint: percentOf(totals?.sessionsWithProducts),
          },
          {
            key: "errors",
            label: "Had errors",
            value: figure(totals?.sessionsWithErrors),
            hint: percentOf(totals?.sessionsWithErrors),
          },
          {
            key: "latency",
            label: "Average reply time",
            value: totals?.averageLatencyMs
              ? `${(totals.averageLatencyMs / 1000).toFixed(1)}s`
              : "–",
            hint: "Answered messages",
          },
        ]}
      />

      <Tabs
        label="View"
        value={view}
        onChange={setView}
        options={[
          { value: "list", label: "Conversations" },
          { value: "insights", label: "Insights" },
        ]}
        className="mb-3"
      />

      <FilterBar
        search={{
          value: filters.search,
          onSubmit: (search) => pushFilters({ search }),
          placeholder: "Search messages, products or session ID",
          className: "w-full sm:w-80",
        }}
        onClear={
          hasActiveFilters
            ? () => navigate(ROUTES.BONGOBOTIKA_CHATS({ page: 1 }))
            : undefined
        }
      >
        <DateRangeField
          filter
          clearable
          size="sm"
          aria-label="Date range"
          placeholder="Any date"
          className="min-w-40 flex-1 sm:flex-none"
          value={{ from: filters.from, to: filters.to }}
          onChange={({ from, to }) => pushFilters({ from, to })}
        />
        <FilterSelect
          allLabel="All customers"
          value={filters.customerType === "all" ? "" : filters.customerType}
          options={[
            { value: "registered", label: "Signed in" },
            { value: "guest", label: "Guests" },
          ]}
          onChange={(value) => pushFilters({ customerType: value || "all" })}
        />
        <FilterSelect
          allLabel="Any products"
          value={filters.hasProducts === "all" ? "" : filters.hasProducts}
          options={[
            { value: "true", label: "Showed products" },
            { value: "false", label: "No products shown" },
          ]}
          onChange={(value) => pushFilters({ hasProducts: value || "all" })}
        />
        <FilterSelect
          allLabel="All languages"
          value={filters.language === "all" ? "" : filters.language}
          options={[
            { value: "bn", label: "Bangla" },
            { value: "en", label: "English" },
            { value: "mixed", label: "Mixed" },
          ]}
          onChange={(value) => pushFilters({ language: value || "all" })}
        />
        <Checkbox
          label={<span className="text-ui">Only with errors</span>}
          className="px-1"
          checked={filters.hasErrors === "true"}
          onChange={(event) =>
            pushFilters({ hasErrors: event.target.checked ? "true" : "all" })
          }
        />
      </FilterBar>

      {view === "list" ? (
        <DataTable
          fill
          label="Conversations"
          rows={rows}
          rowKey={(row) => row._id}
          minWidth={900}
          loading={isListLoading}
          fetching={isListFetching}
          error={isListError ? "Conversations could not be loaded." : undefined}
          onRetry={() => refetchList()}
          onRowClick={(row) =>
            navigate(ROUTES.BONGOBOTIKA_CHAT_DETAILS(row.sessionId))
          }
          columns={[
            {
              key: "message",
              header: "First message",
              wideOnPhone: true,
              cell: (row) => (
                <CellMain
                  className="max-w-md"
                  title={row.firstMessage || "No message text"}
                  to={ROUTES.BONGOBOTIKA_CHAT_DETAILS(row.sessionId)}
                  meta={
                    row.turnCount > 1 && row.lastMessage
                      ? `Latest: ${row.lastMessage}`
                      : undefined
                  }
                />
              ),
            },
            {
              key: "customer",
              header: "Customer",
              cell: (row) =>
                row.user ? (
                  <CellMain
                    className="max-w-48"
                    title={row.user.name || "Customer"}
                    meta={row.user.mobileNumber || row.user.email}
                  />
                ) : (
                  <span className="text-gray-500">Guest</span>
                ),
            },
            {
              key: "language",
              header: "Language",
              className: "whitespace-nowrap",
              cell: (row) => (
                <>
                  {row.language
                    ? (LANGUAGE_LABELS[row.language] ?? row.language)
                    : "–"}
                  {row.device ? (
                    <span className="block text-xs text-gray-500">
                      {row.device}
                    </span>
                  ) : null}
                </>
              ),
            },
            {
              key: "messages",
              header: "Messages",
              align: "right",
              cell: (row) => (
                <>
                  {formatNumber(row.turnCount)}
                  {row.errorCount ? (
                    <span className="block text-xs font-medium whitespace-nowrap text-red-700">
                      {formatNumber(row.errorCount)} error
                      {row.errorCount === 1 ? "" : "s"}
                    </span>
                  ) : null}
                </>
              ),
            },
            {
              key: "products",
              header: "Products shown",
              align: "right",
              cell: (row) => formatNumber(row.productsShownCount),
            },
            {
              key: "last",
              header: "Last active",
              className: "whitespace-nowrap",
              cell: (row) => formatChatDateTime(row.lastMessageAt),
            },
          ]}
          empty={
            <EmptyState
              title={
                hasActiveFilters
                  ? "No conversations match"
                  : "No conversations yet"
              }
              message={
                hasActiveFilters
                  ? "Try a wider date range or fewer filters."
                  : "Chats appear here once customers use “Ask anything”."
              }
            />
          }
          pagination={{
            page,
            pageSize: PAGE_SIZE,
            total: totalCount,
            onPageChange: (value) =>
              navigate(ROUTES.BONGOBOTIKA_CHATS({ ...filters, page: value })),
          }}
        />
      ) : isSummaryError ? (
        <ErrorState
          message="Insights could not be loaded."
          onRetry={() => refetchSummary()}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-2 xl:grid-cols-3">
          <Insight
            title="What Bongobotika searched for"
            description="Choose a keyword to see its conversations"
            loading={isSummaryLoading}
          >
            <KeywordList
              items={summary?.topSearches ?? []}
              onSelect={(search) => {
                pushFilters({ search });
                setView("list");
              }}
            />
          </Insight>
          <Insight
            title="Products shown most"
            description="Cards Bongobotika recommended"
            loading={isSummaryLoading}
          >
            <ProductList items={summary?.topProducts ?? []} />
          </Insight>
          <Insight
            title="Languages and outcomes"
            description="Conversations by language, messages by result"
            loading={isSummaryLoading}
          >
            <RankedBars
              label="Conversations by language"
              items={(summary?.languages ?? []).map(({ label, count }) => ({
                name: LANGUAGE_LABELS[label] ?? label,
                value: count,
              }))}
              empty="No conversations yet"
            />
            <div className="my-5 border-t border-line" />
            <RankedBars
              label="Messages by result"
              items={(summary?.statuses ?? []).map(({ label, count }) => ({
                name: STATUS_LABELS[label] ?? label,
                value: count,
              }))}
              empty="No messages yet"
            />
          </Insight>
        </div>
      )}
    </div>
  );
};

const Insight = ({
  title,
  description,
  loading,
  children,
}: {
  title: string;
  description: string;
  loading: boolean;
  children: ReactNode;
}) => (
  <Panel title={title} description={description}>
    {loading ? (
      <div role="status" aria-label="Loading" className="space-y-3">
        {[0, 1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-5 w-full" />
        ))}
      </div>
    ) : (
      children
    )}
  </Panel>
);

/** Search keywords with bars for scale; choosing one filters the list. */
const KeywordList = ({
  items,
  onSelect,
}: {
  items: BongobotikaChatLabelCount[];
  onSelect: (label: string) => void;
}) => {
  if (!items.length)
    return <p className="text-ui text-gray-500">No searches yet</p>;

  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="m-0 -mx-2 flex list-none flex-col">
      {items.map((item) => (
        <li key={item.label} className="m-0">
          <button
            type="button"
            onClick={() => onSelect(item.label)}
            className="block w-full rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-gray-50"
          >
            <span className="flex justify-between gap-3 text-ui text-gray-700">
              <span className="truncate" title={item.label}>
                {item.label}
              </span>
              <span className="font-medium text-gray-900 tabular-nums">
                {formatNumber(item.count)}
              </span>
            </span>
            <span className="mt-1 block h-1 overflow-hidden rounded-full bg-gray-100">
              <span
                className="block h-full rounded-full bg-chart-1"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
};

const ProductList = ({ items }: { items: BongobotikaChatTopProduct[] }) => {
  if (!items.length)
    return <p className="text-ui text-gray-500">No products shown yet</p>;

  return (
    <ol className="m-0 flex list-none flex-col gap-2.5">
      {items.map((item, index) => (
        <li key={item.slug || index} className="m-0 flex items-start gap-2">
          <span className="w-5 shrink-0 text-xs leading-5 text-gray-500 tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-ui text-gray-900">
              {item.name || item.slug}
            </p>
            <p className="truncate text-xs text-gray-500">
              {[item.code, item.brand].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="text-ui text-gray-900 tabular-nums">
            {formatNumber(item.count)}
          </span>
        </li>
      ))}
    </ol>
  );
};

export default BongobotikaChatsOverview;
