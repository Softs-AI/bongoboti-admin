import {
  Button,
  formatCompact,
  formatNumber,
  formatTaka,
  Menu,
  Skeleton,
  Tabs,
} from "@/Components/ui";
import { orderStatusList } from "@/Components/utils/filterOptionData";
import { AdminOrderListSummary } from "@/services/adminOrdersServices";
import { FiChevronDown } from "react-icons/fi";

interface Props {
  summary?: AdminOrderListSummary;
  /** The counts could not be loaded; the statuses still filter. */
  isError?: boolean;
  activeStatus: string;
  onSelect: (status: string) => void;
  className?: string;
}

interface StatusEntry {
  status: string;
  count?: number;
  amount?: number;
}

/** Statuses worked through every day. The menu lists all of them. */
const MAIN_STATUSES = [
  "Pending",
  "Confirmed",
  "Packaging",
  "Parcel Sent",
  "Delivered",
  "Cancelled",
];

/**
 * Status tabs with counts for the list's current filters, and a menu with
 * every status and its amount. Choosing the active status again clears it.
 */
const OrderSummaryStrip = ({
  summary,
  isError = false,
  activeStatus,
  onSelect,
  className = "",
}: Props) => {
  if (!summary && !isError) {
    return (
      <div className={`flex h-10 items-center gap-5 lg:h-14 ${className}`}>
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-24" />
      </div>
    );
  }

  const all: StatusEntry = {
    status: "",
    count: summary?.total.count,
    amount: summary?.total.amount,
  };
  const statuses: StatusEntry[] =
    summary?.statuses ??
    orderStatusList.map((option) => ({ status: String(option.value) }));
  const select = (status: string) =>
    onSelect(status && status === activeStatus ? "" : status);

  const inTabs = [
    all,
    ...statuses.filter(
      ({ status }) => MAIN_STATUSES.includes(status) || status === activeStatus,
    ),
  ];
  // A status from the address may have no orders under these filters.
  if (!inTabs.some(({ status }) => status === activeStatus))
    inTabs.push({ status: activeStatus, count: 0, amount: 0 });

  const share = (names: string[]) => {
    if (!summary?.total.count) return 0;
    const count = summary.statuses
      .filter(({ status }) => names.includes(status))
      .reduce((sum, entry) => sum + entry.count, 0);
    return Math.round((count / summary.total.count) * 100);
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <Tabs
        label="Order status"
        className="flex-1 border-b-0! lg:[&_button]:h-14"
        value={activeStatus}
        onChange={select}
        options={inTabs.map(({ status, count, amount }) => ({
          value: status,
          label: (
            <span
              title={
                count === undefined
                  ? undefined
                  : `${formatNumber(count)} orders, ${formatTaka(amount)}`
              }
            >
              {status || "All"}
              {count === undefined ? null : (
                <span
                  className={`ml-2 rounded-sm px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                    status === activeStatus ? "bg-brand-50 text-brand-600" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {formatNumber(count)}
                </span>
              )}
            </span>
          ),
        }))}
      />
      {summary ? (
        <p className="hidden shrink-0 text-xs text-gray-500 tabular-nums 2xl:block">
          {share(["Delivered"])}% delivered,{" "}
          {share(["Cancelled", "Duplicate Order"])}% cancelled
        </p>
      ) : null}
      <Menu
        width="w-72"
        title={summary ? "Orders and amount" : "Counts could not be loaded"}
        items={[all, ...statuses].map(({ status, count, amount }) => ({
          key: status || "all",
          label: status || "All",
          active: status === activeStatus,
          aside:
            count === undefined
              ? undefined
              : `${formatNumber(count)}, ৳${formatCompact(amount)}`,
          onClick: () => onSelect(status),
        }))}
        trigger={
          <Button
            size="sm"
            variant="ghost"
            className="shrink-0"
            iconEnd={<FiChevronDown aria-hidden />}
          >
            <span className="max-sm:sr-only">All statuses</span>
            <span aria-hidden className="sm:hidden">
              More
            </span>
          </Button>
        }
      />
    </div>
  );
};

export default OrderSummaryStrip;
