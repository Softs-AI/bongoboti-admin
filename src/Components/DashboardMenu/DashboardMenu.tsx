import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { Motif } from "@/Components/ui";
import logo from "@/images/logo-white.png";
import { ROUTES } from "@/Routes";
import { logoutAdmin } from "@/utils/adminAuth";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { SyntheticEvent, useContext, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiChevronRight, FiSearch, FiX } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import LogoutSection from "./LogoutSection";
import {
  findActiveHref,
  getMenuItems,
  MenuItem as MenuEntry,
  SECTION_OF,
  SECTIONS,
} from "./menu";

interface Props {
  accessToken: string;
  overAllCount: OverAllCountResponseType;
  /** Icon rail (md and up only). */
  collapsed: boolean;
  onExpand: () => void;
  /** Set in the mobile drawer; shows a close button. */
  onClose?: () => void;
}

const matches = (label: string, query: string) =>
  label.toLowerCase().includes(query);

const FOCUS = "focus-visible:-outline-offset-2 focus-visible:outline-white";

const ITEM_BASE = `flex w-full min-w-0 items-center gap-3 text-[13px] transition-colors duration-150 ${FOCUS}`;

const ITEM = `${ITEM_BASE} h-9 rounded-lg px-3`;

const SUB_ITEM = `${ITEM_BASE} h-8 rounded-[8px] pr-2 pl-10`;

const RAIL_ITEM = `flex size-10 items-center justify-center rounded-lg transition-colors duration-150 ${FOCUS}`;

const itemTone = (active: boolean) =>
  active
    ? "bg-white font-semibold text-brand-700"
    : "text-white/80 hover:bg-white/10 hover:text-white";

/** Same weave as the header, faded out below it. The width is a multiple of the
    44px tile and sits on the right edge, so both patterns join. */
const SidebarMotif = () => (
  <div
    aria-hidden
    className="pointer-events-none absolute top-0 right-0 h-44 w-[308px] mask-b-from-35%"
  >
    <Motif size={44} className="text-white/6" />
  </div>
);

const Count = ({ value, active }: { value?: number; active?: boolean }) =>
  value === undefined ? null : (
    <span
      className={`ml-auto inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 text-xs font-medium tabular-nums ${
        active ? "bg-brand-100 text-brand-700" : "bg-white/10 text-white/80"
      }`}
    >
      {value.toLocaleString()}
    </span>
  );

