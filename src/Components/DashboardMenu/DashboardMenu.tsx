import { ContextDataType, DataContext } from "@/Context/DataProvider";
import logo from "@/images/logo-white.png";
import { ROUTES } from "@/Routes";
import { logoutAdmin } from "@/utils/adminAuth";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { Dispatch, useContext, useEffect, useRef, useState } from "react";
import {
  BiCustomize,
  BiHeart,
  BiHome,
  BiKey,
  BiShield,
  BiSolidOffer,
  BiSolidReport,
  BiVideo,
  BiX,
} from "react-icons/bi";
import {
  BsBag,
  BsCalendarMonth,
  BsCalendarWeek,
  BsCartCheck,
  BsShop,
} from "react-icons/bs";
import { CgProfile } from "react-icons/cg";
import { DiSublime } from "react-icons/di";
import {
  FaBloggerB,
  FaFlag,
  FaHistory,
  FaProductHunt,
  FaShopify,
  FaUsers,
} from "react-icons/fa";
import {
  FaCalendarDays,
  FaCodeCompare,
  FaScroll,
  FaMessage,
} from "react-icons/fa6";
import {
  FiActivity,
  FiBell,
  FiSearch,
  FiSettings,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { GiCalendarHalfYear, GiTatteredBanner } from "react-icons/gi";
import { GrUserAdmin } from "react-icons/gr";
import { ImWarning } from "react-icons/im";
import {
  MdCategory,
  MdKeyboardArrowRight,
  MdOutlineDashboard,
  MdOutlinePayment,
  MdOutlineRateReview,
  MdOutlineSort,
  MdTypeSpecimen,
} from "react-icons/md";
import { RiCoupon2Fill } from "react-icons/ri";
import { SiBloglovin, SiBrandfolder } from "react-icons/si";
import { TbCirclePlus } from "react-icons/tb";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LogoutSection from "./LogoutSection";

interface Props {
  accessToken: string;
  isSidebarOpen: boolean;
  setIsSidebarOpen: Dispatch<React.SetStateAction<boolean>>;
  overAllCount: OverAllCountResponseType;
}

type MenuItem = {
  key: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  roles?: string[];
  children?: MenuItem[];
};

const getBasePath = (url?: string) => {
  if (!url) return "";
  return url.split("?")[0];
};

/* Sidebar segments, in display order. Each top-level menu key is assigned to
   one segment below; anything unassigned falls into "More". */
const SECTIONS: { key: string; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "sales", label: "Sales" },
  { key: "catalog", label: "Catalog" },
  { key: "storefront", label: "Storefront & Content" },
  { key: "customers", label: "Customers & Growth" },
  { key: "admin", label: "Admin & Security" },
  { key: "account", label: "Account" },
  { key: "more", label: "More" },
];

const SECTION_OF: Record<string, string> = {
  dashboard: "overview",
  payments: "overview",
  orders: "sales",
  reports: "sales",
  coupons: "sales",
  unsuccessItems: "sales",
  products: "catalog",
  landing: "catalog",
  "product-reviews": "catalog",
  "product-sorting": "catalog",
  comparison: "catalog",
  Offers: "storefront",
  blogs: "storefront",
  "media-center": "storefront",
  customers: "customers",
  affiliate: "customers",
  "elit-buzz": "customers",
  "bongobotika-chats": "customers",
  "search-queries": "customers",
  fraud: "admin",
  "system-health": "admin",
  history: "admin",
  notifications: "admin",
  admins: "admin",
  "admin-sessions": "admin",
  settings: "admin",
  profile: "account",
  "update-password": "account",
};

const matches = (label: string, query: string) =>
  label.toLowerCase().includes(query);

