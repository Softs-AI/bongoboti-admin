import { PageHeader } from "@/Components/ui";
import { useLocation } from "react-router-dom";
import TodaysSummery from "../DashboardComponents/TodaysSummery";
import CustomOrderSummery from "./CustomOrderSummery";
import LastMonthSummery from "./LastMonthSummery";
import LastWeekSummery from "./LastWeekSummery";
import LastYearSummery from "./LastYearSummery";
import ReportTabs from "./ReportTabs";

const ReportsPageOverview = () => {
  const { search } = useLocation();
  const type = new URLSearchParams(search).get("type") ?? "daily";

  return (
    <div className="space-y-4">
      <PageHeader
        title="Sales reports"
        description="Orders, sales and profit for any period."
      />
      <ReportTabs active={type} />

      {type === "weekly" ? (
        <LastWeekSummery viewFrom="reports-page" />
      ) : type === "monthly" ? (
        <LastMonthSummery />
      ) : type === "yearly" ? (
        <LastYearSummery />
      ) : type === "custom" ? (
        <CustomOrderSummery />
      ) : (
        <TodaysSummery hideSummery={false} />
      )}
    </div>
  );
};

export default ReportsPageOverview;
