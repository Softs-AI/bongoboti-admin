import { ROUTES } from "@/Routes";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { IconType } from "react-icons";
import {
  FiActivity,
  FiAlertTriangle,
  FiBarChart2,
  FiBell,
  FiClock,
  FiCreditCard,
  FiEdit3,
  FiFileText,
  FiGrid,
  FiHome,
  FiImage,
  FiKey,
  FiLayout,
  FiMessageSquare,
  FiMonitor,
  FiSearch,
  FiSettings,
  FiShare2,
  FiShield,
  FiShoppingBag,
  FiShoppingCart,
  FiSliders,
  FiStar,
  FiTag,
  FiTruck,
  FiUser,
  FiUserCheck,
  FiUsers,
} from "react-icons/fi";

export type MenuItem = {
  key: string;
  label: string;
  /** Shown as a right-aligned number. */
  count?: number;
  /** Top-level items only; submenu entries are plain text. */
  icon?: IconType;
  href?: string;
  roles?: string[];
  children?: MenuItem[];
};

/* Sidebar segments, in display order. Each top-level menu key is assigned to
   one segment below; anything unassigned falls into "More". */
export const SECTIONS: { key: string; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "sales", label: "Sales" },
  { key: "catalog", label: "Catalog" },
  { key: "storefront", label: "Storefront" },
  { key: "customers", label: "Customers" },
  { key: "admin", label: "Admin" },
  { key: "account", label: "Account" },
  { key: "more", label: "More" },
];