const DashboardMenu = ({ accessToken, overAllCount }: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const searchParams = new URLSearchParams(location.search);
  const type = searchParams.get("type") ?? "";
  const [expandedItems, setExpandedItems] = useState("");
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  const fakeMenuData: MenuItem[] = [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <MdOutlineDashboard size={16} />,
      href: ROUTES.HOME,
      roles: ["super-admin", "admin"],
    },
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <MdOutlineDashboard size={16} />,
      href: ROUTES.AFFILIATE.HOME,
      roles: ["collaborator"],
    },
    {
      key: "payments",
      label: "Payments",
      icon: <MdOutlinePayment size={16} />,
      href: ROUTES.AFFILIATE.PAYMENTS,
      roles: ["collaborator"],
    },
    {
      key: "reports",
      label: "Reports",
      icon: <BiSolidReport size={16} />,
      roles: ["super-admin", "admin", "biller"],
      children: [
        {
          key: "daily",
          label: "Daily",
          icon: <FaCalendarDays size={13} />,
          href: ROUTES.REPORTS("daily"),
        },
        {
          key: "weekly",
          label: "Weekly",
          icon: <BsCalendarWeek size={13} />,
          href: ROUTES.REPORTS("weekly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "monthly",
          label: "Monthly",
          icon: <BsCalendarMonth size={13} />,
          href: ROUTES.REPORTS("monthly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "yearly",
          label: "Yearly",
          icon: <GiCalendarHalfYear size={13} />,
          href: ROUTES.REPORTS("yearly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "custom",
          label: "Custom",
          icon: <BiCustomize size={13} />,
          href: ROUTES.REPORTS("custom"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "product-report",
          label: "Product Report",
          icon: <FaProductHunt size={13} />,
          href: ROUTES.PRODUCT_WISE_SALES,
        },
        {
          key: "order-comparison",
          label: "Comparison",
          icon: <FaCodeCompare size={13} />,
          href: ROUTES.ORDER_COMPARISON,
          roles: ["super-admin", "admin"],
        },
      ],
    },
    {
      key: "products",
      label: `Products${
        overAllCount?.result?.totalProductCount
          ? ` (${overAllCount.result.totalProductCount})`
          : ""
      }`,
      icon: <BsShop size={16} />,
      roles: ["super-admin", "admin", "content-manager"],
      children: [
        {
          key: "products",
          label: `All Products${
            overAllCount?.result?.totalProductCount
              ? ` (${overAllCount.result.totalProductCount})`
              : ""
          }`,
          icon: <FaProductHunt size={13} />,
          href: ROUTES.PRODUCTS.HOME,
        },
        {
          key: "brands",
          label: "Brands",
          icon: <SiBrandfolder size={13} />,
          href: ROUTES.BRANDS,
        },
        {
          key: "product-types",
          label: "Product Types",
          icon: <MdTypeSpecimen size={13} />,
          href: ROUTES.PRODUCT_TYPES,
        },
        {
          key: "categories",
          label: "Categories",
          icon: <MdCategory size={13} />,
          href: ROUTES.CATEGORIES,
        },
        {
          key: "sub-categories",
          label: "Sub Categories",
          icon: <DiSublime size={13} />,
          href: ROUTES.SUB_CATEGORIES,
        },
        {
          key: "countries",
          label: "Regions / Weaves",
          icon: <FaFlag size={13} />,
          href: ROUTES.COUNTRIES,
        },
        {
          key: "occasions",
          label: "Occasions",
          icon: <FaCalendarDays size={13} />,
          href: ROUTES.OCCASIONS,
        },
        {
          key: "fabrics",
          label: "Fabrics",
          icon: <FaScroll size={13} />,
          href: ROUTES.FABRICS,
        },
        {
          key: "add-new",
          label: "Add Product",
          icon: <TbCirclePlus size={13} />,
          href: ROUTES.PRODUCTS.ADD_NEW,
        },
      ],
    },
    {
      key: "landing",
      label: "Landing Pages",
      icon: <FaShopify size={16} />,
      href: ROUTES.PRODUCTS.LANDING("1"),
      roles: ["super-admin", "admin"],
    },
    {
      key: "product-reviews",
      label: `Reviews${
        overAllCount?.result?.pendingReviewsCount
          ? ` (${overAllCount.result.pendingReviewsCount})`
          : " (0)"
      }`,
      icon: <MdOutlineRateReview size={16} />,
      href: ROUTES.PRODUCTS.REVIEWS({ page: 1 }),
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "product-sorting",
      label: "Product Sorting",
      icon: <MdOutlineSort size={16} />,
      href: ROUTES.PRODUCTS.SORTING,
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "Offers",
      label: "Homepage Setup",
      icon: <BiSolidOffer size={16} />,
      roles: ["super-admin", "admin"],
      children: [
        {
          key: "banners",
          label: "Banners",
          icon: <GiTatteredBanner size={13} />,
          href: ROUTES.BANNERS,
        },
        {
          key: "special-offer",
          label: "Upper Offers",
          icon: <FaProductHunt size={13} />,
          href: ROUTES.OFFERS.SPECIAL_OFFER,
        },
        {
          key: "home-content",
          label: "Home Content",
          icon: <BiHome size={13} />,
          href: ROUTES.HOMEPAGE,
        },
        {
          key: "reels",
          label: "Reels",
          icon: <BiVideo size={13} />,
          href: ROUTES.REELS,
        },
      ],
    },
    {
      key: "orders",
      label: `Orders${
        Number(
          Number(overAllCount?.result?.pendingOrderCount) +
            Number(overAllCount?.result?.incompleteOrderCount),
        )
          ? ` (${
              Number(overAllCount?.result?.pendingOrderCount) +
              Number(overAllCount?.result?.incompleteOrderCount)
            })`
          : " (0)"
      }`,
      icon: <BsCartCheck size={16} />,
      roles: ["super-admin", "admin", "biller", "manager"],
      children: [
        {
          key: "all-orders",
          label: `All Orders${
            overAllCount?.result?.pendingOrderCount
              ? ` (${overAllCount.result.pendingOrderCount})`
              : " (0)"
          }`,
          icon: <BsCartCheck size={13} />,
          href: ROUTES.ORDERS.HOME,
        },
        {
          key: "incomplete-orders",
          label: `Incomplete${
            overAllCount?.result?.incompleteOrderCount
              ? ` (${overAllCount.result.incompleteOrderCount})`
              : " (0)"
          }`,
          icon: <BiX size={13} />,
          href: ROUTES.ORDERS.INCOMPLETE({ page: 1 }),
        },
        {
          key: "advance-payments",
          label: "Advance Payments",
          icon: <MdOutlinePayment size={13} />,
          href: ROUTES.ORDERS.ADVANCE_PAYMENTS({ status: "pending" }),
          roles: ["super-admin", "admin", "biller", "manager"],
        },
        {
          key: "add-order",
          label: "Add Order",
          icon: <TbCirclePlus size={13} />,
          href: ROUTES.ORDERS.ADD_NEW,
        },
      ],
    },
    {
      key: "unsuccessItems",
      label: "Unsuccess Items",
      icon: <ImWarning size={16} />,
      roles: ["super-admin", "admin", "biller"],
      children: [
        {
          key: "wishlist",
          label: "Wishlist",
          icon: <BiHeart size={13} />,
          href: ROUTES.UNSUCCESS_WISHLIST({ page: 1 }),
        },
        {
          key: "cart",
          label: "Cart",
          icon: <BsCartCheck size={13} />,
          href: ROUTES.UNSUCCESS_CART({ page: 1 }),
        },
        {
          key: "checkout",
          label: "Checkout",
          icon: <BsBag size={13} />,
          href: ROUTES.UNSUCCESS_CHECKOUT({ page: 1 }),
        },
      ],
    },
    {
      key: "affiliate",
      label: "Affiliate",
      icon: <RiCoupon2Fill size={16} />,
      roles: ["super-admin", "admin"],
      children: [
        {
          key: "users",
          label: "Affiliate Users",
          icon: <FaUsers size={13} />,
          href: ROUTES.AFFILIATE.USERS,
        },
        {
          key: "dashboard",
          label: "Dashboard",
          icon: <MdOutlineDashboard size={13} />,
          href: ROUTES.AFFILIATE.HOME,
        },
        {
          key: "payments",
          label: "Payments",
          icon: <MdOutlinePayment size={13} />,
          href: ROUTES.AFFILIATE.PAYMENTS,
        },
      ],
    },
    {
      key: "coupons",
      label: "Coupons",
      icon: <RiCoupon2Fill size={16} />,
      roles: ["super-admin", "admin", "collaborator"],
      children: [
        {
          key: "coupon-codes",
          label: "Coupon Codes",
          icon: <RiCoupon2Fill size={13} />,
          href: ROUTES.COUPON_CODES,
        },
        {
          key: "coupon-orders",
          label: "Coupon Orders",
          icon: <BsCartCheck size={13} />,
          href: ROUTES.COUPON_ORDERS,
        },
      ],
    },
    {
      key: "blogs",
      label: "Blogs",
      icon: <FaBloggerB size={16} />,
      roles: ["super-admin", "admin", "manager", "content-manager"],
      children: [
        {
          key: "blog-categories",
          label: "Blog Categories",
          icon: <SiBloglovin size={13} />,
          href: ROUTES.BLOGS.CATEGORIES,
        },
        {
          key: "blogs",
          label: "Posts",
          icon: <FaBloggerB size={13} />,
          href: ROUTES.BLOGS.HOME,
        },
        {
          key: "blog-authors",
          label: "Authors",
          icon: <FiUsers size={13} />,
          href: ROUTES.BLOGS.AUTHORS,
        },
      ],
    },
    {
      key: "fraud",
      label: "Fraud Check",
      icon: <BiShield size={16} />,
      href: ROUTES.FRAUD_CHECK,
      roles: ["super-admin", "admin", "biller", "content-manager"],
    },
    {
      key: "media-center",
      label: "Media Center",
      icon: <BiVideo size={16} />,
      href: ROUTES.MEDIA_CENTER,
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "system-health",
      label: "System Health",
      icon: <FiActivity size={16} />,
      href: ROUTES.SYSTEM_HEALTH,
      roles: ["super-admin", "admin"],
    },
    {
      key: "search-queries",
      label: "Search Queries",
      icon: <FiSearch size={16} />,
      href: ROUTES.SEARCH_QUERIES({ page: 1 }),
      roles: ["super-admin", "admin", "manager", "content-manager"],
    },
    // AI chat logs hidden while the assistant is switched off (Bongobotika is coming).
    // {
    //   key: "bongobotika-chats",
    //   label: "Bongobotika Chats",
    //   icon: <FiMessageSquare size={16} />,
    //   href: ROUTES.BONGOBOTIKA_CHATS({ page: 1 }),
    //   roles: ["super-admin", "admin", "manager", "content-manager"],
    // },
    {
      key: "elit-buzz",
      label: "Elit Buzz",
      icon: <FaMessage size={16} />,
      href: ROUTES.ELIT_BUZZ("1"),
      roles: ["super-admin", "admin", "biller"],
    },
    {
      key: "customers",
      label: "Customers",
      icon: <FaUsers size={16} />,
      href: ROUTES.USERS.HOME,
      roles: ["super-admin", "admin", "biller"],
    },
    {
      key: "notifications",
      label: "Notifications",
      icon: <FiBell size={16} />,
      href: ROUTES.NOTIFICATIONS.HOME,
      roles: ["super-admin", "admin"],
    },
    {
      key: "history",
      label: "History",
      icon: <FaHistory size={16} />,
      href: ROUTES.HISTORY({ page: "1" }),
      roles: ["super-admin", "admin"],
    },
    {
      key: "profile",
      label: "Profile",
      icon: <CgProfile size={16} />,
      href: ROUTES.PROFILE,
    },
    {
      key: "update-password",
      label: "Update Password",
      icon: <BiKey size={16} />,
      href: ROUTES.CHANGE_PASSWORD,
    },
    {
      key: "admins",
      label: "Admins",
      icon: <GrUserAdmin size={16} />,
      href: ROUTES.MANAGE_ADMINS,
      roles: ["super-admin"],
    },
    {
      key: "admin-sessions",
      label: "Admin Sessions",
      icon: <BiShield size={16} />,
      href: ROUTES.ADMIN_SESSIONS,
      roles: ["super-admin"],
    },
    {
      key: "couriers",
      label: "Couriers",
      icon: <FiTruck size={16} />,
      href: ROUTES.COURIERS,
      roles: ["super-admin", "admin"],
    },
    {
      key: "settings",
      label: "Settings",
      icon: <FiSettings size={16} />,
      href: ROUTES.SETTINGS,
      roles: ["super-admin"],
    },
  ];

  const logOut = () => {
    logoutAdmin(navigate);
  };

  useEffect(() => {
    if (userDetails?.role === "super-admin") {
      setExpandedItems("");
    } else if (userDetails?.role === "manager") {
      setExpandedItems("");
    } else if (userDetails?.role === "biller") {
      setExpandedItems("orders");
    } else if (userDetails?.role === "content-manager") {
      setExpandedItems("content");
    }
  }, [userDetails]);

  useEffect(() => {
    if (expandedItems) return;
    for (const item of fakeMenuData) {
      if (item.children) {
        for (const child of item.children) {
          if (isActive(child.href)) {
            setExpandedItems(item.key);
            return;
          }
        }
      }
    }
  }, [pathname, type, expandedItems]);

  const isActive = (href?: string) => {
    if (!href) return false;
    const [targetPath, targetQuery] = href.split("?");
    const currentPath = getBasePath(pathname);
    if (targetQuery) {
      if (currentPath !== targetPath) return false;
      const currentParams = new URLSearchParams(window.location.search);
      const targetParams = new URLSearchParams(targetQuery);
      let allMatch = true;
      targetParams.forEach((value, key) => {
        if (currentParams.get(key) !== value) allMatch = false;
      });
      return allMatch;
    }
    return currentPath === targetPath;
  };

  const isParentActive = (item: MenuItem) => {
    if (item.href) return isActive(item.href);
    return item.children?.some((child) => isActive(child.href)) ?? false;
  };

  const role = userDetails?.role ?? "";
  const canSee = (item: MenuItem) => !item.roles || item.roles.includes(role);
  const query = search.trim().toLowerCase();
  const isSearching = query.length > 0;

  // Role-filtered tree, then narrowed by the search query. A parent whose own
  // label matches keeps all its children; otherwise only matching children.
  const visibleItems: MenuItem[] = fakeMenuData.filter(canSee).flatMap((item) => {
    const children = item.children?.filter(canSee);
    if (!isSearching) return [{ ...item, children }];
    if (matches(item.label, query)) return [{ ...item, children }];
    const hits = children?.filter((child) => matches(child.label, query));
    return hits?.length ? [{ ...item, children: hits }] : [];
  });

  const groupedSections = SECTIONS.map((section) => ({
    ...section,
    items: visibleItems.filter(
      (item) => (SECTION_OF[item.key] ?? "more") === section.key,
    ),
  })).filter((section) => section.items.length > 0);

  const firstResultHref = (() => {
    for (const section of groupedSections) {
      for (const item of section.items) {
        const href = item.href ?? item.children?.[0]?.href;
        if (href) return href;
      }
    }
    return undefined;
  })();

  // "/" focuses the search box from anywhere outside a text field.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;
      e.preventDefault();
      searchInputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const renderItem = (item: MenuItem) => {
    const active = isParentActive(item);
    const expanded = isSearching || expandedItems === item.key;

    if (item.href) {
      return (
        <Link
          key={`${item.key}-${item.href}`}
          to={item.href}
          onClick={() => setSearch("")}
          className={[
            "flex items-center gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 min-w-0",
            active
              ? "bg-white text-[#860f2d] font-semibold shadow-sm"
              : "text-white/80 hover:bg-white/10 hover:text-white",
          ].join(" ")}
        >
          <span className="shrink-0">{item.icon}</span>
          <span className="truncate">{item.label}</span>
        </Link>
      );
    }

    return (
      <div key={item.key}>
        <button
          type="button"
          onClick={() => {
            if (isSearching) return;
            setExpandedItems(expanded ? "" : item.key);
          }}
          className={[
            "w-full flex items-center justify-between gap-2.5 px-3 py-2 text-[13px] rounded-lg transition-all duration-150 min-w-0",
            active
              ? "bg-white/15 text-white font-semibold"
              : "text-white/80 hover:bg-white/10 hover:text-white",
          ].join(" ")}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="shrink-0">{item.icon}</span>
            <span className="truncate">{item.label}</span>
          </span>
          <span
            className="shrink-0 transition-transform duration-200"
            style={{ transform: expanded ? "rotate(90deg)" : "rotate(0deg)" }}
          >
            <MdKeyboardArrowRight size={16} />
          </span>
        </button>

        {expanded && (
          <div className="mt-0.5 ml-3 pl-3 border-l border-white/20 flex flex-col gap-0.5 pb-1">
            {item.children?.map((child) => {
              const childActive = isActive(child.href);
              return (
                <Link
                  key={child.key}
                  to={child.href ?? "#"}
                  onClick={() => setSearch("")}
                  className={[
                    "flex items-center gap-2 px-2.5 py-[7px] text-[12px] rounded-md transition-all duration-150 min-w-0",
                    childActive
                      ? "bg-white text-[#860f2d] font-semibold shadow-sm"
                      : "text-white/70 hover:bg-white/10 hover:text-white",
                  ].join(" ")}
                >
                  <span className="shrink-0">{child.icon}</span>
                  <span className="truncate">{child.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <div
      className="flex h-full flex-col w-full relative"
      style={{ minWidth: "220px" }}
    >
      {/* Logo */}
      <div className="flex items-center h-[60px] px-4 border-b border-white/10 shrink-0">
        <Link to={ROUTES.HOME}>
          <img
            src={logo}
            alt="Bongoboti"
            style={{ height: "32px", width: "110px" }}
          />
        </Link>
      </div>

      {/* Search */}
      <div className="shrink-0 px-3 pt-3 pb-1">
        <div className="group relative">
          <FiSearch className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-white/50 group-focus-within:text-white" />
          <input
            ref={searchInputRef}
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setSearch("");
                e.currentTarget.blur();
              } else if (e.key === "Enter" && firstResultHref) {
                navigate(firstResultHref);
                setSearch("");
                e.currentTarget.blur();
              }
            }}
            placeholder="Search menu…"
            aria-label="Search menu"
            className="w-full rounded-lg border border-white/15 bg-white/10 py-2 pr-8 pl-8 text-[12px] text-white outline-none transition placeholder:text-white/45 focus:border-white/40 focus:bg-white/15 focus:ring-0"
          />
          {search ? (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                searchInputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center rounded p-0.5 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <BiX size={14} />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-white/20 px-1.5 text-[10px] leading-4 text-white/45">
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Nav sections */}
      <div
        className="flex-1 overflow-y-auto overflow-x-hidden py-2 custom-scrollbar"
        style={{ paddingBottom: "90px" }}
      >
        <nav className="flex flex-col px-2">
          {groupedSections.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12px] text-white/55">
              No menu matches “{search.trim()}”
            </p>
          ) : (
            groupedSections.map((section, index) => (
              <div
                key={section.key}
                className={index > 0 ? "mt-3 border-t border-white/10 pt-3" : ""}
              >
                <p className="mb-1 px-3 text-[10px] font-semibold tracking-[0.14em] text-white/45 uppercase">
                  {section.label}
                </p>
                <div className="flex flex-col gap-0.5">
                  {section.items.map(renderItem)}
                </div>
              </div>
            ))
          )}
        </nav>
      </div>

      {/* Logout */}
      <div className="absolute bottom-0 left-0 w-full">
        <LogoutSection accessToken={accessToken} logOut={logOut} />
      </div>
    </div>
  );
};

export default DashboardMenu;
