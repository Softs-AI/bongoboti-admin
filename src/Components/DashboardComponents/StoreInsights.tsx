import { buttonClass, ErrorState, Panel } from "@/Components/ui";
import {
  AreaChart,
  ChartSkeleton,
  DonutChart,
  StepBars,
} from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { getStoreInsightsApi } from "@/services/dashboardServices";
import { StoreInsights as Insights } from "@/Types/dashboardInsightTypes";
import { useQuery } from "@tanstack/react-query";
import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  formatNumber,
  percentOf,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportSectionHeader from "../ReusableComponents/ReportsUI/ReportSectionHeader";
import ProductRows from "./ProductRows";

/** The shop as it stands now: visitors, stock and work nobody has picked up. */
const StoreInsights = () => {
  const { api, getKey } = getStoreInsightsApi();
  const { data, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });
  const insights = data?.result;

  return (
    <section aria-label="Shop right now" className="space-y-3">
      <ReportSectionHeader
        title="Shop right now"
        description="Visitors of the last seven days, stock and open work"
      />
      {isError ? (
        <Panel flush>
          <ErrorState
            message="Visitors and stock could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <VisitorsPanel insights={insights} />
          <FunnelPanel insights={insights} />
          <StockPanel insights={insights} />
          <LowStockPanel insights={insights} />
          <OpenWorkPanel insights={insights} />
        </div>
      )}
    </section>
  );
};

interface PanelProps {
  /** Missing while loading. */
  insights?: Insights;
}

const VisitorsPanel = ({ insights }: PanelProps) => {
  const days = insights?.visitors ?? [];
  const device = insights?.devices[0];
  const total = insights?.funnel.visitors ?? 0;
  return (
    <Panel
      title="Visitors"
      description={
        device && total
          ? `${percentOf(device.visitors, total)}% came on ${device.name.toLowerCase()}`
          : "People on the website each day"
      }
      className="md:col-span-2"
    >
      {insights ? (
        <AreaChart
          label="Visitors and page views per day, last seven days"
          categories={days.map((day) => day.label)}
          tooltipTitle={(index) => days[index]?.title ?? ""}
          series={[
            { name: "Visitors", data: days.map((day) => day.visitors) },
            { name: "Page views", data: days.map((day) => day.views) },
          ]}
          format="number"
          height={260}
          empty="No visits were recorded in the last seven days."
        />
      ) : (
        <ChartSkeleton height={260} />
      )}
    </Panel>
  );
};

const FunnelPanel = ({ insights }: PanelProps) => (
  <Panel
    title="From visit to order"
    description="Share of seven days' visitors"
    fill
  >
    {insights ? (
      <StepBars
        label="Visitors who reached each step"
        steps={[
          { name: "Visited the shop", value: insights.funnel.visitors },
          { name: "Added to cart", value: insights.funnel.addedToCart },
          { name: "Went to checkout", value: insights.funnel.checkout },
          { name: "Placed an order", value: insights.funnel.ordered },
        ]}
        empty="No visits were recorded in the last seven days."
      />
    ) : (
      <ChartSkeleton height={220} />
    )}
  </Panel>
);

const StockPanel = ({ insights }: PanelProps) => {
  const stock = insights?.stock;
  return (
    <Panel
      title="Stock"
      fill
      description={
        stock
          ? `${formatNumber(stock.units)} pieces across all products`
          : "Products by stock level"
      }
    >
      {stock ? (
        <DonutChart
          label="Products by stock level"
          totalLabel="Products"
          items={[
            { name: "In stock", value: stock.inStock, tone: "success" },
            { name: "Running low", value: stock.lowStock, tone: "warning" },
            { name: "Out of stock", value: stock.outOfStock, tone: "danger" },
          ]}
          empty="No products yet."
        />
      ) : (
        <ChartSkeleton height={280} />
      )}
    </Panel>
  );
};

const LowStockPanel = ({ insights }: PanelProps) => (
  <Panel
    title="Restock soon"
    description={`On sale with fewer than ${insights?.stock.lowStockThreshold ?? 5} left`}
    actions={
      <Link
        to={ROUTES.PRODUCTS.FILTER({ stock: "RUNNING LOW" })}
        className={buttonClass("secondary", "sm")}
      >
        View all
      </Link>
    }
    flush
    fill
  >
    {insights ? (
      <ProductRows
        rows={insights.stock.runningLow.map((product) => ({
          ...product,
          figure: `${formatNumber(product.stock)} left`,
        }))}
        empty="Nothing on sale is running low."
      />
    ) : (
      <div className="p-5">
        <ChartSkeleton height={240} />
      </div>
    )}
  </Panel>
);

/** The top bar and menu already count pending, incomplete orders and reviews. */
const OpenWorkPanel = ({ insights }: PanelProps) => {
  const work = insights?.openWork;
  const rows = [
    {
      label: "Confirmed, courier not booked",
      count: work?.ordersToBook,
      to: ROUTES.ORDERS.FILTER({ orderStatus: "Confirmed" }),
    },
    {
      label: "Advance payments to check",
      count: work?.paymentsToCheck,
      to: ROUTES.ORDERS.ADVANCE_PAYMENTS({ status: "pending" }),
    },
    {
      label: "Refund requests",
      count: work?.refundRequests,
      to: ROUTES.ORDERS.FILTER({ orderStatus: "Refund Request" }),
    },
  ];
  return (
    <Panel title="Waiting for you" description="Open right now, any date" flush fill>
      {work ? (
        <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
          {rows.map(({ label, count, to }) => (
            <li key={label} className="m-0 flex-1">
              <Link
                to={to}
                className="group flex h-full min-h-14 items-center gap-3 px-5 py-2.5 text-ui text-gray-700 transition-colors hover:bg-gray-50 hover:text-gray-900 focus-visible:-outline-offset-2"
              >
                <span className="min-w-0 flex-1 truncate">{label}</span>
                <span
                  className={`text-base tabular-nums ${
                    count ? "font-semibold text-gray-900" : "text-gray-500"
                  }`}
                >
                  {formatNumber(count)}
                </span>
                <FiChevronRight
                  aria-hidden
                  className="size-4 text-gray-400 transition-colors group-hover:text-gray-900"
                />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="p-5">
          <ChartSkeleton height={140} />
        </div>
      )}
    </Panel>
  );
};

export default StoreInsights;
