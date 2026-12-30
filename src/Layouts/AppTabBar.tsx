import { getMenuItems } from "@/Components/DashboardMenu/menu";
import { formatNumber } from "@/Components/ui";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { ReactNode } from "react";
import { FiMenu } from "react-icons/fi";
import { Link } from "react-router-dom";

const MAX_TABS = 4;

/** Menu entries worth a tab, most used first; a role sees the first four it may open. */
const TAB_KEYS = [
  "dashboard",
  "orders",
  "products",
  "messenger",
  "payments",
  "coupons",
  "calls",
  "blogs",
  "customers",
  "dalal-chat",
];

const TAB =
  "relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 text-2xs font-medium transition-colors duration-150 select-none active:bg-gray-100 focus-visible:-outline-offset-2";

const TabIcon = ({
  active,
  badge = 0,
  children,
}: {
  active: boolean;
  badge?: number;
  children: ReactNode;
}) => (
  <span
    className={`relative flex h-7 w-13 items-center justify-center rounded-full transition-colors duration-150 [&>svg]:size-5 ${
      active ? "bg-brand-100" : ""
    }`}
  >
    {children}
    {badge > 0 ? (
      <span className="absolute -top-0.5 left-7.5 min-w-4 rounded-full bg-brand-600 px-1 text-center text-2xs leading-4 font-semibold text-white tabular-nums ring-2 ring-surface">
        {badge > 99 ? "99+" : formatNumber(badge)}
      </span>
    ) : null}
  </span>
);

/** Bottom tabs on phones and small tablets: the pages used most, and the full menu. */
const AppTabBar = ({
  role,
  activeHref,
  overAllCount,
  isMenuOpen,
  onOpenMenu,
}: {
  role: string;
  activeHref?: string;
  overAllCount?: OverAllCountResponseType;
  isMenuOpen: boolean;
  onOpenMenu: () => void;
}) => {
  const items = getMenuItems(overAllCount).filter((item) =>
    item.roles?.includes(role),
  );
  const tabs = TAB_KEYS.flatMap(
    (key) => items.find((item) => item.key === key) ?? [],
  ).slice(0, MAX_TABS);
  const hrefsOf = (item: (typeof tabs)[number]) => [
    item.href,
    ...(item.children ?? []).map((child) => child.href),
  ];
  const activeKey = activeHref
    ? tabs.find((item) => hrefsOf(item).includes(activeHref))?.key
    : undefined;

  return (
    <nav
      aria-label="Main pages"
      className="relative z-20 flex shrink-0 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      {tabs.map((item) => {
        const active = item.key === activeKey;
        const Icon = item.icon;
        const href = item.href ?? item.children?.[0]?.href ?? "/";
        const badge =
          item.key === "orders"
            ? (overAllCount?.result?.pendingOrderCount ?? 0)
            : 0;
        return (
          <Link
            key={item.key}
            to={href}
            aria-current={active ? "page" : undefined}
            aria-label={badge ? `${item.label}, ${badge} pending` : undefined}
            className={`${TAB} ${active ? "text-brand-700" : "text-gray-500"}`}
          >
            <TabIcon active={active} badge={badge}>
              {Icon ? <Icon aria-hidden /> : null}
            </TabIcon>
            <span className="max-w-full truncate px-1">{item.label}</span>
          </Link>
        );
      })}
      <button
        type="button"
        aria-expanded={isMenuOpen}
        aria-controls="app-sidebar"
        onClick={onOpenMenu}
        className={`${TAB} ${activeKey ? "text-gray-500" : "text-brand-700"}`}
      >
        <TabIcon active={!activeKey}>
          <FiMenu aria-hidden />
        </TabIcon>
        Menu
      </button>
    </nav>
  );
};

export default AppTabBar;
