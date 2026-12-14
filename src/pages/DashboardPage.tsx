// import StatusWiseSummary from "@/Components/DashboardComponents/StatusWiseSummary";
import TodaysSummery from "@/Components/DashboardComponents/TodaysSummery";
import LastWeekSummery from "@/Components/ReportsPageComponents/LastWeekSummery";

const DashboardPage = () => {
  return (
    <div className="-m-1 overflow-hidden rounded-xl bg-gradient-to-b from-[#fcf3f5] to-[#f7f8fc] p-3 sm:p-4">
      {/* <StatusWiseSummary /> */}
      {/* <hr className="my-4 border-gray-200" /> */}
      <TodaysSummery hideSummery={true} showSmsPanelBalance />
      <hr className="my-4 border-gray-200" />
      <LastWeekSummery viewFrom="dashboard" />
    </div>
  );
};

export default DashboardPage;
