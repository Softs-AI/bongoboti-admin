import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { AWS_IMAGE_URL, CLIENT_SIDE_URL } from "@/environment/environment";
import logo from "@/images/logo-white.png";
import { ROUTES } from "@/Routes";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import {
  ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
  type Dispatch,
} from "react";
import { BiKey } from "react-icons/bi";
import { FaMagnifyingGlass } from "react-icons/fa6";
import {
  FiAlertTriangle,
  FiChevronDown,
  FiClock,
  FiExternalLink,
  FiLogOut,
  FiMessageSquare,
  FiShoppingBag,
  FiUser,
} from "react-icons/fi";
import { GiHamburgerMenu } from "react-icons/gi";
import { logoutAdmin } from "@/utils/adminAuth";
import NotificationBell from "@/Components/NotificationComponents/NotificationBell";
import { NOTIFICATION_ROLES } from "@/Components/NotificationComponents/notificationUtils";
import { Link, useNavigate } from "react-router-dom";

const BRAND = "#8a1538";
const LOW_SMS_BALANCE = 100;

interface ChipTone {
  ping: string;
  dot: string;
  icon: string;
  value: string;
}

const TONES: Record<"red" | "orange" | "green", ChipTone> = {
  red: {
    ping: "bg-red-400",
    dot: "bg-red-500",
    icon: "bg-red-50 text-red-600",
    value: "text-red-600",
  },
  orange: {
    ping: "bg-orange-400",
    dot: "bg-orange-500",
    icon: "bg-orange-50 text-orange-600",
    value: "text-orange-600",
  },
  green: {
    ping: "bg-emerald-400",
    dot: "bg-emerald-500",
    icon: "bg-emerald-50 text-emerald-600",
    value: "text-emerald-700",
  },
};

interface CountChipProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone: ChipTone;
  alert?: boolean;
  onClick: () => void;
  className?: string;
}

