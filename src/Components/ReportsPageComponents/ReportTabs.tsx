import { ROUTES } from "@/Routes";
import { useEffect, useRef } from "react";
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
const ReportTabs = ({ active }: { active: string }) => {
  const ref = useRef<HTMLElement>(null);

  // On a phone the row scrolls; keep the open report in view.
  useEffect(() => {
    const current = ref.current?.querySelector<HTMLElement>("[aria-current]");
    if (ref.current && current)
      ref.current.scrollLeft =
        current.offsetLeft + current.offsetWidth + 32 - ref.current.clientWidth;
  }, [active]);

  return (
    <nav
      ref={ref}
      aria-label="Sales reports"
      className="relative flex [scrollbar-width:none] gap-6 overflow-x-auto overflow-y-hidden border-b border-line"
    >
      {TABS.map((tab) => {
        const isActive = tab.key === active;
        return (
          <Link
            key={tab.key}
            to={tab.href}
            aria-current={isActive ? "page" : undefined}
            className={`relative flex h-10 shrink-0 items-center text-ui font-medium whitespace-nowrap transition-colors duration-150 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:transition-colors after:duration-150 focus-visible:rounded-sm focus-visible:-outline-offset-2 ${
              isActive
                ? "text-gray-900 after:bg-brand-600"
                : "text-gray-500 hover:text-gray-900 hover:after:bg-gray-300"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
};

export default ReportTabs;
