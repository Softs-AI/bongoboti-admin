import { ROUTES } from "@/Routes";
import { Link } from "react-router-dom";

const TABS = [
  { key: "daily", label: "Daily", href: ROUTES.REPORTS("daily") },
  { key: "weekly", label: "Weekly", href: ROUTES.REPORTS("weekly") },
  { key: "monthly", label: "Monthly", href: ROUTES.REPORTS("monthly") },
  { key: "yearly", label: "Yearly", href: ROUTES.REPORTS("yearly") },
  { key: "custom", label: "Custom", href: ROUTES.REPORTS("custom") },
  { key: "comparison", label: "Comparison", href: ROUTES.ORDER_COMPARISON },
];

/** Links between the sales reports; the comparison one is its own route. */
const ReportTabs = ({ active }: { active: string }) => (
  <nav
    aria-label="Sales reports"
    className="flex gap-5 overflow-x-auto border-b border-line"
  >
    {TABS.map((tab) => {
      const isActive = tab.key === active;
      return (
        <Link
          key={tab.key}
          to={tab.href}
          aria-current={isActive ? "page" : undefined}
          className={`border-b-2 py-2 text-sm font-medium whitespace-nowrap transition-colors focus-visible:-outline-offset-2 ${
            isActive
              ? "border-brand-600 text-brand-600"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          {tab.label}
        </Link>
      );
    })}
  </nav>
);

export default ReportTabs;
