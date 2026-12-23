import NotificationBell from "@/Components/NotificationComponents/NotificationBell";
import { NOTIFICATION_ROLES } from "@/Components/NotificationComponents/notificationUtils";
import { IconButton, Motif } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import { ROUTES } from "@/Routes";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { logoutAdmin } from "@/utils/adminAuth";
import {
  Menu,
  MenuButton,
  MenuItem,
  MenuItems,
  MenuSeparator,
} from "@headlessui/react";
import { useQuery } from "@tanstack/react-query";
import { ReactNode, useContext, useEffect, useRef, useState } from "react";
import {
  FiAlertTriangle,
  FiChevronDown,
  FiClock,
  FiExternalLink,
  FiKey,
  FiLogOut,
  FiMenu,
  FiMessageSquare,
  FiSearch,
  FiShoppingBag,
  FiSidebar,
  FiUser,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Avatar from "./Avatar";
import { getBreadcrumb } from "./breadcrumb";
import HeaderSearch from "./HeaderSearch";

const LOW_SMS_BALANCE = 100;

interface HeaderCountProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  to: string;
  /** `alert` is the only solid cell, reserved for incomplete orders. */
  tone?: "alert" | "warning" | "neutral";
  className?: string;
}

const COUNT_TONES: Record<
  NonNullable<HeaderCountProps["tone"]>,
  { wrap: string; icon: string; label: string; value: string }
> = {
  alert: {
    wrap: "bg-white hover:bg-brand-50",
    icon: "text-red-600",
    label: "text-gray-600",
    value: "text-red-700",
  },
  warning: {
    wrap: "hover:bg-white/10",
    icon: "text-amber-300",
    label: "text-white/70",
    value: "text-white",
  },
  neutral: {
    wrap: "hover:bg-white/10",
    icon: "text-white/55",
    label: "text-white/70",
    value: "text-white",
  },
};

/** Live figure in the header that links to the list behind it. */
const HeaderCount = ({
  label,
  value,
  icon,
  to,
  tone = "neutral",
  className = "",
}: HeaderCountProps) => {
  const style = COUNT_TONES[tone];
  return (
    <Link
      to={to}
      title={`${label}: ${value}`}
      aria-label={`${label}: ${value}`}
      className={`h-8 shrink-0 items-center gap-2 rounded-lg px-2 whitespace-nowrap transition-colors duration-150 lg:h-10 lg:px-3 ${style.wrap} ${
        className || "inline-flex"
      }`}
    >
      <span aria-hidden className={style.icon}>
        {icon}
      </span>
      <span className="flex flex-col">
        <span className={`hidden text-xs leading-4 lg:block ${style.label}`}>
          {label}
        </span>
        <span
          className={`text-sm leading-4 font-semibold tabular-nums ${style.value}`}
        >
          {value}
        </span>
      </span>
    </Link>
  );
};

/** One tray for the figures, so they read as a group. */
const COUNT_TRAY =
  "flex shrink-0 items-center gap-0.5 rounded-xl bg-brand-900/35 p-0.5 ring-1 ring-white/12 ring-inset lg:p-1";

const MENU_ITEM =
  "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:text-gray-900";

interface Props {
  isDesktop: boolean;
  isSidebarOpen: boolean;
  /** Opens the drawer on small screens, toggles the rail on larger ones. */
  onToggleSidebar: () => void;
  overAllCount: OverAllCountResponseType;
}

