import NotificationBell from "@/Components/NotificationComponents/NotificationBell";
import { NOTIFICATION_ROLES } from "@/Components/NotificationComponents/notificationUtils";
import { IconButton } from "@/Components/ui";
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
import { ReactNode, useContext, useState } from "react";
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
  /** `alert` is solid red and reserved for incomplete orders. */
  tone?: "alert" | "warning" | "danger" | "neutral";
  className?: string;
}

const COUNT_TONES: Record<
  NonNullable<HeaderCountProps["tone"]>,
  { wrap: string; icon: string; value: string }
> = {
  alert: {
    wrap: "bg-red-600 font-semibold text-white hover:bg-red-700",
    icon: "",
    value: "",
  },
  danger: {
    wrap: "font-medium text-red-700 hover:bg-red-50",
    icon: "",
    value: "font-semibold",
  },
  warning: {
    wrap: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    icon: "text-amber-600",
    value: "font-semibold text-gray-900",
  },
  neutral: {
    wrap: "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
    icon: "text-gray-400",
    value: "font-medium text-gray-900",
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
      className={`h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] whitespace-nowrap lg:px-2.5 ${style.wrap} ${
        className || "inline-flex"
      }`}
    >
      <span aria-hidden className={style.icon}>
        {icon}
      </span>
      <span className="hidden lg:inline">{label}</span>
      <span className={`tabular-nums ${style.value}`}>{value}</span>
    </Link>
  );
};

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
    <header className="relative z-20 flex h-(--header-h) shrink-0 items-center gap-1 border-b border-line bg-white px-2 sm:gap-2 sm:px-4">
      <IconButton
        label={toggleLabel}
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

      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="m-0 flex min-w-0 list-none items-center text-[13px]">
          {trail.map((crumb, index) => {
            const isLast = index === trail.length - 1;
            return (
              <li
                key={`${crumb.label}-${index}`}
                className={`m-0 items-center ${
                  isLast ? "flex min-w-0" : "hidden shrink-0 md:flex"
                }`}
              >
                {isLast ? (
                  <span
                    aria-current="page"
                    className="truncate font-medium text-gray-900"
                  >
                    {crumb.label}
                  </span>
                ) : (
                  <>
                    {crumb.to ? (
                      <Link
                        to={crumb.to}
                        className="rounded text-gray-500 hover:text-gray-900"
                      >
                        {crumb.label}
                      </Link>
                    ) : (
                      <span className="text-gray-500">{crumb.label}</span>
                    )}
                    <span aria-hidden className="mx-2 text-gray-300">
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
        className="hidden w-[320px] shrink xl:flex 2xl:w-[380px]"
      />
      <IconButton
        label="Search products or orders"
        aria-expanded={isSearchOpen}
        onClick={() => setIsSearchOpen(true)}
        className="xl:hidden"
      >
        <FiSearch aria-hidden className="size-4" />
      </IconButton>

      {isOrderRole && (
        <>
          <HeaderCount
            label="Incomplete"
            value={incompleteCount}
            icon={<FiAlertTriangle className="size-3.5" />}
            tone={incompleteCount > 0 ? "alert" : "neutral"}
            to={ROUTES.ORDERS.INCOMPLETE({ status: "Pending" })}
          />
          <HeaderCount
            label="Pending"
            value={pendingCount}
            icon={<FiClock className="size-3.5" />}
            tone={pendingCount > 0 ? "warning" : "neutral"}
            to={ROUTES.ORDERS.FILTER({ orderStatus: "Pending" })}
          />
          <HeaderCount
            label="SMS"
            value={smsBalanceText}
            icon={<FiMessageSquare className="size-3.5" />}
            tone={isSmsBalanceLow ? "danger" : "neutral"}
            to={ROUTES.ELIT_BUZZ()}
            className="hidden sm:inline-flex"
          />
        </>
      )}

      {isContentManager && (
        <HeaderCount
          label="Products"
          value={(overAllCount?.result?.totalProductCount ?? 0).toLocaleString()}
          icon={<FiShoppingBag className="size-3.5" />}
          to={ROUTES.PRODUCTS.FILTER({})}
        />
      )}

      <span aria-hidden className="mx-1 hidden h-5 w-px bg-line sm:block" />

      <a
        href={siteUrl}
        target="_blank"
        rel="noreferrer"
        title="Visit site"
        aria-label="Visit site"
        className="hidden size-8 shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors duration-150 hover:bg-gray-100 hover:text-gray-900 sm:inline-flex"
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
          className="flex h-9 shrink-0 items-center gap-1 rounded-md px-1 transition-colors duration-150 hover:bg-gray-100 data-open:bg-gray-100"
        >
          <Avatar
            name={userDetails?.name}
            picture={userDetails?.profilePicture}
            className="size-7 text-2xs"
          />
          <FiChevronDown
            aria-hidden
            className="hidden size-3.5 text-gray-400 sm:block"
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
                className={`${MENU_ITEM} sm:hidden`}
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

      {isSearchOpen ? (
        <div className="absolute inset-0 flex items-center bg-white px-2 sm:px-4 xl:hidden">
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
