import { Badge, buttonClass, Panel, Segmented } from "@/Components/ui";
import {
  AreaChart,
  BarChart,
  Change,
  ChartDownload,
  ChartEmpty,
  ChartSkeleton,
  DonutChart,
  RankedBars,
} from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { SalesInsights as Insights } from "@/Types/dashboardInsightTypes";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  formatNumber,
  percentOf,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ProductsPanel from "./ProductsPanel";

const formatOrders = (value: number) =>
  `${formatNumber(value)} ${value === 1 ? "order" : "orders"}`;

/** Everything about sales in the period the page is set to. */
const SalesInsights = ({
  insights,
  before,
}: {
  /** Missing while the first period loads. */
  insights?: Insights;
  before: string;
}) => (
  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
    <TrendPanel insights={insights} before={before} />
    <StatusPanel insights={insights} />
    <ProductsPanel sold={insights?.topProducts} isLoading={!insights} />
    <Panel
      title="Sales by category"
      description="Value of what was sold"
      fill
    >
      {insights ? (
        <DonutChart
          label="Sales value by product category"
          format="taka"
          totalLabel="Sold"
          items={insights.categories.map(({ name, amount }) => ({
            name,
            value: amount,
          }))}
          empty="Nothing sold in this period."
        />
      ) : (
        <ChartSkeleton height={280} />
      )}
    </Panel>
    <OrdersByPanel insights={insights} />
    <CustomersPanel insights={insights} before={before} />
    <SearchesPanel insights={insights} />
  </div>
);

interface PanelProps {
  /** Missing while the first period loads. */
  insights?: Insights;
}

const TrendPanel = ({ insights, before }: PanelProps & { before: string }) => {
  const [metric, setMetric] = useState<"sales" | "orders">("sales");
  const isSales = metric === "sales";
  const trend = insights?.trend ?? [];
  // Hours of one day are separate amounts; longer periods read as a line.
  const Chart = insights?.range === "today" ? BarChart : AreaChart;
  const series = [
    {
      name: "This period",
      data: trend.map((point) => (isSales ? point.sales : point.orders)),
    },
    {
      name: "Before",
      data: trend.map((point) =>
        isSales ? point.previousSales : point.previousOrders,
      ),
      comparison: true,
    },
  ];

  return (
    <Panel
      title="Sales trend"
      description="Every order placed, cancelled ones included"
      className="md:col-span-2"
      actions={
        <>
          <Segmented
            label="Chart figure"
            value={metric}
            onChange={setMetric}
            options={[
              { value: "sales", label: "Sales" },
              { value: "orders", label: "Orders" },
            ]}
          />
          <ChartDownload
            name={isSales ? "Sales trend" : "Orders trend"}
            categories={trend.map((point) => point.title)}
            series={series}
          />
        </>
      }
    >
      {insights ? (
        <Chart
              label={`${isSales ? "Sales" : "Orders"} over the period, against ${before}`}
              categories={trend.map((point) => point.label)}
              tooltipTitle={(index) => trend[index]?.title ?? ""}
              series={series}
              format={isSales ? "taka" : formatOrders}
              height={330}
              empty="No orders in this period or the one before. Try a longer period."
            />
      ) : (
        <ChartSkeleton height={330} />
      )}
    </Panel>
  );
};

const StatusPanel = ({ insights }: PanelProps) => {
  const metrics = insights?.current;
  return (
    <Panel
      title="Order status"
      fill
      description={
        metrics?.totalOrderCount
          ? `${percentOf(
              metrics.deliveredOrderCount,
              metrics.totalOrderCount,
            )}% of this period's orders delivered so far`
          : "Where this period's orders stand"
      }
    >
      {metrics ? (
        <DonutChart
          label="Orders by status"
          totalLabel={metrics.totalOrderCount === 1 ? "Order" : "Orders"}
          size={190}
          stacked
          items={[
            { name: "Pending", value: metrics.pendingOrderCount, tone: "warning" },
            {
              name: "In progress",
              value: metrics.inProgressOrderCount,
              tone: "info",
            },
            {
              name: "Delivered",
              value: metrics.deliveredOrderCount,
              tone: "success",
            },
            {
              name: "Cancelled",
              value: metrics.cancelledOrderCount,
              tone: "danger",
            },
            {
              name: "Returned",
              value: metrics.refundedOrderCount,
              tone: "neutral",
            },
          ]}
          empty="No orders in this period."
        />
      ) : (
        <ChartSkeleton height={330} />
      )}
    </Panel>
  );
};

