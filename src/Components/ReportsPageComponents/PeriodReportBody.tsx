import { Panel, Segmented, StatItem, StatStrip } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { OrderSummeryType } from "@/Types/dashboardTypes";
import { ReactNode, useContext } from "react";
import {
  formatNumber,
  formatTaka,
  percentOf,
} from "../ReusableComponents/ReportsUI/reportFormatters";
import ReportTrendChart, {
  TrendSeries,
} from "../ReusableComponents/ReportsUI/ReportTrendChart";
import SalesSummery from "../ReusableComponents/SellSummeryComponents/SalesSummery";

export type TrendChartType = "area" | "bar";

interface Props {
  totals?: Pick<
    OrderSummeryType,
    | "totalOrderCount"
    | "totalOrderAmount"
    | "deliveredOrderCount"
    | "deliveredOrderAmount"
    | "totalDeliveredProducts"
    | "totalProfitOnDeliveredProducts"
  >;
  /** Full summary when the endpoint has one; adds the order status panel. */
  summery?: OrderSummeryType;
  average: { label: string; amount: number; hint: string };
  best: { label: string; amount?: number; hint?: string };
  chart: { categories: string[]; series: TrendSeries[] };
  chartTitle: string;
  chartDescription: string;
  chartType?: TrendChartType;
  onChartTypeChange?: (type: TrendChartType) => void;
  tableTitle: string;
  table: ReactNode;
  isFetching: boolean;
}

/** Figures, status split, trend and table shared by every period report. */
const PeriodReportBody = ({
  totals,
  summery,
  average,
  best,
  chart,
  chartTitle,
  chartDescription,
  chartType = "area",
  onChartTypeChange,
  tableTitle,
  table,
  isFetching,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isSuperAdmin = userDetails?.role === "super-admin";
  const units = `${formatNumber(totals?.totalDeliveredProducts)}`;

  const items: StatItem[] = [
    {
      key: "sales",
      label: "Total sales",
      value: formatTaka(totals?.totalOrderAmount),
      hint: `${formatNumber(totals?.totalOrderCount)} orders`,
    },
    {
      key: "delivered",
      label: "Delivered",
      value: formatTaka(totals?.deliveredOrderAmount),
      hint: `${percentOf(
        totals?.deliveredOrderCount,
        totals?.totalOrderCount,
      )}% of orders delivered`,
    },
    isSuperAdmin
      ? {
          key: "profit",
          label: "Profit on delivered",
          value: formatTaka(totals?.totalProfitOnDeliveredProducts),
          hint: `${units} units delivered`,
        }
      : {
          key: "units",
          label: "Units delivered",
          value: units,
        },
    {
      key: "average",
      label: average.label,
      value: formatTaka(average.amount),
      hint: average.hint,
    },
    {
      key: "best",
      label: best.label,
      value: formatTaka(best.amount),
      hint: best.amount ? best.hint : "No sales yet",
    },
  ];

  return (
    <div
      aria-busy={isFetching}
      className={`space-y-4 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
    >
      <StatStrip items={items} />
      {summery ? <SalesSummery summery={summery} /> : null}

      <Panel
        title={chartTitle}
        description={chartDescription}
        actions={
          onChartTypeChange ? (
            <Segmented
              label="Chart type"
              value={chartType}
              onChange={onChartTypeChange}
              options={[
                { value: "area", label: "Line" },
                { value: "bar", label: "Bar" },
              ]}
            />
          ) : undefined
        }
      >
        <ReportTrendChart
          label={`${chartTitle}. ${chartDescription}`}
          categories={chart.categories}
          series={chart.series}
          type={chartType}
        />
      </Panel>

      <Panel title={tableTitle} flush>
        {table}
      </Panel>
    </div>
  );
};

export default PeriodReportBody;
