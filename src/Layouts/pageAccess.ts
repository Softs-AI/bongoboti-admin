import { findActiveHref, getMenuItems } from "@/Components/DashboardMenu/menu";

/**
 * Pages a role reaches from another page although its menu doesn't list them:
 * the header's product search and the customer link on an order.
 */
const LINKED_PAGES: { path: RegExp; roles: string[] }[] = [
  { path: /^\/products$/, roles: ["biller", "manager"] },
  { path: /^\/customers\/[^/]+$/, roles: ["manager"] },
];

/** Pages of the shop managers that have no menu entry of their own. */
const UNLISTED_PAGES =
  /^\/(special-offers\/|products\/landing-page|add-new-landing-page|edit-landing-page|payments$|store-locations|about-us|terms|privacy|shipping|return)/;
const UNLISTED_ROLES = ["super-admin", "admin"];

const allowedEntries = (role: string) =>
  getMenuItems().filter((item) => !item.roles || item.roles.includes(role));

/** Whether the menu gives this role the page. Pages outside the menu stay open. */
export const canOpenPage = (pathname: string, type: string, role: string) => {
  if (UNLISTED_PAGES.test(pathname)) return UNLISTED_ROLES.includes(role);
  const href = findActiveHref(pathname, type);
  if (!href) return true;
  if (LINKED_PAGES.some((page) => page.path.test(pathname) && page.roles.includes(role)))
    return true;
  return allowedEntries(role).some(
    (item) =>
      item.href === href ||
      item.children?.some(
        (child) =>
          child.href === href && (!child.roles || child.roles.includes(role)),
      ),
  );
};

/** Where a role lands when it opens a page it has no access to. */
export const firstPageOf = (role: string) => {
  const [first] = allowedEntries(role);
  return first?.href ?? first?.children?.[0]?.href ?? "/profile";
};

/** One record or a form: opened from a list, so a phone shows Back instead of the tabs. */
const INNER_PAGES = [
  /\/(add-new|create|edit)(\/|$)/,
  /^\/(add-new|edit)-landing-page/,
  /^\/(orders|customers|notifications|affiliate-users|affiliate-payments|product-wise-report|media-center|bongobotika-chats)\/[^/]+/,
  /^\/dalal-chat$/,
];

export const isInnerPage = (pathname: string, search: string) =>
  INNER_PAGES.some((path) => path.test(pathname)) ||
  (pathname === "/messenger" && new URLSearchParams(search).has("conversation"));
