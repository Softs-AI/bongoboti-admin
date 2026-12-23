import OverviewPanel from "@/Components/DashboardComponents/OverviewPanel";
import RecentOrdersPanel from "@/Components/DashboardComponents/RecentOrdersPanel";
import SalesInsights from "@/Components/DashboardComponents/SalesInsights";
import StoreInsights from "@/Components/DashboardComponents/StoreInsights";
import { ErrorState, PageHeader, Panel, Segmented } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { getSalesInsightsApi } from "@/services/dashboardServices";
import { InsightRange } from "@/Types/dashboardInsightTypes";
import { useQuery } from "@tanstack/react-query";
import { useContext, useState } from "react";

const RANGES: { value: InsightRange; label: string; before: string }[] = [
  { value: "today", label: "Today", before: "yesterday by this time" },
  { value: "7d", label: "7 days", before: "the 7 days before" },
  { value: "30d", label: "30 days", before: "the 30 days before" },
  { value: "3m", label: "3 months", before: "the 3 months before" },
];

const formatDate = (value: string | Date, weekday?: "long") =>
  new Date(value).toLocaleDateString("en-GB", {
    weekday,
    day: "numeric",
    month: weekday ? "long" : "short",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  });

const greeting = (name = "") => {
  const first = name.trim().split(/\s+/)[0];
  return first ? `Hi, ${first[0].toUpperCase()}${first.slice(1)}` : "Hi there";
};

const DashboardPage = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const [range, setRange] = useState<InsightRange>("30d");
  const { api, getKey } = getSalesInsightsApi(range);
  const { data, isError, isPreviousData, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
    keepPreviousData: true,
  });
  const insights = data?.result;
  // While the next period loads, the page still shows the last one.
  const shown = insights?.range ?? range;
  const before = RANGES.find((item) => item.value === shown)?.before ?? "";

  return (
    <div className="space-y-4">
      <PageHeader
        className="mb-4!"
        title={greeting(userDetails?.name)}
        description={
          shown === "today"
            ? `Your shop today, ${formatDate(new Date(), "long")}`
            : insights
              ? `Your shop from ${formatDate(insights.from)} to ${formatDate(insights.to)}`
              : "Your shop at a glance"
        }
        actions={
          // Solid ground, so the heading's pattern stays behind the control.
          <div className="w-full rounded-md bg-surface">
            <Segmented
              label="Period"
              value={range}
              onChange={setRange}
              options={RANGES}
              className="w-full"
            />
          </div>
        }
      />

      {isError ? (
        <Panel flush>
          <ErrorState
            message="Sales for this period could not be loaded."
            onRetry={() => refetch()}
          />
        </Panel>
      ) : (
        <div
          className={`space-y-4 transition-opacity ${isPreviousData ? "opacity-60" : ""}`}
          aria-busy={!insights || isPreviousData}
        >
          <OverviewPanel insights={insights} before={before} />
          <SalesInsights insights={insights} before={before} />
        </div>
      )}

      <div className="pt-1">
        <StoreInsights />
      </div>
      <RecentOrdersPanel />
    </div>
  );
};

export default DashboardPage;
