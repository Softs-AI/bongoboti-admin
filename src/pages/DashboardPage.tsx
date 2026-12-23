import TodaysSummery from "@/Components/DashboardComponents/TodaysSummery";
import LastWeekSummery from "@/Components/ReportsPageComponents/LastWeekSummery";

const DashboardPage = () => {
  return (
    <div className="space-y-5">
      <TodaysSummery hideSummery={true} showSmsPanelBalance />
      <LastWeekSummery viewFrom="dashboard" />
    </div>
  );
};

export default DashboardPage;
