import { Avatar, Badge, EmptyState, ErrorState, FilterSelect, Pagination, SearchField, Skeleton, StatusBadge, Tabs } from "@/Components/ui";
import { listMessengerConversations, MESSENGER_KEY } from "@/services/messengerServices";
import { MessengerFilter, MessengerOnly } from "@/Types/messengerTypes";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { FiInbox } from "react-icons/fi";
import { timeAgo } from "../NotificationComponents/notificationUtils";
import { customerName } from "./messengerUtils";
import RestrictionNotice from "./RestrictionNotice";

const PAGE_SIZE = 30;

const EMPTY: Record<MessengerFilter, string> = {
  all: "No messages yet",
  human: "Nobody is waiting for a person",
  draft: "No order drafts",
};

const ONLY: { value: Exclude<MessengerOnly, "">; label: string }[] = [
  { value: "order_pending", label: "Order pending" },
  { value: "order_progress", label: "Order on its way" },
  { value: "order_likely", label: "About to order" },
  { value: "mine", label: "Given to me" },
  { value: "unassigned", label: "Waiting, given to nobody" },
  { value: "urgent", label: "Urgent" },
  { value: "unread", label: "Unread" },
];

const ConversationList = ({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) => {
  const [filter, setFilter] = useState<MessengerFilter>("all");
  const [only, setOnly] = useState<MessengerOnly>("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [MESSENGER_KEY, "list", { filter, only, search, page }],
    queryFn: () => listMessengerConversations({ filter, only, search, page }),
    keepPreviousData: true,
    refetchInterval: 30_000,
  });
  const rows = data?.results ?? [];

  return (
    <>
      {data?.restriction ? <RestrictionNotice restriction={data.restriction} /> : null}
      <div className="shrink-0 space-y-1 px-3 pt-3">
        <SearchField
          className="w-full"
          aria-label="Search conversations"
          placeholder="Search name or message"
          value={search}
          onSubmit={(value) => {
            setSearch(value.trim());
            setPage(1);
          }}
        />
        <FilterSelect
          className="mt-2 w-full"
          allLabel="All conversations"
          aria-label="Narrow the list"
          value={only}
          options={ONLY}
          onChange={(value) => {
            setOnly(value as MessengerOnly);
            setPage(1);
          }}
        />
        <Tabs
          label="Show conversations"
          value={filter}
          onChange={(value) => {
            setFilter(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: "All" },
            { value: "human", label: "Needs a person", count: data?.needsHumanCount || undefined },
            { value: "draft", label: "Drafts" },
          ]}
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {isLoading ? (
          <div className="space-y-3 p-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : isError ? (
          <ErrorState message="Conversations could not be loaded." onRetry={() => void refetch()} />
        ) : !rows.length ? (
          <EmptyState
            icon={<FiInbox />}
            title={search ? "Nothing matches that search" : only ? "No conversations here" : EMPTY[filter]}
            message={!search && !only && filter === "all" ? "Messages to your Facebook Page appear here." : undefined}
          />
        ) : (
          <ul className="m-0 list-none space-y-0.5 p-2">
            {rows.map((row) => {
              const active = row._id === selected;
              return (
                <li key={row._id} className="m-0">
                  <button
                    type="button"
                    aria-current={active ? "true" : undefined}
                    onClick={() => onSelect(row._id)}
                    className={`flex w-full items-start gap-3 rounded-md px-2 py-2.5 text-left transition-colors duration-150 ${
                      active ? "bg-brand-50" : "hover:bg-gray-100"
                    }`}
                  >
                    <Avatar name={customerName(row)} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className={`truncate text-sm ${active ? "text-brand-700" : "text-gray-900"} ${row.unreadCount ? "font-semibold" : "font-medium"}`}>
                          {customerName(row)}
                        </span>
                        <span className="shrink-0 text-xs text-gray-500">{timeAgo(row.lastMessageAt)}</span>
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2">
                        <span className={`truncate text-ui ${row.unreadCount ? "text-gray-900" : "text-gray-500"}`}>
                          {row.lastText}
                        </span>
                        {row.unreadCount ? (
                          <span
                            aria-label={`${row.unreadCount} unread`}
                            className="shrink-0 rounded-full bg-brand-600 px-1.5 text-2xs font-semibold text-white tabular-nums"
                          >
                            {row.unreadCount}
                          </span>
                        ) : null}
                      </span>
                      {row.urgent || row.assignedTo || row.order?.lastStatus || row.order?.likely || row.needsHuman || row.hasDraft || !row.aiOn ? (
                        <span className="mt-1.5 flex flex-wrap gap-1">
                          {row.urgent ? <Badge tone="danger">Urgent</Badge> : null}
                          {row.needsHuman ? <Badge tone="warning">Needs a person</Badge> : null}
                          {row.order?.lastStatus ? (
                            <StatusBadge
                              status={row.order.lastStatus}
                              label={`Order ${row.order.lastStatus.toLowerCase()}${row.order.count > 1 ? ` (${row.order.count} orders)` : ""}`}
                            />
                          ) : null}
                          {row.hasDraft ? <Badge tone="info">Order half done</Badge> : null}
                          {row.order?.likely ? <Badge tone="success">About to order</Badge> : null}
                          {!row.aiOn && !row.needsHuman ? <Badge>AI off</Badge> : null}
                          {row.assignedTo ? <Badge>{row.assignedTo.name}</Badge> : null}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {(data?.totalPage ?? 1) > 1 ? (
        <Pagination
          className="shrink-0 border-t border-line px-3 py-2"
          page={page}
          pageSize={PAGE_SIZE}
          total={data?.totalCount}
          totalPages={data?.totalPage}
          onPageChange={setPage}
        />
      ) : null}
    </>
  );
};

export default ConversationList;