/** Pill-shaped counter with a blinking indicator dot in its top-right corner. */
const CountChip = ({
  label,
  value,
  icon,
  tone,
  alert,
  onClick,
  className = "",
}: CountChipProps) => (
  <button
    type="button"
    onClick={onClick}
    title={`${label}: ${value}`}
    className={`relative flex cursor-pointer items-center gap-1.5 rounded-full bg-white/95 py-1 pr-2.5 pl-1 shadow-sm ring-1 ring-white/40 transition hover:-translate-y-px hover:bg-white hover:shadow-md ${className}`}
  >
    {alert ? (
      <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
        <span
          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${tone.ping}`}
        />
        <span
          className={`relative inline-flex h-2.5 w-2.5 rounded-full ring-2 ring-white ${tone.dot}`}
        />
      </span>
    ) : null}

    <span
      className={`flex size-6 shrink-0 items-center justify-center rounded-full ${tone.icon}`}
    >
      {icon}
    </span>

    <span className="flex flex-col items-start leading-none">
      <span className="hidden text-[9px] font-semibold tracking-wide text-gray-500 uppercase lg:block">
        {label}
      </span>
      <span className={`text-[13px] leading-tight font-bold ${tone.value}`}>
        {value}
      </span>
    </span>
  </button>
);

/**
 * High-priority counter for incomplete orders: a red warning pill whose
 * warning sign blinks and whose glow pulses all the time, so abandoned
 * checkouts are never missed.
 */
const PriorityAlertChip = ({
  label,
  value,
  onClick,
}: {
  label: string;
  value: number | string;
  onClick: () => void;
}) => (
  <button
    type="button"
    onClick={onClick}
    title={`${label}: ${value} — needs attention`}
    className="priority-alert relative flex cursor-pointer items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600 to-orange-500 py-1 pr-3 pl-1 text-white shadow-md ring-2 ring-white/70 transition hover:-translate-y-px hover:brightness-110"
  >
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-white text-red-600">
      <FiAlertTriangle className="priority-blink size-3.5" strokeWidth={2.75} />
    </span>
    <span className="flex flex-col items-start leading-none">
      <span className="hidden text-[9px] font-bold tracking-wide text-white/90 uppercase lg:block">
        {label}
      </span>
      <span className="text-[13px] leading-tight font-extrabold">{value}</span>
    </span>
    <FiAlertTriangle
      className="priority-blink -ml-0.5 size-3.5 text-yellow-200"
      strokeWidth={2.75}
      aria-hidden
    />
  </button>
);

interface Props {
  isSidebarOpen: boolean;
  setIsSidebarOpen: Dispatch<React.SetStateAction<boolean>>;
  overAllCount: OverAllCountResponseType;
}

const Navbar = ({ isSidebarOpen, setIsSidebarOpen, overAllCount }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const navigate = useNavigate();

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Search states
  const [productSearch, setProductSearch] = useState("");
  const [orderPhoneSearch, setOrderPhoneSearch] = useState("");

  const menuRef = useRef<HTMLDivElement>(null);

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
  const isSmsBalanceLow = smsBalance < LOW_SMS_BALANCE;

  const pendingCount = overAllCount?.result?.pendingOrderCount ?? 0;
  const incompleteCount = overAllCount?.result?.incompleteOrderCount ?? 0;

  const logOut = () => {
    logoutAdmin(navigate);
  };

  // Product Search
  const handleProductSearch = () => {
    if (!productSearch.trim()) return;

    navigate(
      ROUTES.PRODUCTS.FILTER({
        name: productSearch.trim(),
      })
    );
  };

  // Order Search
  const handleOrderSearch = () => {
    if (!orderPhoneSearch.trim()) return;

    navigate(
      ROUTES.ORDERS.FILTER({
        phoneNumber: orderPhoneSearch.trim(),
      })
    );
  };

  const getProfileImage = () => {
    if (!userDetails?.profilePicture) {
      return "https://png.pngtree.com/element_our/20190604/ourmid/pngtree-user-avatar-boy-image_1482937.jpg";
    }
    return userDetails.profilePicture.includes("http")
      ? userDetails.profilePicture
      : `${AWS_IMAGE_URL}/${userDetails.profilePicture}`;
  };

  // Close dropdown outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <nav className="bg-primary h-full px-2 shadow-md md:px-4">
      <div className="flex h-full items-center justify-between gap-2">
        {/* ------------------------------ left side ------------------------------ */}
        <div className="flex min-w-0 items-center gap-2 md:gap-3">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="cursor-pointer rounded-lg p-1.5 text-white transition hover:bg-white/15 md:hidden"
            aria-label="Toggle sidebar"
          >
            <GiHamburgerMenu className="size-5" />
          </button>

          <Link to={ROUTES.HOME} className="block shrink-0 md:hidden">
            <img
              src={logo}
              alt="bongoboti"
              className="h-[30px] w-[100px] rounded object-contain"
            />
          </Link>

          {/* search cluster */}
          <div className="hidden items-center gap-2 min-[1200px]:flex">
            <div className="group relative">
              <FaMagnifyingGlass className="pointer-events-none absolute top-1/2 left-3 size-3 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search product name"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleProductSearch()}
                className="w-[190px] rounded-full bg-white/95 py-1.5 pr-14 pl-8 text-xs text-gray-800 shadow-sm ring-1 ring-white/40 outline-none transition focus:w-[220px] focus:bg-white focus:ring-2 focus:ring-white"
              />
              <button
                type="button"
                onClick={handleProductSearch}
                className="absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold text-white transition hover:opacity-90"
                style={{ backgroundColor: BRAND }}
                aria-label="Search product"
              >
                GO
              </button>
            </div>

            <div className="group relative">
              <FaMagnifyingGlass className="pointer-events-none absolute top-1/2 left-3 size-3 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search order phone"
                value={orderPhoneSearch}
                onChange={(e) => setOrderPhoneSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleOrderSearch()}
                className="w-[190px] rounded-full bg-white/95 py-1.5 pr-14 pl-8 text-xs text-gray-800 shadow-sm ring-1 ring-white/40 outline-none transition focus:w-[220px] focus:bg-white focus:ring-2 focus:ring-white"
              />
              <button
                type="button"
                onClick={handleOrderSearch}
                className="absolute top-1/2 right-1 -translate-y-1/2 cursor-pointer rounded-full px-2.5 py-1 text-[10px] font-bold text-white transition hover:opacity-90"
                style={{ backgroundColor: BRAND }}
                aria-label="Search order by phone"
              >
                GO
              </button>
            </div>
          </div>
        </div>

        {/* ----------------------------- right side ----------------------------- */}
        <div className="flex items-center gap-1.5 md:gap-2">
          {isOrderRole && (
            <>
              {/* Highest priority: always first, always blinking. */}
              <PriorityAlertChip
                label="Incomplete"
                value={incompleteCount}
                onClick={() =>
                  navigate(ROUTES.ORDERS.INCOMPLETE({ status: "Pending" }))
                }
              />

              <CountChip
                label="Pending"
                value={pendingCount}
                icon={<FiClock className="size-3.5" />}
                tone={TONES.red}
                alert={pendingCount > 0}
                onClick={() =>
                  navigate(ROUTES.ORDERS.FILTER({ orderStatus: "Pending" }))
                }
              />


              <CountChip
                label="SMS Balance"
                value={smsBalance.toLocaleString()}
                icon={<FiMessageSquare className="size-3.5" />}
                tone={isSmsBalanceLow ? TONES.red : TONES.green}
                alert={isSmsBalanceLow}
                onClick={() => navigate(ROUTES.ELIT_BUZZ())}
                className="hidden sm:flex"
              />
            </>
          )}

          {isContentManager && (
            <CountChip
              label="Products"
              value={overAllCount?.result?.totalProductCount ?? 0}
              icon={<FiShoppingBag className="size-3.5" />}
              tone={TONES.green}
              onClick={() => navigate(ROUTES.PRODUCTS.FILTER({}))}
            />
          )}

          {/* visit site */}
          <a
            href={CLIENT_SIDE_URL || "/"}
            target="_blank"
            rel="noreferrer"
            title="Visit site"
            className="group hidden cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white hover:shadow-md sm:inline-flex"
          >
            <FiExternalLink className="size-3.5 transition group-hover:text-[#8a1538]" />
            <span className="hidden transition group-hover:text-[#8a1538] lg:inline">
              Visit Site
            </span>
          </a>

          {/* notifications (admins only) */}
          {NOTIFICATION_ROLES.includes(userDetails?.role ?? "") && (
            <NotificationBell />
          )}

          {/* profile pill */}
          <div className="relative flex items-center" ref={menuRef}>
            <button
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="flex cursor-pointer items-center gap-2 rounded-full bg-white/15 py-1 pr-2 pl-1 ring-1 ring-white/30 backdrop-blur transition hover:bg-white/25"
            >
              <img
                src={getProfileImage()}
                alt="profile"
                className="size-7 rounded-full object-cover ring-2 ring-white/70"
              />
              <span className="hidden max-w-[130px] flex-col items-start leading-none lg:flex">
                <span className="w-full truncate text-xs font-semibold text-white">
                  {userDetails?.name}
                </span>
                <span className="text-[10px] text-white/70 capitalize">
                  {userDetails?.role ?? "admin"}
                </span>
              </span>
              <FiChevronDown
                className={`size-3.5 text-white/80 transition-transform duration-200 ${
                  isMenuOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isMenuOpen && (
              <div className="absolute top-12 right-0 z-50 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">
                <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50/80 px-4 py-3">
                  <img
                    src={getProfileImage()}
                    alt="profile"
                    className="size-10 rounded-full object-cover ring-2 ring-[#8a1538]/30"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {userDetails?.name}
                    </p>
                    <p className="mt-0.5 inline-block rounded-full bg-[#8a1538]/10 px-2 py-0.5 text-[10px] font-medium text-[#8a1538] capitalize">
                      {userDetails?.role ?? "admin"}
                    </p>
                  </div>
                </div>

                <div className="p-1.5">
                  <Link
                    to={ROUTES.PROFILE}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FiUser className="size-4" /> Profile
                  </Link>
                  <Link
                    to={ROUTES.CHANGE_PASSWORD}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-[#8a1538]/10 hover:text-[#8a1538]"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <BiKey className="size-4" /> Change Password
                  </Link>
                  <a
                    href={CLIENT_SIDE_URL || "/"}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-gray-700 transition-colors hover:bg-[#8a1538]/10 hover:text-[#8a1538] sm:hidden"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <FiExternalLink className="size-4" /> Visit Site
                  </a>
                </div>

                <button
                  type="button"
                  onClick={logOut}
                  className="flex w-full cursor-pointer items-center gap-2.5 border-t border-gray-100 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <FiLogOut className="size-4" /> Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
