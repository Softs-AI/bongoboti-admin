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
import {
  FiAlertTriangle,
  FiClock,
  FiMessageSquare,
  FiPackage,
  FiRefreshCw,
  FiSearch,
  FiUserCheck,
  FiUsers,
  FiX,
} from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import CustomPagination from "../ReusableComponents/PaginationComponent/CustomPagination";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";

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

  const inputClass =
    "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-sm transition outline-none hover:border-[#8a1538]/50 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20";

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-gray-900">Bongobotika Chats</h1>
          <p className="text-xs text-gray-500">
            Every &ldquo;Ask anything&rdquo; conversation: what customers asked,
            what Bongobotika searched for, and which products it showed.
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        <StatTile
          icon={<FiMessageSquare />}
          label="Conversations"
          value={(totals?.totalSessions ?? 0).toLocaleString()}
          hint={`${(totals?.uniqueVisitors ?? 0).toLocaleString()} visitors`}
          tone="bg-[#8a1538]/10 text-[#8a1538]"
        />
        <StatTile
          icon={<FiUsers />}
          label="Messages"
          value={(totals?.totalTurns ?? 0).toLocaleString()}
          hint={`${totals?.averageTurns ?? 0} per conversation`}
          tone="bg-sky-50 text-sky-600"
        />
        <StatTile
          icon={<FiUserCheck />}
          label="Signed in"
          value={(totals?.registeredSessions ?? 0).toLocaleString()}
          hint={percentOf(totals?.registeredSessions)}
          tone="bg-emerald-50 text-emerald-600"
        />
        <StatTile
          icon={<FiPackage />}
          label="Showed products"
          value={(totals?.sessionsWithProducts ?? 0).toLocaleString()}
          hint={percentOf(totals?.sessionsWithProducts)}
          tone="bg-violet-50 text-violet-600"
        />
        <StatTile
          icon={<FiAlertTriangle />}
          label="Had errors"
          value={(totals?.sessionsWithErrors ?? 0).toLocaleString()}
          hint={percentOf(totals?.sessionsWithErrors)}
          tone="bg-rose-50 text-rose-600"
        />
        <StatTile
          icon={<FiClock />}
          label="Avg. reply time"
          value={
            totals?.averageLatencyMs
              ? `${(totals.averageLatencyMs / 1000).toFixed(1)}s`
              : "—"
          }
          hint="answered messages"
          tone="bg-amber-50 text-amber-600"
        />
      </div>

      {/* ------------------------------- research ------------------------------- */}
      <div className="grid gap-3 lg:grid-cols-3">
        <Panel
          title="What Bongobotika searched for"
          subtitle="Customer requests, as catalogue keywords"
          isLoading={isSummaryLoading}
        >
          <BarList
            items={summary?.topSearches ?? []}
            emptyText="No searches yet"
            onSelect={(label) => pushFilters({ search: label })}
          />
        </Panel>
        <Panel
          title="Products shown most"
          subtitle="Cards Bongobotika recommended"
          isLoading={isSummaryLoading}
        >
          <ProductList items={summary?.topProducts ?? []} />
        </Panel>
        <Panel
          title="Languages & outcomes"
          subtitle="Conversations by language; messages by result"
          isLoading={isSummaryLoading}
        >
          <BarList
            items={(summary?.languages ?? []).map((item) => ({
              ...item,
              label: LANGUAGE_LABELS[item.label] ?? item.label,
            }))}
            emptyText="No conversations yet"
          />
          <div className="my-3 border-t border-gray-100" />
          <BarList
            items={(summary?.statuses ?? []).map((item) => ({
              ...item,
              label: STATUS_LABELS[item.label] ?? item.label,
            }))}
            emptyText="No messages yet"
          />
        </Panel>
      </div>

      {/* -------------------------------- filters ------------------------------- */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="grid gap-2 md:grid-cols-3 xl:grid-cols-7">
          <form
            className="relative md:col-span-3 xl:col-span-2"
            onSubmit={(event) => {
              event.preventDefault();
              pushFilters({ search: searchInput.trim() });
            }}
          >
            <FiSearch className="absolute top-1/2 left-3 -translate-y-1/2 text-xs text-gray-400" />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search messages, products or session ID"
              className={`${inputClass} pl-8`}
            />
          </form>
          <input
            type="date"
            value={filters.from}
            max={filters.to || undefined}
            onChange={(event) => pushFilters({ from: event.target.value })}
            className={inputClass}
          />
          <input
            type="date"
            value={filters.to}
            min={filters.from || undefined}
            onChange={(event) => pushFilters({ to: event.target.value })}
            className={inputClass}
          />
          <select
            value={filters.customerType}
            onChange={(event) =>
              pushFilters({ customerType: event.target.value })
            }
            className={`${inputClass} cursor-pointer`}
          >
            <option value="all">All customers</option>
            <option value="registered">Signed in</option>
            <option value="guest">Guests</option>
          </select>
          <select
            value={filters.hasProducts}
            onChange={(event) =>
              pushFilters({ hasProducts: event.target.value })
            }
            className={`${inputClass} cursor-pointer`}
          >
            <option value="all">Any products</option>
            <option value="true">Showed products</option>
            <option value="false">No products shown</option>
          </select>
          <select
            value={filters.language}
            onChange={(event) => pushFilters({ language: event.target.value })}
            className={`${inputClass} cursor-pointer`}
          >
            <option value="all">All languages</option>
            <option value="bn">Bangla</option>
            <option value="en">English</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-xs text-gray-600">
            <input
              type="checkbox"
              checked={filters.hasErrors === "true"}
              onChange={(event) =>
                pushFilters({ hasErrors: event.target.checked ? "true" : "all" })
              }
              className="accent-[#8a1538]"
            />
            Only conversations with errors
          </label>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => navigate(ROUTES.BONGOBOTIKA_CHATS({ page: 1 }))}
              className="flex cursor-pointer items-center gap-1 text-xs font-medium text-[#8a1538] hover:underline"
            >
              <FiX /> Clear filters
            </button>
          ) : null}
          <span className="ml-auto text-xs text-gray-400">
            {totalCount.toLocaleString()} conversation
            {totalCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* --------------------------------- list --------------------------------- */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {isListLoading ? (
          <SpinnerLoader />
        ) : rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full table-fixed border-collapse">
              <thead className="sticky top-0 z-10 bg-[#f2e5e8]/95 backdrop-blur">
                <tr className="border-b border-[#8a1538]/20">
                  <Th className="w-10">#</Th>
                  <Th>Conversation</Th>
                  <Th className="hidden w-48 md:table-cell">Customer</Th>
                  <Th className="w-36">Activity</Th>
                  <Th className="w-32">Last message</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rows.map((row, index) => (
                  <tr
                    key={row._id}
                    onClick={() =>
                      navigate(ROUTES.BONGOBOTIKA_CHAT_DETAILS(row.sessionId))
                    }
                    className={`cursor-pointer align-top transition-colors hover:bg-[#8a1538]/[0.07] ${
                      index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
                    }`}
                  >
                    <td className="px-2 py-2.5 text-xs text-gray-400">
                      {startIndex + index + 1}
                    </td>
                    <td className="px-2 py-2.5">
                      <p className="line-clamp-2 text-xs font-medium text-gray-900">
                        {row.firstMessage || "—"}
                      </p>
                      {row.turnCount > 1 && row.lastMessage ? (
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-gray-500">
                          Latest: {row.lastMessage}
                        </p>
                      ) : null}
                      <div className="mt-1 flex flex-wrap gap-1">
                        {row.language ? (
                          <Chip>{LANGUAGE_LABELS[row.language] ?? row.language}</Chip>
                        ) : null}
                        {row.device ? <Chip>{row.device}</Chip> : null}
                      </div>
                    </td>
                    <td className="hidden px-2 py-2.5 text-xs md:table-cell">
                      {row.user ? (
                        <>
                          <p className="font-medium text-gray-900">
                            {row.user.name || "Customer"}
                          </p>
                          <p className="text-gray-500">
                            {row.user.mobileNumber || row.user.email || ""}
                          </p>
                        </>
                      ) : (
                        <p className="text-gray-400">Guest</p>
                      )}
                    </td>
                    <td className="px-2 py-2.5 text-xs text-gray-600">
                      <p>
                        {row.turnCount} message{row.turnCount === 1 ? "" : "s"}
                      </p>
                      <p className="text-gray-500">
                        {row.productsShownCount} product
                        {row.productsShownCount === 1 ? "" : "s"} shown
                      </p>
                      {row.errorCount ? (
                        <p className="text-rose-600">
                          {row.errorCount} error{row.errorCount === 1 ? "" : "s"}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-2 py-2.5 text-[11px] text-gray-500">
                      {formatChatDateTime(row.lastMessageAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-16 text-center text-sm text-gray-500">
            No conversations match these filters.
          </p>
        )}
      </div>

      {totalCount > PAGE_SIZE ? (
        <CustomPagination
          currentPage={page}
          totalPages={Math.ceil(totalCount / PAGE_SIZE)}
          handlePageChange={(value: number) =>
            navigate(ROUTES.BONGOBOTIKA_CHATS({ ...filters, page: value }))
          }
        />
      ) : null}
    </div>
  );
};

const Th = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <th
    className={`px-2 py-2.5 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase ${className}`}
  >
    {children}
  </th>
);

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
    {children}
  </span>
);

const StatTile = ({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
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
    <p className="mt-2 text-xl font-bold text-gray-900">{value}</p>
    <p className="text-[11px] text-gray-400">{hint}</p>
  </div>
);

const Panel = ({
  title,
  subtitle,
  isLoading,
  children,
}: {
  title: string;
  subtitle: string;
  isLoading: boolean;
  children: React.ReactNode;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
    <p className="text-sm font-semibold text-gray-900">{title}</p>
    <p className="mb-3 text-[11px] text-gray-400">{subtitle}</p>
    {isLoading ? <SpinnerLoader /> : children}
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
  if (!items.length) {
    return <p className="py-4 text-center text-xs text-gray-400">{emptyText}</p>;
  }
  const max = Math.max(...items.map((item) => item.count), 1);
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item) => (
        <li key={item.label}>
          <button
            type="button"
            disabled={!onSelect}
            onClick={() => onSelect?.(item.label)}
            className="w-full text-left enabled:cursor-pointer enabled:hover:opacity-80"
          >
            <div className="flex justify-between text-[11px] text-gray-700">
              <span className="truncate pr-2">{item.label}</span>
              <span className="font-semibold">{item.count}</span>
            </div>
            <div className="mt-0.5 h-1.5 rounded-full bg-gray-100">
              <div
                className="h-1.5 rounded-full bg-[#8a1538]"
                style={{ width: `${(item.count / max) * 100}%` }}
              />
            </div>
          </button>
        </li>
      ))}
    </ul>
  );
};

const ProductList = ({ items }: { items: BongobotikaChatTopProduct[] }) => {
  if (!items.length) {
    return (
      <p className="py-4 text-center text-xs text-gray-400">
        No products shown yet
      </p>
    );
  }
  return (
    <ol className="flex flex-col gap-2">
      {items.map((item, index) => (
        <li key={item.slug || index} className="flex items-start gap-2">
          <span className="w-4 text-[11px] font-semibold text-gray-400">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-medium text-gray-900">
              {item.name || item.slug}
            </p>
            <p className="text-[10px] text-gray-400">
              {[item.code, item.brand].filter(Boolean).join(" · ")}
            </p>
          </div>
          <span className="text-[11px] font-semibold text-gray-700">
            {item.count}×
          </span>
        </li>
      ))}
    </ol>
  );
};

export default BongobotikaChatsOverview;
