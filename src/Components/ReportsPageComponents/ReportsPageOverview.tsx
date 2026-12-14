import { ROUTES } from "@/Routes";
import { BiCustomize } from "react-icons/bi";
import { BsCalendarMonth, BsCalendarWeek } from "react-icons/bs";
import { FaCalendarDays, FaCodeCompare } from "react-icons/fa6";
import { GiCalendarHalfYear } from "react-icons/gi";
import { Link, useLocation } from "react-router-dom";
import TodaysSummery from "../DashboardComponents/TodaysSummery";
import CustomOrderSummery from "./CustomOrderSummery";
import LastMonthSummery from "./LastMonthSummery";
import LastWeekSummery from "./LastWeekSummery";
import LastYearSummery from "./LastYearSummery";

const TABS = [
  {
    key: "daily",
    label: "Daily",
    icon: <FaCalendarDays size={14} />,
    href: ROUTES.REPORTS("daily"),
  },
  {
    key: "weekly",
    label: "Weekly",
    icon: <BsCalendarWeek size={14} />,
    href: ROUTES.REPORTS("weekly"),
  },
  {
    key: "monthly",
    label: "Monthly",
    icon: <BsCalendarMonth size={14} />,
    href: ROUTES.REPORTS("monthly"),
  },
  {
    key: "yearly",
    label: "Yearly",
    icon: <GiCalendarHalfYear size={14} />,
    href: ROUTES.REPORTS("yearly"),
  },
  {
    key: "custom",
    label: "Custom",
    icon: <BiCustomize size={14} />,
    href: ROUTES.REPORTS("custom"),
  },
  {
    key: "comparison",
    label: "Comparison",
    icon: <FaCodeCompare size={14} />,
    href: ROUTES.ORDER_COMPARISON,
  },
];

const ReportsPageOverview = () => {
  const { search } = useLocation();
  const type = new URLSearchParams(search).get("type") ?? "daily";

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Sales Reports</h1>
        <p className="mt-0.5 text-sm font-semibold text-gray-500">
          Track orders, revenue and profit across any period.
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-flex min-w-full items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 shadow-sm">
          {TABS.map((tab) => {
            const isActive = tab.key === type;

            return (
              <Link
                key={tab.key}
                to={tab.href}
                className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow"
                    : "text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                }`}
              >
                {tab.icon}
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>

      <div>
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
    </div>
  );
};

export default ReportsPageOverview;