const GROUPS = {
  sources: { label: "Source", description: "Where the customer came from" },
  payments: { label: "Payment", description: "How the customer pays" },
  districts: { label: "District", description: "Where the parcel goes" },
} as const;
type Group = keyof typeof GROUPS;

const OrdersByPanel = ({ insights }: PanelProps) => {
  const [group, setGroup] = useState<Group>("sources");
  return (
    <Panel
      title="Orders by"
      fill
      description={GROUPS[group].description}
      actions={
        <Segmented
          label="Group orders by"
          value={group}
          onChange={setGroup}
          options={(Object.keys(GROUPS) as Group[]).map((value) => ({
            value,
            label: GROUPS[value].label,
          }))}
        />
      }
    >
      {insights ? (
        <RankedBars
          key={group}
          label={`Orders by ${GROUPS[group].label.toLowerCase()}`}
          items={insights[group].map(({ name, count }) => ({
            name: name === "not-found" ? "Unknown" : name,
            value: count,
          }))}
          empty="No orders in this period."
        />
      ) : (
        <ChartSkeleton height={280} />
      )}
    </Panel>
  );
};

const CustomersPanel = ({
  insights,
  before,
}: PanelProps & { before: string }) => {
  const customers = insights?.customers;
  const trend = insights?.trend ?? [];
  return (
    <Panel
      title="New customers"
      description="Accounts opened in this period"
      className="md:col-span-2"
    >
      {customers ? (
        <>
          <div className="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-figure font-semibold text-gray-900 tabular-nums">
              {formatNumber(customers.new)}
            </p>
            <Change
              current={customers.new}
              previous={customers.previousNew}
              format={formatNumber}
              versus={`vs ${before}`}
            />
          </div>
          <BarChart
            label="New customers over the period"
            categories={trend.map((point) => point.label)}
            tooltipTitle={(index) => trend[index]?.title ?? ""}
            series={[
              {
                name: "New customers",
                data: trend.map((point) => point.newCustomers),
              },
            ]}
            format="number"
            height={220}
            empty="No new customers in this period."
          />
        </>
      ) : (
        <ChartSkeleton height={265} />
      )}
    </Panel>
  );
};

const SearchesPanel = ({ insights }: PanelProps) => {
  const searches = insights?.searches;
  return (
    <Panel
      title="Top searches"
      className="md:col-span-2 xl:col-span-1"
      description={
        searches?.total
          ? `${formatNumber(searches.total)} searches, ${formatNumber(
              searches.noResult,
            )} found nothing`
          : "What customers look for in the shop"
      }
      actions={
        <Link
          to={ROUTES.SEARCH_QUERIES()}
          className={buttonClass("secondary", "sm")}
        >
          View all
        </Link>
      }
      flush
      fill
    >
      {!searches ? (
        <div className="p-5">
          <ChartSkeleton height={240} />
        </div>
      ) : searches.top.length ? (
        <ol className="m-0 flex list-none flex-col divide-y divide-line p-0">
          {searches.top.map(({ query, count, noResult }) => (
            <li key={query} className="m-0 max-h-16 flex-1">
              <Link
                to={ROUTES.SEARCH_QUERIES({ search: query })}
                className="flex h-full min-h-11 items-center gap-3 px-5 py-2 text-ui transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
              >
                <span className="min-w-0 truncate text-gray-700" title={query}>
                  {query}
                </span>
                {noResult === count ? (
                  <Badge tone="warning">No result</Badge>
                ) : null}
                <span className="ml-auto shrink-0 font-medium text-gray-900 tabular-nums">
                  {formatNumber(count)}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <ChartEmpty message="No searches in this period." />
      )}
    </Panel>
  );
};

export default SalesInsights;