const DashboardMenu = ({
  accessToken,
  overAllCount,
  collapsed,
  onExpand,
  onClose,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname;
  const searchParams = new URLSearchParams(location.search);
  const type = searchParams.get("type") ?? "";
  const [expandedItems, setExpandedItems] = useState("");
  const [search, setSearch] = useState("");
  const [tip, setTip] = useState<{ label: string; top: number; left: number }>();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const focusSearchOnExpand = useRef(false);
  const navRef = useRef<HTMLElement>(null);

  const menuItems = getMenuItems(overAllCount);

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

  const activeHref = findActiveHref(pathname, type);
  const isActive = (href?: string) => Boolean(href) && href === activeHref;

  useEffect(() => {
    if (expandedItems) return;
    for (const item of menuItems) {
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

  // Long menu: keep the current page's link in view.
  useEffect(() => {
    navRef.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [activeHref, expandedItems, collapsed, userDetails]);

  const isParentActive = (item: MenuEntry) => {
    if (item.href) return isActive(item.href);
    return item.children?.some((child) => isActive(child.href)) ?? false;
  };

  const role = userDetails?.role ?? "";
  const canSee = (item: MenuEntry) => !item.roles || item.roles.includes(role);
  const query = search.trim().toLowerCase();
  const isSearching = query.length > 0;

  // Role-filtered tree, then narrowed by the search query. A parent whose own
  // label matches keeps all its children; otherwise only matching children.
  const visibleItems: MenuEntry[] = menuItems.filter(canSee).flatMap((item) => {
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

  const openSearch = () => {
    if (searchInputRef.current) {
      searchInputRef.current.focus();
      return;
    }
    focusSearchOnExpand.current = true;
    onExpand();
  };
  const openSearchRef = useRef(openSearch);
  openSearchRef.current = openSearch;

  useEffect(() => {
    setTip(undefined);
    if (collapsed) {
      setSearch("");
      return;
    }
    if (!focusSearchOnExpand.current) return;
    focusSearchOnExpand.current = false;
    searchInputRef.current?.focus();
  }, [collapsed]);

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
      openSearchRef.current();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const tipProps = (label: string) => {
    const show = (e: SyntheticEvent<HTMLElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      setTip({ label, top: rect.top + rect.height / 2, left: rect.right + 10 });
    };
    const hide = () => setTip(undefined);
    return {
      "aria-label": label,
      onMouseEnter: show,
      onFocus: show,
      onMouseLeave: hide,
      onBlur: hide,
      onClick: hide,
    };
  };

  const renderRailItem = (item: MenuEntry) => {
    const active = isParentActive(item);
    const Icon = item.icon;
    const icon = Icon ? <Icon aria-hidden className="size-[18px]" /> : null;

    if (item.href) {
      return (
        <Link
          key={`${item.key}-${item.href}`}
          to={item.href}
          aria-current={active ? "page" : undefined}
          className={`${RAIL_ITEM} ${itemTone(active)}`}
          {...tipProps(item.label)}
        >
          {icon}
        </Link>
      );
    }

    return (
      <Menu key={item.key}>
        <MenuButton
          className={`${RAIL_ITEM} ${itemTone(active)} data-open:bg-white/15 data-open:text-white`}
          {...tipProps(item.label)}
        >
          {icon}
        </MenuButton>
        <MenuItems
          transition
          anchor={{ to: "right start", gap: 12 }}
          className="z-50 w-52 origin-left rounded-lg bg-white p-1 shadow-popover transition duration-150 outline-none data-closed:scale-98 data-closed:opacity-0"
        >
          <p className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-gray-500">
            {item.label}
          </p>
          {item.children?.map((child) => {
            const childActive = isActive(child.href);
            return (
              <MenuItem key={child.key}>
                <Link
                  to={child.href ?? "#"}
                  aria-current={childActive ? "page" : undefined}
                  className={`flex h-8 items-center justify-between gap-3 rounded-md px-2.5 text-[13px] data-focus:bg-gray-100 ${
                    childActive
                      ? "bg-brand-50 font-medium text-brand-600"
                      : "text-gray-700"
                  }`}
                >
                  <span className="truncate">{child.label}</span>
                  {child.count !== undefined ? (
                    <span className="text-xs font-normal text-gray-500 tabular-nums">
                      {child.count.toLocaleString()}
                    </span>
                  ) : null}
                </Link>
              </MenuItem>
            );
          })}
        </MenuItems>
      </Menu>
    );
  };

  const renderItem = (item: MenuEntry) => {
    const active = isParentActive(item);
    const expanded = isSearching || expandedItems === item.key;
    const Icon = item.icon;
    const icon = Icon ? <Icon aria-hidden className="size-4 shrink-0" /> : null;

    if (item.href) {
      return (
        <Link
          key={`${item.key}-${item.href}`}
          to={item.href}
          onClick={() => setSearch("")}
          aria-current={active ? "page" : undefined}
          className={`${ITEM} ${itemTone(active)}`}
        >
          {icon}
          <span className="truncate">{item.label}</span>
          <Count value={item.count} active={active} />
        </Link>
      );
    }

    const submenuId = `submenu-${item.key}`;
    return (
      <div
        key={item.key}
        className={`rounded-xl transition-colors duration-150 ${
          expanded ? "bg-brand-900/35 ring-1 ring-white/8 ring-inset" : ""
        }`}
      >
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={submenuId}
          onClick={() => {
            if (isSearching) return;
            setExpandedItems(expanded ? "" : item.key);
          }}
          className={`${ITEM} ${
            active
              ? `font-semibold text-white hover:bg-white/10 ${expanded ? "" : "bg-white/10"}`
              : "text-white/80 hover:bg-white/10 hover:text-white"
          }`}
        >
          {icon}
          <span className="truncate">{item.label}</span>
          <Count value={item.count} />
          <FiChevronRight
            aria-hidden
            className={`size-3.5 shrink-0 text-white/65 transition-transform duration-150 ${
              item.count === undefined ? "ml-auto" : "-ml-1.5"
            } ${expanded ? "rotate-90" : ""}`}
          />
        </button>

        <div
          id={submenuId}
          className={`grid transition-[grid-template-rows,visibility] duration-150 ease-out ${
            expanded ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <div className="flex flex-col gap-0.5 px-1 pt-0.5 pb-1">
              {item.children?.map((child) => {
                const childActive = isActive(child.href);
                return (
                  <Link
                    key={child.key}
                    to={child.href ?? "#"}
                    onClick={() => setSearch("")}
                    aria-current={childActive ? "page" : undefined}
                    className={`${SUB_ITEM} ${itemTone(childActive)}`}
                  >
                    <span className="truncate">{child.label}</span>
                    <Count value={child.count} active={childActive} />
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  };

  if (collapsed) {
    return (
      <div className="relative flex h-full flex-col overflow-hidden">
        <SidebarMotif />
        <div className="relative flex h-(--header-h) shrink-0 items-center justify-center">
          <Link
            to={ROUTES.HOME}
            aria-label="Bongoboti dashboard"
            className="rounded-full bg-white p-0.5 focus-visible:outline-white"
          >
            <img src="/icons/icon-192.png" alt="" className="size-9" />
          </Link>
        </div>
        <nav
          ref={navRef}
          aria-label="Main"
          className="relative flex min-h-0 flex-1 [scrollbar-width:none] flex-col items-center gap-0.5 overflow-y-auto py-2"
        >
          <button
            type="button"
            className={`${RAIL_ITEM} shrink-0 ${itemTone(false)}`}
            {...tipProps("Search menu")}
            onClick={openSearch}
          >
            <FiSearch aria-hidden className="size-[18px]" />
          </button>
          {groupedSections.map((section) => (
            <div
              key={section.key}
              className="flex flex-col gap-1 border-t border-white/10 py-1.5"
            >
              {section.items.map(renderRailItem)}
            </div>
          ))}
        </nav>
        <LogoutSection accessToken={accessToken} logOut={logOut} collapsed />
        {tip
          ? createPortal(
              <span
                aria-hidden
                style={{ top: tip.top, left: tip.left }}
                className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-md bg-gray-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white"
              >
                {tip.label}
              </span>,
              document.body,
            )
          : null}
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden">
      <SidebarMotif />
      <div className="relative flex h-(--header-h) shrink-0 items-center justify-between pr-2 pl-5">
        <Link to={ROUTES.HOME} className="rounded focus-visible:outline-white">
          <img
            src={logo}
            alt="Bongoboti"
            width={120}
            height={34}
            className="h-[34px] w-[120px]"
          />
        </Link>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            data-autofocus
            className="inline-flex size-9 items-center justify-center rounded-md text-white/80 hover:bg-white/10 hover:text-white focus-visible:outline-white"
          >
            <FiX aria-hidden className="size-[18px]" />
          </button>
        ) : null}
      </div>

      <div className="relative mx-3 mt-2 shrink-0">
        <FiSearch
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-white/65"
        />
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
          placeholder="Search menu"
          aria-label="Search menu"
          className="h-10 w-full rounded-xl bg-brand-900/35 pr-9 pl-10 text-base text-white ring-1 ring-white/12 transition-colors duration-150 outline-none ring-inset placeholder:text-white/65 hover:ring-white/25 focus:bg-brand-900/55 focus:ring-white/50 md:text-[13px]"
        />
        {search ? (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              searchInputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="absolute top-1/2 right-2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded text-white/70 hover:text-white focus-visible:outline-white"
          >
            <FiX aria-hidden className="size-3.5" />
          </button>
        ) : (
          <kbd
            aria-hidden
            className="pointer-events-none absolute top-1/2 right-3.5 hidden -translate-y-1/2 font-sans text-xs text-white/65 md:block"
          >
            /
          </kbd>
        )}
      </div>

      <nav
        ref={navRef}
        aria-label="Main"
        className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto mask-t-from-[calc(100%-8px)] mask-b-from-[calc(100%-24px)] pt-2 pb-6 ${
          onClose
            ? "[scrollbar-width:none] px-3"
            : "[scrollbar-width:thin] [scrollbar-color:transparent_transparent] [scrollbar-gutter:stable_both-edges] px-1 hover:[scrollbar-color:rgb(255_255_255/0.25)_transparent]"
        }`}
      >
        {groupedSections.length === 0 ? (
          <p className="px-2.5 py-6 text-[13px] text-white/70">
            {role ? `No menu matches “${search.trim()}”` : null}
          </p>
        ) : (
          groupedSections.map((section) => (
            <div key={section.key} className="mt-4 first:mt-1">
              <p className="mb-1 px-3 text-xs leading-5 font-medium text-white/60">
                {section.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {section.items.map(renderItem)}
              </div>
            </div>
          ))
        )}
      </nav>

      <LogoutSection accessToken={accessToken} logOut={logOut} />
    </div>
  );
};

export default DashboardMenu;
