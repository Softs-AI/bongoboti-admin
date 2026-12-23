import { formatTaka, Motif, Skeleton } from "@/Components/ui";
import { Kpi } from "@/Components/ui/charts";
import { ROUTES } from "@/Routes";
import { SalesInsights } from "@/Types/dashboardInsightTypes";
import { FiArrowDownRight, FiArrowUpRight } from "react-icons/fi";
import {
  formatNumber,
  percentOf,
} from "../ReusableComponents/ReportsUI/reportFormatters";

const averageOrder = (metrics: SalesInsights["current"]) =>
  metrics.totalOrderCount
    ? metrics.totalOrderAmount / metrics.totalOrderCount
    : 0;

/** The period in one look: sales on the brand colour, the rest beside it. */
const OverviewPanel = ({
  insights,
  before,
}: {
  /** Missing while the first period loads. */
  insights?: SalesInsights;
  before: string;
}) => (
  <section
    aria-label="Period summary"
    className="@container overflow-hidden rounded-lg border border-line bg-surface shadow-panel"
  >
    <div className="grid @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <SalesFigure insights={insights} before={before} />
      <div className="grid grid-cols-2 gap-px bg-line @xl:grid-cols-3">
        {insights ? (
          <Figures insights={insights} />
        ) : (
          Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-2.5 bg-surface px-5 py-5">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-6 w-24 max-w-full" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))
        )}
      </div>
    </div>
  </section>
);

const SalesFigure = ({
  insights,
  before,
}: {
  insights?: SalesInsights;
  before: string;
}) => {
  const now = insights?.current.totalOrderAmount ?? 0;
  const previous = insights?.previous.totalOrderAmount ?? 0;
  const difference = now - previous;
  const then = insights?.range === "today" ? before : `in ${before}`;
  const Arrow = difference < 0 ? FiArrowDownRight : FiArrowUpRight;

  return (
    <div className="relative flex flex-col justify-center overflow-hidden bg-brand-700 px-5 py-6 text-white sm:px-6">
      <Motif size={64} className="text-white/8" />
      <p className="relative text-ui font-medium text-white/80">Sales</p>
      {insights ? (
        <>
          <p className="relative mt-1 text-4xl font-semibold tracking-tight break-words tabular-nums">
            {formatTaka(now)}
          </p>
          <p className="relative mt-3 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-white/80 tabular-nums">
            {difference ? (
              <span className="inline-flex items-center gap-1 rounded-sm bg-white/15 px-2 py-1 font-semibold text-white">
                <Arrow aria-hidden className="size-3.5" />
                {difference < 0 ? "−" : "+"}
                {previous
                  ? `${percentOf(Math.abs(difference), previous)}%`
                  : formatTaka(now)}
              </span>
            ) : null}
            <span>
              {difference
                ? `vs ${formatTaka(previous)} ${then}`
                : now
                  ? `Same as ${before}`
                  : `None ${then} either`}
            </span>
          </p>
        </>
      ) : (
        <div className="relative mt-2 space-y-4">
          <div className="h-9 w-44 animate-pulse rounded-md bg-white/15" />
          <div className="h-5 w-52 max-w-full animate-pulse rounded-md bg-white/15" />
        </div>
      )}
    </div>
  );
};

const Figures = ({ insights }: { insights: SalesInsights }) => {
  const { current, previous, products, received, profit, customers } = insights;
  const isProfitKnown = profit.current !== undefined;
  return (
    <>
      <Kpi
        label="Orders"
        to={ROUTES.ORDERS.HOME}
        value={formatNumber(current.totalOrderCount)}
        change={{
          current: current.totalOrderCount,
          previous: previous.totalOrderCount,
          format: formatNumber,
        }}
      />
      <Kpi
        label="Average order"
        value={formatTaka(averageOrder(current))}
        change={{
          current: averageOrder(current),
          previous: averageOrder(previous),
          format: formatTaka,
        }}
      />
      <Kpi
        label={isProfitKnown ? "Estimated profit" : "Profit change"}
        value={formatTaka(isProfitKnown ? profit.current : profit.difference)}
        change={
          isProfitKnown
            ? {
                current: profit.current,
                previous: profit.previous,
                format: formatTaka,
              }
            : undefined
        }
      />
      <Kpi
        label="Products ordered"
        value={formatNumber(products.current)}
        change={{ ...products, format: formatNumber }}
      />
      <Kpi
        label="Received by bKash"
        to={ROUTES.ORDERS.PAYMENTS({ status: "Success" })}
        value={formatTaka(received.current)}
        change={{ ...received, format: formatTaka }}
      />
      <Kpi
        label="Customers who ordered"
        value={formatNumber(customers.buyers)}
        hint={
          customers.buyers
            ? `${formatNumber(customers.returningBuyers)} ordered before`
            : undefined
        }
      />
    </>
  );
};

export default OverviewPanel;
