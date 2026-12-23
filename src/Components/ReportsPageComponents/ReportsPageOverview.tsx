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
    <div className="space-y-5">
      <ReportTabs active={type} />

      {type === "weekly" ? (
        <LastWeekSummery />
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