const Navbar = ({
  isDesktop,
  isSidebarOpen,
  onToggleSidebar,
  overAllCount,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const navigate = useNavigate();
  const location = useLocation();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  // Ctrl/Cmd+K: focus the search, or open it where only its icon fits.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey)
        return;
      if (!event.ctrlKey && !event.metaKey) return;
      // The text editor uses the same keys for links; dialogs keep their focus.
      if ((event.target as HTMLElement | null)?.isContentEditable) return;
      if (document.querySelector('[role="dialog"]')) return;
      event.preventDefault();
      if (searchRef.current?.offsetParent) searchRef.current.focus();
      else setIsSearchOpen(true);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const role = userDetails?.role;

  const isOrderRole =
    role === "biller" || role === "super-admin" || role === "admin";

  const isContentManager = role === "content-manager";

  const { api: smsApi, getKey: smsKey } = getAdminSmsDashboardApi();
  const { data: smsData } = useQuery(smsKey(), smsApi, {
    refetchOnWindowFocus: false,
    enabled: isOrderRole,
  });

  const smsBalance = Number(smsData?.result?.balance ?? 0);
  const isSmsBalanceLow = Boolean(smsData) && smsBalance < LOW_SMS_BALANCE;
  const smsBalanceText = smsData ? smsBalance.toLocaleString() : "–";

  const pendingCount = overAllCount?.result?.pendingOrderCount ?? 0;
  const incompleteCount = overAllCount?.result?.incompleteOrderCount ?? 0;

  const logOut = () => {
    logoutAdmin(navigate);
  };

  const trail = getBreadcrumb(location.pathname, location.search);
  const defaultScope =
    role === "biller" || role === "manager" ? "orders" : "products";
  const siteUrl = CLIENT_SIDE_URL || "/";
  const toggleLabel = isDesktop
    ? isSidebarOpen
      ? "Collapse sidebar"
      : "Expand sidebar"
    : "Open menu";

  return (
    <header className="relative z-20 flex h-(--header-h) shrink-0 items-center gap-1 bg-brand-700 px-2 text-white shadow-[0_1px_0_0_var(--color-brand-800),0_6px_16px_-8px_rgb(45_22_28/0.35)] sm:gap-2 sm:px-4 lg:px-5 [&_:focus-visible]:outline-white">
      <Motif size={44} className="text-white/6" />

      <IconButton
        label={toggleLabel}
        tone="inverse"
        size="md"
        aria-expanded={isSidebarOpen}
        aria-controls="app-sidebar"
        onClick={onToggleSidebar}
      >
        {isDesktop ? (
          <FiSidebar aria-hidden className="size-4" />
        ) : (
          <FiMenu aria-hidden className="size-5" />
        )}
      </IconButton>

      <nav aria-label="Breadcrumb" className="relative min-w-0 flex-1">
        <ol className="m-0 flex min-w-0 list-none items-center text-[13px]">
          {trail.map((crumb, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li
                key={`${crumb.label}-${index}`}
                className={`m-0 items-center ${
                  isLast ? "flex min-w-0" : "hidden shrink-0 lg:flex xl:hidden 2xl:flex"
                }`}
              >
                {isLast ? (
                  <span
                    aria-current="page"
                    className="truncate text-sm font-semibold text-white"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <>
                    {crumb.to ? (
                      <Link
                        to={crumb.to}
                        className="rounded text-white/70 hover:text-white"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-white/70">{crumb.label}</span>
                    )}
                    <span aria-hidden className="mx-2 text-white/35">
                      /
                    </span>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <HeaderSearch
        defaultScope={defaultScope}
        fieldRef={searchRef}
        className="relative hidden w-[300px] shrink xl:flex 2xl:w-[460px]"
      />
      <div className="relative flex shrink-0 items-center justify-end gap-1 sm:gap-1.5 2xl:flex-1">
        <IconButton
          label="Search products or orders"
          tone="inverse"
          aria-expanded={isSearchOpen}
          onClick={() => setIsSearchOpen(true)}
          className="xl:hidden"
        >
          <FiSearch aria-hidden className="size-4" />
        </IconButton>

        {isOrderRole && (
          <div className={COUNT_TRAY}>
            <HeaderCount
              label="Incomplete"
              value={incompleteCount}
              icon={<FiAlertTriangle className="size-4" />}
              tone={incompleteCount > 0 ? "alert" : "neutral"}
              to={ROUTES.ORDERS.INCOMPLETE({ status: "Pending" })}
            />
            <HeaderCount
              label="Pending"
              value={pendingCount}
              icon={<FiClock className="size-4" />}
              tone={pendingCount > 0 ? "warning" : "neutral"}
              to={ROUTES.ORDERS.FILTER({ orderStatus: "Pending" })}
            />
            <HeaderCount
              label="SMS"
              value={smsBalanceText}
              icon={<FiMessageSquare className="size-4" />}
              tone={isSmsBalanceLow ? "warning" : "neutral"}
              to={ROUTES.ELIT_BUZZ()}
              className="hidden lg:inline-flex"
            />
          </div>
        )}

        {isContentManager && (
          <HeaderCount
            label="Products"
            value={(overAllCount?.result?.totalProductCount ?? 0).toLocaleString()}
            icon={<FiShoppingBag className="size-4" />}
            to={ROUTES.PRODUCTS.FILTER({})}
          />
        )}

        <span aria-hidden className="mx-1.5 hidden h-6 w-px bg-white/15 sm:block" />

        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer"
          title="Visit site"
          aria-label="Visit site"
          className="hidden size-8 shrink-0 items-center justify-center rounded-md text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          <FiExternalLink aria-hidden className="size-4" />
        </a>

        {/* notifications (admins only) */}
        {NOTIFICATION_ROLES.includes(userDetails?.role ?? "") && (
          <NotificationBell />
        )}

        <Menu>
          <MenuButton
            aria-label={`Account menu${userDetails?.name ? `, ${userDetails.name}` : ""}`}
            className="ml-0.5 flex h-10 shrink-0 items-center gap-2.5 rounded-xl px-1.5 text-left transition-colors duration-150 hover:bg-white/10 data-open:bg-white/15"
          >
            <Avatar
              name={userDetails?.name}
              picture={userDetails?.profilePicture}
              className="size-8 text-xs ring-2 ring-white/25"
            />
            <span className="hidden max-w-32 min-w-0 flex-col 2xl:flex">
              <span className="truncate text-[13px] leading-4 font-semibold text-white">
                {userDetails?.name}
              </span>
              <span className="text-xs leading-4 text-white/70 first-letter:uppercase">
                {(userDetails?.role ?? "admin").replace("-", " ")}
              </span>
            </span>
            <FiChevronDown
              aria-hidden
              className="hidden size-3.5 text-white/70 sm:block"
            />
          </MenuButton>
          <MenuItems
            transition
            anchor={{ to: "bottom end", gap: 8, padding: 8 }}
            className="z-50 w-60 origin-top-right rounded-lg bg-white p-1 shadow-popover transition duration-150 outline-none data-closed:scale-98 data-closed:opacity-0"
          >
            <div className="px-2.5 py-2">
              <p className="truncate text-sm font-semibold text-gray-900">
                {userDetails?.name}
              </p>
              <p className="text-xs text-gray-500 first-letter:uppercase">
                {(userDetails?.role ?? "admin").replace("-", " ")}
              </p>
            </div>
            <MenuSeparator className="my-1 h-px bg-line" />
            <MenuItem>
              <Link to={ROUTES.PROFILE} className={MENU_ITEM}>
                <FiUser aria-hidden className="size-4 text-gray-400" /> Profile
              </Link>
            </MenuItem>
            <MenuItem>
              <Link to={ROUTES.CHANGE_PASSWORD} className={MENU_ITEM}>
                <FiKey aria-hidden className="size-4 text-gray-400" /> Change
                password
              </Link>
            </MenuItem>
            {isOrderRole ? (
              <MenuItem>
                <Link
                  to={ROUTES.ELIT_BUZZ()}
                  className={`${MENU_ITEM} lg:hidden`}
                >
                  <FiMessageSquare aria-hidden className="size-4 text-gray-400" />
                  SMS balance
                  <span
                    className={`ml-auto tabular-nums ${
                      isSmsBalanceLow ? "font-semibold text-red-700" : ""
                    }`}
                  >
                    {smsBalanceText}
                  </span>
                </Link>
              </MenuItem>
            ) : null}
            <MenuItem>
              <a
                href={siteUrl}
                target="_blank"
                rel="noreferrer"
                className={`${MENU_ITEM} sm:hidden`}
              >
                <FiExternalLink aria-hidden className="size-4 text-gray-400" />
                Visit site
              </a>
            </MenuItem>
            <MenuSeparator className="my-1 h-px bg-line" />
            <MenuItem>
              <button
                type="button"
                onClick={logOut}
                className="flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm text-red-700 data-focus:bg-red-50"
              >
                <FiLogOut aria-hidden className="size-4" /> Log out
              </button>
            </MenuItem>
          </MenuItems>
        </Menu>
      </div>

      {isSearchOpen ? (
        <div className="absolute inset-0 flex items-center bg-brand-700 px-2 sm:px-4 xl:hidden">
          <HeaderSearch
            defaultScope={defaultScope}
            autoFocus
            onClose={() => setIsSearchOpen(false)}
            className="flex-1"
          />
        </div>
      ) : null}
    </header>
  );
};

export default Navbar;
