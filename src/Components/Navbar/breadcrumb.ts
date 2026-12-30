import { ROUTES } from "@/Routes";
import { matchPath } from "react-router-dom";

export interface Crumb {
  label: string;
  to?: string;
}

const PRODUCTS: Crumb = { label: "Products", to: ROUTES.PRODUCTS.HOME };
const PRODUCT_SETUP: Crumb = { label: "Product setup" };
const ORDERS: Crumb = { label: "Orders", to: ROUTES.ORDERS.HOME };
const REPORTS: Crumb = { label: "Reports", to: ROUTES.REPORTS("daily") };
const HOMEPAGE: Crumb = { label: "Homepage setup" };
const UNSUCCESS: Crumb = { label: "Abandoned items" };
const AFFILIATE: Crumb = { label: "Affiliate", to: ROUTES.AFFILIATE.HOME };
const COUPONS: Crumb = { label: "Coupons" };
const BLOGS: Crumb = { label: "Blog posts", to: ROUTES.BLOGS.HOME };
const ADMIN: Crumb = { label: "Admin" };
const ACCOUNT: Crumb = { label: "Account" };
const CONTENT: Crumb = { label: "Content pages" };

/* Static segments come before params: the first match wins. */
const TRAILS: [string, ...Crumb[]][] = [
  ["/", { label: "Dashboard" }],
  ["/dashboard", { label: "Dashboard" }],
  ["/dalal-chat", { label: "Dalal Chat" }],
  ["/calls", { label: "Calls" }],
  ["/messenger", { label: "Messenger" }],
  ["/messenger/report", { label: "Messenger", to: ROUTES.MESSENGER }, { label: "Report" }],
  ["/messenger/knowledge", { label: "Messenger", to: ROUTES.MESSENGER }, { label: "Product knowledge" }],
  ["/reports", REPORTS],
  ["/product-wise-report", REPORTS, { label: "Product report" }],
  [
    "/product-wise-report/:id",
    REPORTS,
    { label: "Product report", to: ROUTES.PRODUCT_WISE_SALES },
    { label: "Product" },
  ],
  ["/order-comparison-report", REPORTS, { label: "Comparison" }],
  ["/products", PRODUCTS],
  ["/products/landing-page", { label: "Landing pages" }],
  [
    "/add-new-landing-page",
    { label: "Landing pages", to: ROUTES.PRODUCTS.LANDING("1") },
    { label: "New" },
  ],
  [
    "/edit-landing-page/:id",
    { label: "Landing pages", to: ROUTES.PRODUCTS.LANDING("1") },
    { label: "Edit" },
  ],
  ["/products/add-new", PRODUCTS, { label: "Add product" }],
  ["/products/edit/:id", PRODUCTS, { label: "Edit product" }],
  ["/products/reviews", PRODUCTS, { label: "Reviews" }],
  ["/products/sorting", PRODUCTS, { label: "Product sorting" }],
  ["/brands", PRODUCT_SETUP, { label: "Brands" }],
  ["/product-types", PRODUCT_SETUP, { label: "Product types" }],
  ["/categories", PRODUCT_SETUP, { label: "Categories" }],
  ["/sub-categories", PRODUCT_SETUP, { label: "Sub categories" }],
  ["/attributes", PRODUCT_SETUP, { label: "Attributes" }],
  ["/orders", ORDERS],
  ["/orders/add-new", ORDERS, { label: "Add order" }],
  ["/orders/:id", ORDERS, { label: "Order details" }],
  ["/incomplete-orders", ORDERS, { label: "Incomplete" }],
  ["/advance-payments", ORDERS, { label: "Advance payments" }],
  ["/payments", ORDERS, { label: "Payments" }],
  ["/coupon-codes", COUPONS, { label: "Coupon codes" }],
  ["/coupon-orders", COUPONS, { label: "Coupon orders" }],
  ["/unsuccess-wishlist", UNSUCCESS, { label: "Wishlist" }],
  ["/unsuccess-cart", UNSUCCESS, { label: "Cart" }],
  ["/unsuccess-checkout", UNSUCCESS, { label: "Checkout" }],
  ["/banners", HOMEPAGE, { label: "Banners" }],
  ["/special-offer", HOMEPAGE, { label: "Special offers" }],
  [
    "/special-offers/create",
    HOMEPAGE,
    { label: "Special offers", to: ROUTES.OFFERS.SPECIAL_OFFER },
    { label: "New" },
  ],
  [
    "/special-offers/edit/:id",
    HOMEPAGE,
    { label: "Special offers", to: ROUTES.OFFERS.SPECIAL_OFFER },
    { label: "Edit" },
  ],
  ["/homepage", HOMEPAGE, { label: "Homepage content" }],
  [
    "/homepage/create",
    HOMEPAGE,
    { label: "Homepage content", to: ROUTES.HOMEPAGE },
    { label: "New" },
  ],
  [
    "/homepage/edit/:id",
    HOMEPAGE,
    { label: "Homepage content", to: ROUTES.HOMEPAGE },
    { label: "Edit" },
  ],
  ["/reels", HOMEPAGE, { label: "Reels" }],
  ["/blogs", BLOGS],
  ["/blogs/authors", BLOGS, { label: "Authors" }],
  ["/blogs/add-new", BLOGS, { label: "New post" }],
  ["/blogs/edit/:id", BLOGS, { label: "Edit post" }],
  ["/blog-categories", BLOGS, { label: "Categories" }],
  ["/about-us", CONTENT, { label: "About us" }],
  ["/store-locations", CONTENT, { label: "Store locations" }],
  ["/terms", CONTENT, { label: "Terms" }],
  ["/privacy", CONTENT, { label: "Privacy" }],
  ["/shipping", CONTENT, { label: "Shipping" }],
  ["/return", CONTENT, { label: "Returns" }],
  ["/media-center", { label: "Media center", to: ROUTES.MEDIA_CENTER }],
  [
    "/media-center/:folder",
    { label: "Media center", to: ROUTES.MEDIA_CENTER },
    { label: "Folder" },
  ],
  ["/sms-panel", { label: "SMS panel" }],
  ["/customers", { label: "Customers", to: ROUTES.USERS.HOME }],
  [
    "/customers/:id",
    { label: "Customers", to: ROUTES.USERS.HOME },
    { label: "Customer details" },
  ],
  ["/search-queries", { label: "Search queries" }],
  ["/bongobotika-chats", { label: "Bongobotika chats" }],
  [
    "/bongobotika-chats/:id",
    { label: "Bongobotika chats", to: ROUTES.BONGOBOTIKA_CHATS() },
    { label: "Conversation" },
  ],
  ["/affiliate-dashboard", AFFILIATE, { label: "Dashboard" }],
  ["/affiliate-users", AFFILIATE, { label: "Users" }],
  [
    "/affiliate-users/:id",
    AFFILIATE,
    { label: "Users", to: ROUTES.AFFILIATE.USERS },
    { label: "Details" },
  ],
  ["/affiliate-payments", AFFILIATE, { label: "Payments" }],
  [
    "/affiliate-payments/:id",
    AFFILIATE,
    { label: "Payments", to: ROUTES.AFFILIATE.PAYMENTS },
    { label: "Details" },
  ],
  ["/fraud-check", { label: "Fraud check" }],
  ["/system-health", ADMIN, { label: "System health" }],
  ["/history", ADMIN, { label: "History" }],
  ["/notifications", ADMIN, { label: "Notifications" }],
  [
    "/notifications/:id",
    ADMIN,
    { label: "Notifications", to: ROUTES.NOTIFICATIONS.HOME },
    { label: "Details" },
  ],
  ["/manage-admins", ADMIN, { label: "Admins" }],
  ["/admin-sessions", ADMIN, { label: "Admin sessions" }],
  ["/integration", ADMIN, { label: "Integration" }],
  ["/settings", ADMIN, { label: "Settings" }],
  ["/profile", ACCOUNT, { label: "Profile" }],
  ["/change-password", ACCOUNT, { label: "Update password" }],
];

const REPORT_PERIODS = ["daily", "weekly", "monthly", "yearly", "custom"];

export const getBreadcrumb = (pathname: string, search: string): Crumb[] => {
  const match = TRAILS.find(([pattern]) => matchPath(pattern, pathname));
  if (!match) return [];
  const [pattern, ...trail] = match;
  if (pattern !== "/reports") return trail;
  const type = new URLSearchParams(search).get("type") ?? "";
  if (!REPORT_PERIODS.includes(type)) return trail;
  return [REPORTS, { label: type[0].toUpperCase() + type.slice(1) }];
};
