import { Panel, Segmented } from "@/Components/ui";
import { ChartDownload, Kpi, KpiRow } from "@/Components/ui/charts";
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
  const units = formatNumber(totals?.totalDeliveredProducts);

  return (
    <div
      aria-busy={isFetching}
      className={`space-y-5 transition-opacity duration-150 ${isFetching ? "opacity-60" : ""}`}
    >
      <KpiRow label="Period figures">
        <Kpi
          emphasis
          label="Total sales"
          value={formatTaka(totals?.totalOrderAmount)}
          hint={`${formatNumber(totals?.totalOrderCount)} orders`}
        />
        <Kpi
          label="Delivered"
          value={formatTaka(totals?.deliveredOrderAmount)}
          hint={`${percentOf(
            totals?.deliveredOrderCount,
            totals?.totalOrderCount,
          )}% of orders delivered`}
        />
        {isSuperAdmin ? (
          <Kpi
            label="Profit on delivered"
            value={formatTaka(totals?.totalProfitOnDeliveredProducts)}
            hint={`${units} units delivered`}
          />
        ) : (
          <Kpi label="Units delivered" value={units} />
        )}
        <Kpi
          label={average.label}
          value={formatTaka(average.amount)}
          hint={average.hint}
        />
        <Kpi
          label={best.label}
          value={formatTaka(best.amount)}
          hint={best.amount ? best.hint : "No sales yet"}
        />
      </KpiRow>
      {summery ? <SalesSummery summery={summery} /> : null}

      <Panel
        title={chartTitle}
        description={chartDescription}
        actions={
          <>
            {onChartTypeChange ? (
              <Segmented
                label="Chart type"
                value={chartType}
                onChange={onChartTypeChange}
                options={[
                  { value: "area", label: "Line" },
                  { value: "bar", label: "Bar" },
                ]}
              />
            ) : null}
            <ChartDownload
              name={chartTitle}
              categories={chart.categories}
              series={chart.series}
            />
          </>
        }
      >
        <ReportTrendChart
          label={`${chartTitle}. ${chartDescription}`}
          categories={chart.categories}
          series={chart.series}
          type={chartType}
        />
      </Panel>

      <Panel title={tableTitle} flush className="overflow-hidden">
        {table}
      </Panel>
    </div>
  );
};

export default PeriodReportBody;
