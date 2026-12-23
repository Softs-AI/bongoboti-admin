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
import { useEffect, useState } from "react";
import { FiRefreshCw, FiSearch } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Button,
  EmptyState,
  ErrorState,
  PageHeader,
  Panel,
  Skeleton,
  StatStrip,
  TableSkeleton,
  Toolbar,
} from "@/Components/ui";
import { AdminListFooter } from "../ReusableComponents/AdminTable/AdminTable";
import { SelectField } from "../ReusableComponents/FilterControls/FilterControls";
import { getFieldClass } from "../ReusableComponents/formFieldStyles";

const PAGE_SIZE = 20;
const TOP_LIMIT = 10;

const LANGUAGE_LABELS: Record<string, string> = {
  bn: "Bangla",
  en: "English",
  mixed: "Mixed",
  unknown: "Unknown",
};

const STATUS_LABELS: Record<string, string> = {
  completed: "Answered",
  refused: "Declined",
  error: "Failed",
  aborted: "Left mid-reply",
};

export const formatChatDateTime = (value?: string) => {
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

  const [searchInput, setSearchInput] = useState(filters.search);
  useEffect(() => setSearchInput(filters.search), [filters.search]);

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
  const startIndex = (page - 1) * PAGE_SIZE;

  const percentOf = (part?: number) =>
    totals?.totalSessions
      ? `${Math.round(((part ?? 0) / totals.totalSessions) * 100)}% of conversations`
      : "—";

  const hasActiveFilters =
    Boolean(filters.search || filters.from || filters.to) ||
    [
      filters.customerType,
      filters.hasProducts,
      filters.hasErrors,
      filters.language,
    ].some((value) => value !== "all");

  const fieldClass = getFieldClass(
    false,
    "not-[textarea]:h-8 px-2.5 sm:w-auto",
  );

  return (
    <div>
      <PageHeader
        title="Bongobotika chats"
        count={
          listData
            ? `${totalCount.toLocaleString()} conversation${totalCount === 1 ? "" : "s"}`
            : undefined
        }
        description="What customers asked in “Ask anything”, what Bongobotika searched for, and which products it showed."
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

      {/* -------------------------------- counts -------------------------------- */}
      <StatStrip
        className="mb-4"
        items={[
          {
            key: "conversations",
            label: "Conversations",
            value: (totals?.totalSessions ?? 0).toLocaleString(),
            hint: `${(totals?.uniqueVisitors ?? 0).toLocaleString()} visitors`,
          },
          {
            key: "messages",
            label: "Messages",
            value: (totals?.totalTurns ?? 0).toLocaleString(),
            hint: `${totals?.averageTurns ?? 0} per conversation`,
          },
          {
            key: "signed-in",
            label: "Signed in",
            value: (totals?.registeredSessions ?? 0).toLocaleString(),
            hint: percentOf(totals?.registeredSessions),
          },
          {
            key: "products",
            label: "Showed products",
            value: (totals?.sessionsWithProducts ?? 0).toLocaleString(),
            hint: percentOf(totals?.sessionsWithProducts),
          },
          {
            key: "errors",
            label: "Had errors",
            value: (totals?.sessionsWithErrors ?? 0).toLocaleString(),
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

      {/* ------------------------------- research ------------------------------- */}
      <div className="mb-6 grid gap-4 lg:grid-cols-3">
        <Panel
          title="What Bongobotika searched for"
          description="Click a keyword to filter the list"
        >
          {isSummaryLoading ? (
            <ListSkeleton />
          ) : (
            <BarList
              items={summary?.topSearches ?? []}
              emptyText="No searches yet"
              onSelect={(label) => pushFilters({ search: label })}
            />
          )}
        </Panel>
        <Panel
          title="Products shown most"
          description="Cards Bongobotika recommended"
        >
          {isSummaryLoading ? (
            <ListSkeleton />
          ) : (
            <ProductList items={summary?.topProducts ?? []} />
          )}
        </Panel>
        <Panel
          title="Languages and outcomes"
          description="Conversations by language, messages by result"
        >
          {isSummaryLoading ? (
            <ListSkeleton />
          ) : (
            <>
              <BarList
                items={(summary?.languages ?? []).map((item) => ({
                  ...item,
                  label: LANGUAGE_LABELS[item.label] ?? item.label,
                }))}
                emptyText="No conversations yet"
              />
              <div className="my-4 border-t border-line" />
              <BarList
                items={(summary?.statuses ?? []).map((item) => ({
                  ...item,
                  label: STATUS_LABELS[item.label] ?? item.label,
                }))}
                emptyText="No messages yet"
              />
            </>
          )}
        </Panel>
      </div>

      {/* -------------------------------- filters ------------------------------- */}
      <Toolbar>
        <form
          role="search"
          className="relative w-full sm:w-80"
          onSubmit={(event) => {
            event.preventDefault();
            pushFilters({ search: searchInput.trim() });
          }}
        >
          <FiSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-gray-400"
          />
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search messages, products or session ID"
            aria-label="Search messages, products or session ID"
            className={getFieldClass(false, "not-[textarea]:h-8 pr-3 pl-8")}
          />
        </form>
        <div className="flex w-full items-center gap-1.5 text-xs text-gray-500 sm:w-auto">
          <input
            type="date"
            aria-label="From date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => pushFilters({ from: event.target.value })}
            className={fieldClass}
          />
          to
          <input
            type="date"
            aria-label="To date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => pushFilters({ to: event.target.value })}
            className={fieldClass}
          />
        </div>
        <SelectField
          allLabel="All customers"
          value={filters.customerType === "all" ? "" : filters.customerType}
          options={[
            { value: "registered", label: "Signed in" },
            { value: "guest", label: "Guests" },
          ]}
          onChange={(value) => pushFilters({ customerType: value || "all" })}
        />
        <SelectField
          allLabel="Any products"
          value={filters.hasProducts === "all" ? "" : filters.hasProducts}
          options={[
            { value: "true", label: "Showed products" },
            { value: "false", label: "No products shown" },
          ]}
          onChange={(value) => pushFilters({ hasProducts: value || "all" })}
        />
        <SelectField
          allLabel="All languages"
          value={filters.language === "all" ? "" : filters.language}
          options={[
            { value: "bn", label: "Bangla" },
            { value: "en", label: "English" },
            { value: "mixed", label: "Mixed" },
          ]}
          onChange={(value) => pushFilters({ language: value || "all" })}
        />
        <label className="flex h-8 cursor-pointer items-center gap-2 px-1 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={filters.hasErrors === "true"}
            onChange={(event) =>
              pushFilters({ hasErrors: event.target.checked ? "true" : "all" })
            }
            className="size-4 accent-brand-600"
          />
          Only with errors
        </label>
        {hasActiveFilters ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(ROUTES.BONGOBOTIKA_CHATS({ page: 1 }))}
          >
            Clear filters
          </Button>
        ) : null}
      </Toolbar>

      {/* --------------------------------- list --------------------------------- */}
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        {isListLoading ? (
          <TableSkeleton rows={6} />
        ) : isListError ? (
          <ErrorState
            message="Conversations could not be loaded."
            onRetry={() => refetchList()}
          />
        ) : rows.length ? (
          <ul
            className={`m-0 list-none divide-y divide-line transition-opacity ${isListFetching ? "opacity-60" : ""}`}
          >
            {rows.map((row, index) => (
              <li key={row._id} className="m-0">
                <Link
                  to={ROUTES.BONGOBOTIKA_CHAT_DETAILS(row.sessionId)}
                  title={`Conversation ${startIndex + index + 1}`}
                  className="grid gap-x-6 gap-y-1.5 px-4 py-3 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2 md:grid-cols-[minmax(0,1fr)_11rem_10rem_9.5rem]"
                >
                  <span className="min-w-0">
                    <span className="line-clamp-2 text-sm font-medium text-gray-900">
                      {row.firstMessage || "No message text"}
                    </span>
                    {row.turnCount > 1 && row.lastMessage ? (
                      <span className="mt-0.5 line-clamp-1 text-[13px] text-gray-500">
                        Latest: {row.lastMessage}
                      </span>
                    ) : null}
                    {row.language || row.device ? (
                      <span className="mt-0.5 block text-xs text-gray-500">
                        {[
                          row.language
                            ? (LANGUAGE_LABELS[row.language] ?? row.language)
                            : "",
                          row.device,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    ) : null}
                  </span>
                  <span className="min-w-0 text-[13px]">
                    {row.user ? (
                      <>
                        <span className="block truncate text-gray-900">
                          {row.user.name || "Customer"}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                          {row.user.mobileNumber || row.user.email || ""}
                        </span>
                      </>
                    ) : (
                      <span className="text-gray-500">Guest</span>
                    )}
                  </span>
                  <span className="text-xs text-gray-500">
                    <span className="block text-[13px] text-gray-700">
                      {row.turnCount} message{row.turnCount === 1 ? "" : "s"}
                    </span>
                    {row.productsShownCount} product
                    {row.productsShownCount === 1 ? "" : "s"} shown
                    {row.errorCount ? (
                      <span className="block font-medium text-red-700">
                        {row.errorCount} error{row.errorCount === 1 ? "" : "s"}
                      </span>
                    ) : null}
                  </span>
                  <span className="text-xs text-gray-500 tabular-nums md:text-right">
                    {formatChatDateTime(row.lastMessageAt)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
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
        )}
      </div>

      {totalCount > PAGE_SIZE ? (
        <AdminListFooter
          totalCount={totalCount}
          page={page}
          pageSize={PAGE_SIZE}
          totalPages={Math.ceil(totalCount / PAGE_SIZE)}
          onPageChange={(value) =>
            navigate(ROUTES.BONGOBOTIKA_CHATS({ ...filters, page: value }))
          }
        />
      ) : null}
    </div>
  );
};

const ListSkeleton = () => (
  <div role="status" aria-label="Loading" className="space-y-3">
    {[0, 1, 2, 3].map((key) => (
      <Skeleton key={key} className="h-5 w-full" />
    ))}
  </div>
);

/** Horizontal bars; clicking a row filters the list by it when `onSelect` is given. */
const BarList = ({
  items,
  emptyText,
  onSelect,
}: {
  items: BongobotikaChatLabelCount[];
  emptyText: string;
  onSelect?: (label: string) => void;
}) => {
  if (!items.length)
    return <p className="py-2 text-sm text-gray-500">{emptyText}</p>;

  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5">
      {items.map((item) => {
        const body = (
          <>
            <span className="flex justify-between gap-3 text-[13px] text-gray-700">
              <span className="truncate">{item.label}</span>
              <span className="text-gray-900 tabular-nums">{item.count}</span>
            </span>
            <span className="mt-1 block h-1 rounded-full bg-gray-100">
              <span
                className="block h-1 rounded-full bg-brand-600"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </span>
          </>
        );
        return (
          <li key={item.label} className="m-0">
            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(item.label)}
                className="block w-full rounded text-left hover:underline"
              >
                {body}
              </button>
            ) : (
              body
            )}
          </li>
        );
      })}
    </ul>
  );
};

const ProductList = ({ items }: { items: BongobotikaChatTopProduct[] }) => {
  if (!items.length)
    return <p className="py-2 text-sm text-gray-500">No products shown yet</p>;

  return (
    <ol className="m-0 flex list-none flex-col gap-2.5">
      {items.map((item, index) => (
        <li key={item.slug || index} className="m-0 flex items-start gap-2">
          <span className="w-5 shrink-0 text-xs leading-5 text-gray-500 tabular-nums">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] text-gray-900">
              {item.name || item.slug}
            </p>
            <p className="truncate text-xs text-gray-500">
              {[item.code, item.brand].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="text-[13px] text-gray-900 tabular-nums">
            {item.count}
          </span>
        </li>
      ))}
    </ol>
  );
};

export default BongobotikaChatsOverview;