export const SECTION_OF: Record<string, string> = {
  dashboard: "overview",
  payments: "overview",
  orders: "sales",
  reports: "sales",
  coupons: "sales",
  couriers: "sales",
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

export const getMenuItems = (
  overAllCount?: OverAllCountResponseType,
): MenuItem[] => {
  const result = overAllCount?.result;
  const orderCount = result
    ? Number(result.pendingOrderCount) + Number(result.incompleteOrderCount)
    : undefined;

  return [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: FiGrid,
      href: ROUTES.HOME,
      roles: ["super-admin", "admin"],
    },
    {
      key: "dashboard",
      label: "Dashboard",
      icon: FiGrid,
      href: ROUTES.AFFILIATE.HOME,
      roles: ["collaborator"],
    },
    {
      key: "payments",
      label: "Payments",
      icon: FiCreditCard,
      href: ROUTES.AFFILIATE.PAYMENTS,
      roles: ["collaborator"],
    },
    {
      key: "reports",
      label: "Reports",
      icon: FiBarChart2,
      roles: ["super-admin", "admin", "biller"],
      children: [
        {
          key: "daily",
          label: "Daily",
          href: ROUTES.REPORTS("daily"),
        },
        {
          key: "weekly",
          label: "Weekly",
          href: ROUTES.REPORTS("weekly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "monthly",
          label: "Monthly",
          href: ROUTES.REPORTS("monthly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "yearly",
          label: "Yearly",
          href: ROUTES.REPORTS("yearly"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "custom",
          label: "Custom",
          href: ROUTES.REPORTS("custom"),
          roles: ["super-admin", "admin"],
        },
        {
          key: "product-report",
          label: "Product report",
          href: ROUTES.PRODUCT_WISE_SALES,
        },
        {
          key: "order-comparison",
          label: "Comparison",
          href: ROUTES.ORDER_COMPARISON,
          roles: ["super-admin", "admin"],
        },
      ],
    },
    {
      key: "products",
      label: "Products",
      count: result?.totalProductCount,
      icon: FiShoppingBag,
      roles: ["super-admin", "admin", "content-manager"],
      children: [
        {
          key: "products",
          label: "All products",
          count: result?.totalProductCount,
          href: ROUTES.PRODUCTS.HOME,
        },
        {
          key: "brands",
          label: "Brands",
          href: ROUTES.BRANDS,
        },
        {
          key: "product-types",
          label: "Product types",
          href: ROUTES.PRODUCT_TYPES,
        },
        {
          key: "categories",
          label: "Categories",
          href: ROUTES.CATEGORIES,
        },
        {
          key: "sub-categories",
          label: "Sub categories",
          href: ROUTES.SUB_CATEGORIES,
        },
        {
          key: "countries",
          label: "Regions / weaves",
          href: ROUTES.COUNTRIES,
        },
        {
          key: "occasions",
          label: "Occasions",
          href: ROUTES.OCCASIONS,
        },
        {
          key: "fabrics",
          label: "Fabrics",
          href: ROUTES.FABRICS,
        },
        {
          key: "add-new",
          label: "Add product",
          href: ROUTES.PRODUCTS.ADD_NEW,
        },
      ],
    },
    {
      key: "landing",
      label: "Landing pages",
      icon: FiLayout,
      href: ROUTES.PRODUCTS.LANDING("1"),
      roles: ["super-admin", "admin"],
    },
    {
      key: "product-reviews",
      label: "Reviews",
      count: result?.pendingReviewsCount,
      icon: FiStar,
      href: ROUTES.PRODUCTS.REVIEWS({ page: 1 }),
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "product-sorting",
      label: "Product sorting",
      icon: FiSliders,
      href: ROUTES.PRODUCTS.SORTING,
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "Offers",
      label: "Homepage setup",
      icon: FiHome,
      roles: ["super-admin", "admin"],
      children: [
        {
          key: "banners",
          label: "Banners",
          href: ROUTES.BANNERS,
        },
        {
          key: "special-offer",
          label: "Special offers",
          href: ROUTES.OFFERS.SPECIAL_OFFER,
        },
        {
          key: "home-content",
          label: "Homepage content",
          href: ROUTES.HOMEPAGE,
        },
        {
          key: "reels",
          label: "Reels",
          href: ROUTES.REELS,
        },
      ],
    },
    {
      key: "orders",
      label: "Orders",
      count: orderCount,
      icon: FiShoppingCart,
      roles: ["super-admin", "admin", "biller", "manager"],
      children: [
        {
          key: "all-orders",
          label: "All orders",
          count: result?.pendingOrderCount,
          href: ROUTES.ORDERS.HOME,
        },
        {
          key: "incomplete-orders",
          label: "Incomplete",
          count: result?.incompleteOrderCount,
          href: ROUTES.ORDERS.INCOMPLETE({ page: 1 }),
        },
        {
          key: "advance-payments",
          label: "Advance payments",
          href: ROUTES.ORDERS.ADVANCE_PAYMENTS({ status: "pending" }),
          roles: ["super-admin", "admin", "biller", "manager"],
        },
        {
          key: "add-order",
          label: "Add order",
          href: ROUTES.ORDERS.ADD_NEW,
        },
      ],
    },
    {
      key: "unsuccessItems",
      label: "Abandoned items",
      icon: FiAlertTriangle,
      roles: ["super-admin", "admin", "biller"],
      children: [
        {
          key: "wishlist",
          label: "Wishlist",
          href: ROUTES.UNSUCCESS_WISHLIST({ page: 1 }),
        },
        {
          key: "cart",
          label: "Cart",
          href: ROUTES.UNSUCCESS_CART({ page: 1 }),
        },
        {
          key: "checkout",
          label: "Checkout",
          href: ROUTES.UNSUCCESS_CHECKOUT({ page: 1 }),
        },
      ],
    },
    {
      key: "affiliate",
      label: "Affiliate",
      icon: FiShare2,
      roles: ["super-admin", "admin"],
      children: [
        {
          key: "users",
          label: "Affiliate users",
          href: ROUTES.AFFILIATE.USERS,
        },
        {
          key: "dashboard",
          label: "Dashboard",
          href: ROUTES.AFFILIATE.HOME,
        },
        {
          key: "payments",
          label: "Payments",
          href: ROUTES.AFFILIATE.PAYMENTS,
        },
      ],
    },
    {
      key: "coupons",
      label: "Coupons",
      icon: FiTag,
      roles: ["super-admin", "admin", "collaborator"],
      children: [
        {
          key: "coupon-codes",
          label: "Coupon codes",
          href: ROUTES.COUPON_CODES,
        },
        {
          key: "coupon-orders",
          label: "Coupon orders",
          href: ROUTES.COUPON_ORDERS,
        },
      ],
    },
    {
      key: "blogs",
      label: "Blogs",
      icon: FiEdit3,
      roles: ["super-admin", "admin", "manager", "content-manager"],
      children: [
        {
          key: "blog-categories",
          label: "Blog categories",
          href: ROUTES.BLOGS.CATEGORIES,
        },
        {
          key: "blogs",
          label: "Posts",
          href: ROUTES.BLOGS.HOME,
        },
        {
          key: "blog-authors",
          label: "Authors",
          href: ROUTES.BLOGS.AUTHORS,
        },
      ],
    },
    {
      key: "fraud",
      label: "Fraud check",
      icon: FiShield,
      href: ROUTES.FRAUD_CHECK,
      roles: ["super-admin", "admin", "biller", "content-manager"],
    },
    {
      key: "media-center",
      label: "Media center",
      icon: FiImage,
      href: ROUTES.MEDIA_CENTER,
      roles: ["super-admin", "admin", "content-manager"],
    },
    {
      key: "system-health",
      label: "System health",
      icon: FiActivity,
      href: ROUTES.SYSTEM_HEALTH,
      roles: ["super-admin", "admin"],
    },
    {
      key: "search-queries",
      label: "Search queries",
      icon: FiSearch,
      href: ROUTES.SEARCH_QUERIES({ page: 1 }),
      roles: ["super-admin", "admin", "manager", "content-manager"],
    },
    // AI chat logs hidden while the assistant is switched off (Bongobotika is coming).
    // {
    //   key: "bongobotika-chats",
    //   label: "Bongobotika chats",
    //   icon: FiMessageSquare,
    //   href: ROUTES.BONGOBOTIKA_CHATS({ page: 1 }),
    //   roles: ["super-admin", "admin", "manager", "content-manager"],
    // },
    {
      key: "elit-buzz",
      label: "SMS panel",
      icon: FiMessageSquare,
      href: ROUTES.ELIT_BUZZ("1"),
      roles: ["super-admin", "admin", "biller"],
    },
    {
      key: "customers",
      label: "Customers",
      icon: FiUsers,
      href: ROUTES.USERS.HOME,
      roles: ["super-admin", "admin", "biller"],
    },
    {
      key: "notifications",
      label: "Notifications",
      icon: FiBell,
      href: ROUTES.NOTIFICATIONS.HOME,
      roles: ["super-admin", "admin"],
    },
    {
      key: "history",
      label: "History",
      icon: FiClock,
      href: ROUTES.HISTORY({ page: "1" }),
      roles: ["super-admin", "admin"],
    },
    {
      key: "profile",
      label: "Profile",
      icon: FiUser,
      href: ROUTES.PROFILE,
    },
    {
      key: "update-password",
      label: "Update password",
      icon: FiKey,
      href: ROUTES.CHANGE_PASSWORD,
    },
    {
      key: "admins",
      label: "Admins",
      icon: FiUserCheck,
      href: ROUTES.MANAGE_ADMINS,
      roles: ["super-admin"],
    },
    {
      key: "admin-sessions",
      label: "Admin sessions",
      icon: FiMonitor,
      href: ROUTES.ADMIN_SESSIONS,
      roles: ["super-admin"],
    },
    {
      key: "couriers",
      label: "Couriers",
      icon: FiTruck,
      href: ROUTES.COURIERS,
      roles: ["super-admin", "admin"],
    },
    {
      key: "settings",
      label: "Settings",
      icon: FiSettings,
      href: ROUTES.SETTINGS,
      roles: ["super-admin"],
    },
  ];
};

const allHrefs = getMenuItems().flatMap((item) => [
  ...(item.href ? [item.href] : []),
  ...(item.children?.flatMap((child) => child.href ?? []) ?? []),
]);

/**
 * Menu entry for the current location. Detail and edit pages resolve to the
 * closest parent (/orders/123 -> /orders). Only `type` separates entries that
 * share a path (the report periods); other params are filters.
 */
export const findActiveHref = (pathname: string, type: string) => {
  const path = pathname === "/" ? ROUTES.HOME : pathname;
  const candidates = allHrefs
    .filter((href) => {
      const [base, query] = href.split("?");
      const targetType = new URLSearchParams(query).get("type");
      if (targetType && targetType !== type) return false;
      return path === base || path.startsWith(`${base}/`);
    })
    .sort((a, b) => b.split("?")[0].length - a.split("?")[0].length);
  return candidates[0];
};

/** Pages whose path is not under their menu entry's path. */
const ICONS_BY_PATH: [string, IconType][] = [
  // Without a period in the URL no report entry matches.
  ["/reports", FiBarChart2],
  ["/payments", FiCreditCard],
  ["/special-offers", FiHome],
  ["/add-new-landing-page", FiLayout],
  ["/edit-landing-page", FiLayout],
  ["/bongobotika-chats", FiMessageSquare],
];

/** Icon of the menu entry the page belongs to, for its heading. */
export const findPageIcon = (pathname: string, type: string): IconType => {
  const href = findActiveHref(pathname, type);
  const entry = href
    ? getMenuItems().find(
        (item) =>
          item.href === href ||
          item.children?.some((child) => child.href === href),
      )
    : undefined;
  return (
    entry?.icon ??
    ICONS_BY_PATH.find(([path]) => pathname.startsWith(path))?.[1] ??
    FiFileText
  );
};
