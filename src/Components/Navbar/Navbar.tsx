import NotificationBell from "@/Components/NotificationComponents/NotificationBell";
import { NOTIFICATION_ROLES } from "@/Components/NotificationComponents/notificationUtils";
import { Avatar, IconButton, Menu, Motif, formatNumber } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { CLIENT_SIDE_URL } from "@/environment/environment";
import logo from "@/images/logo-white.png";
import { ROUTES } from "@/Routes";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { logoutAdmin } from "@/utils/adminAuth";
import { useQuery } from "@tanstack/react-query";
import { ReactNode, useContext, useEffect, useRef, useState } from "react";
import {
  FiAlertTriangle,
  FiArrowLeft,
  FiChevronDown,
  FiClock,
  FiExternalLink,
  FiKey,
  FiLogOut,
  FiMessageSquare,
  FiSearch,
  FiShoppingBag,
  FiSidebar,
  FiUser,
} from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getBreadcrumb } from "./breadcrumb";
import HeaderSearch from "./HeaderSearch";

const LOW_SMS_BALANCE = 100;

interface HeaderCountProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  to: string;
  /** Colours the icon only, so the page's primary button stays the loudest. */
  tone?: "alert" | "warning" | "neutral";
  className?: string;
}

/** The icon chip carries the state; the text stays white in every tone. */
const COUNT_TONES: Record<NonNullable<HeaderCountProps["tone"]>, string> = {
  alert: "bg-red-300/20 text-red-300",
  warning: "bg-amber-300/20 text-amber-300",
  neutral: "bg-white/12 text-white/85",
};

/** Live figure in the header that links to the list behind it. */
const HeaderCount = ({
  label,
  value,
  icon,
  to,
  tone = "neutral",
  className = "",
}: HeaderCountProps) => (
  <Link
    to={to}
    title={`${label}: ${value}`}
    aria-label={`${label}: ${value}`}
    className={`group h-8 shrink-0 items-center gap-2 rounded-md px-1.5 whitespace-nowrap transition-colors duration-150 hover:bg-white/10 lg:h-9 lg:gap-2.5 lg:pr-3.5 ${
      className || "inline-flex"
    }`}
  >
    <span
      aria-hidden
      className={`flex size-6 shrink-0 items-center justify-center rounded-sm lg:size-7 ${COUNT_TONES[tone]}`}
    >
      {icon}
    </span>
    <span className="flex flex-col">
      <span className="hidden text-xs leading-4 text-white/70 transition-colors duration-150 group-hover:text-white lg:block">
        {label}
      </span>
      <span className="text-sm leading-4 font-semibold text-white tabular-nums lg:text-heading lg:leading-5">
        {value}
      </span>
    </span>
  </Link>
);

/** One tray for the figures, so they read as a group. */
const COUNT_TRAY =
  "flex shrink-0 items-center gap-1 rounded-lg bg-brand-900/35 p-0.5 ring-1 ring-white/12 ring-inset lg:p-1";

interface Props {
  isDesktop: boolean;
  /** A record or a form on a phone: shows Back instead of the logo. */
  isInnerPage: boolean;
  isSidebarOpen: boolean;
  /** Toggles the rail; small screens open the menu from the tab bar. */
  onToggleSidebar: () => void;
  overAllCount: OverAllCountResponseType;
}

const Navbar = ({
  isDesktop,
  isInnerPage,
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

  // Not every SMS gateway reports a balance.
  const smsBalance: number | null = smsData?.result?.balance ?? null;
  const isSmsBalanceLow = smsBalance !== null && Number(smsBalance) < LOW_SMS_BALANCE;
  const smsBalanceText = smsBalance === null ? "–" : formatNumber(Number(smsBalance));

  const pendingCount = overAllCount?.result?.pendingOrderCount ?? 0;
  const incompleteCount = overAllCount?.result?.incompleteOrderCount ?? 0;

  const logOut = () => {
    logoutAdmin(navigate);
  };
  const roleName = (role ?? "admin").replace("-", " ");

  // The page names itself in its h1; the bar only shows what is above it.
  const parents = getBreadcrumb(location.pathname, location.search).slice(
    0,
    -1,
  );
  const defaultScope =
    role === "biller" || role === "manager" ? "orders" : "products";
  const siteUrl = CLIENT_SIDE_URL || "/";
  const parent = [...parents].reverse().find((crumb) => crumb.to);
  // A page opened from a link has nothing to go back to: use its parent.
  const goBack = () => {
    if (location.key === "default") navigate(parent?.to ?? "/");
    else navigate(-1);
  };

  return (
    <header className="relative z-20 box-content flex h-(--header-h) shrink-0 items-center gap-1 bg-brand-700 px-2 pt-[env(safe-area-inset-top)] text-white shadow-[0_1px_0_0_var(--color-brand-800),0_6px_16px_-8px_rgb(45_22_28/0.35)] sm:gap-2 sm:px-4 lg:px-5 [&_:focus-visible]:outline-white">
      <Motif size={44} className="text-white/6" />

      {isDesktop ? (
        <IconButton
          label={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          tone="inverse"
          size="md"
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          onClick={onToggleSidebar}
        >
          <FiSidebar aria-hidden className="size-4" />
        </IconButton>
      ) : isInnerPage ? (
        <button
          type="button"
          onClick={goBack}
          className="relative flex h-10 min-w-0 items-center gap-2 rounded-md pr-2 pl-1.5 text-sm font-medium text-white transition-colors duration-150 active:bg-white/15"
        >
          <FiArrowLeft aria-hidden className="size-5 shrink-0" />
          <span className="truncate">Back</span>
        </button>
      ) : (
        <Link
          to="/"
          aria-label="Home"
          className="relative shrink-0 rounded-md px-1.5"
        >
          <img src={logo} alt="" className="h-7 w-auto" />
        </Link>
      )}

      <div className="relative min-w-0 flex-1">
        {parents.length ? (
          <nav
            aria-label="Breadcrumb"
            className="hidden lg:block xl:max-2xl:hidden"
          >
            <ol className="m-0 flex min-w-0 list-none items-center text-ui whitespace-nowrap">
              {parents.map((crumb, index) => (
                <li
                  key={`${crumb.label}-${index}`}
                  className="m-0 flex min-w-0 items-center"
                >
                  {index ? (
                    <span aria-hidden className="mx-2 text-white/35">
                      /
                    </span>
                  ) : null}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className="truncate rounded-sm text-white/80 transition-colors duration-150 hover:text-white"
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="truncate text-white/70">
                      {crumb.label}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        ) : null}
      </div>

      <HeaderSearch
        defaultScope={defaultScope}
        fieldRef={searchRef}
        className="relative hidden w-[300px] shrink xl:flex 2xl:w-[460px]"
      />
      <div className="relative flex min-w-max shrink-0 items-center justify-end gap-1 sm:gap-1.5 2xl:flex-1">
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
              icon={<FiAlertTriangle className="size-3.5 lg:size-4" />}
              tone={incompleteCount > 0 ? "alert" : "neutral"}
              to={ROUTES.ORDERS.INCOMPLETE({ status: "Pending" })}
            />
            <HeaderCount
              label="Pending"
              value={pendingCount}
              icon={<FiClock className="size-3.5 lg:size-4" />}
              tone={pendingCount > 0 ? "warning" : "neutral"}
              to={ROUTES.ORDERS.FILTER({ orderStatus: "Pending" })}
            />
            <HeaderCount
              label="SMS"
              value={smsBalanceText}
              icon={<FiMessageSquare className="size-3.5 lg:size-4" />}
              tone={isSmsBalanceLow ? "warning" : "neutral"}
              to={ROUTES.ELIT_BUZZ()}
              className="hidden lg:inline-flex"
            />
          </div>
        )}

        {isContentManager && (
          <HeaderCount
            label="Products"
            value={formatNumber(overAllCount?.result?.totalProductCount)}
            icon={<FiShoppingBag className="size-3.5 lg:size-4" />}
            to={ROUTES.PRODUCTS.FILTER({})}
          />
        )}

        <span
          aria-hidden
          className="mx-1.5 hidden h-6 w-px bg-white/15 sm:block"
        />

        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer"
          title="Visit site"
          aria-label="Visit site"
          className="hidden size-(--control-sm) shrink-0 items-center justify-center rounded-md text-white/80 transition-colors duration-150 hover:bg-white/10 hover:text-white sm:inline-flex"
        >
          <FiExternalLink aria-hidden className="size-4" />
        </a>

        {/* notifications (admins only) */}
        {NOTIFICATION_ROLES.includes(userDetails?.role ?? "") && (
          <NotificationBell />
        )}

        <Menu
          gap={8}
          width="w-60"
          trigger={
            <button
              type="button"
              aria-label={`Account menu${userDetails?.name ? `, ${userDetails.name}` : ""}`}
              className="ml-0.5 flex h-10 shrink-0 items-center gap-2.5 rounded-lg px-1.5 text-left transition-colors duration-150 hover:bg-white/10 data-open:bg-white/15"
            >
              <Avatar
                name={userDetails?.name}
                picture={userDetails?.profilePicture}
                className="ring-2 ring-white/25"
              />
              <span className="hidden max-w-32 min-w-0 flex-col 2xl:flex">
                <span className="truncate text-ui leading-4 font-semibold text-white">
                  {userDetails?.name}
                </span>
                <span className="text-xs leading-4 whitespace-nowrap text-white/70 first-letter:uppercase">
                  {roleName}
                </span>
              </span>
              <FiChevronDown
                aria-hidden
                className="hidden size-3.5 text-white/70 sm:block"
              />
            </button>
          }
          header={
            <>
              <p className="truncate text-sm font-semibold text-gray-900">
                {userDetails?.name}
              </p>
              <p className="text-xs text-gray-500 first-letter:uppercase">
                {roleName}
              </p>
            </>
          }
          groups={[
            [
              {
                key: "profile",
                label: "Profile",
                icon: <FiUser />,
                to: ROUTES.PROFILE,
              },
              {
                key: "password",
                label: "Update password",
                icon: <FiKey />,
                to: ROUTES.CHANGE_PASSWORD,
              },
              {
                key: "sms",
                label: "SMS balance",
                icon: <FiMessageSquare />,
                to: ROUTES.ELIT_BUZZ(),
                hidden: !isOrderRole,
                className: "lg:hidden",
                aside: (
                  <span
                    className={
                      isSmsBalanceLow ? "font-semibold text-red-700" : ""
                    }
                  >
                    {smsBalanceText}
                  </span>
                ),
              },
              {
                key: "site",
                label: "Visit site",
                icon: <FiExternalLink />,
                to: siteUrl,
                newTab: true,
                className: "sm:hidden",
              },
            ],
            [
              {
                key: "logout",
                label: "Log out",
                icon: <FiLogOut />,
                danger: true,
                onClick: logOut,
              },
            ],
          ]}
        />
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
