import DashboardMenu from "@/Components/DashboardMenu/DashboardMenu";
import { findActiveHref, findPageIcon } from "@/Components/DashboardMenu/menu";
import Navbar from "@/Components/Navbar/Navbar";
import { buttonClass, EmptyState, PageIconContext } from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { getOverallCountApi } from "@/services/dashboardServices";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useContext, useEffect, useRef, useState } from "react";
import { FiLock } from "react-icons/fi";
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import AppTabBar from "./AppTabBar";
import { canOpenPage, firstPageOf, isInnerPage } from "./pageAccess";
import PageBoundary from "./PageBoundary";
import { useMediaQuery } from "./useMediaQuery";

const RAIL_KEY = "bb-admin-sidebar-collapsed";

/** Undefined until the admin has opened or closed the sidebar by hand. */
const readRailPreference = () => {
  try {
    const saved = localStorage.getItem(RAIL_KEY);
    return saved === null ? undefined : saved === "1";
  } catch {
    return undefined;
  }
};

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userDetails }: ContextDataType = useContext(DataContext);

  const isDesktop = useMediaQuery("(min-width: 48rem)");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  // A tablet starts with the icon rail: the open menu takes a third of it.
  const isWide = useMediaQuery("(min-width: 64rem)");
  const [railPreference, setRailPreference] = useState(readRailPreference);
  const isRail = railPreference ?? !isWide;
  const sidebarRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLElement>(null);

  const accessToken = Cookies.get("GMK-ADMIN");
  const isLoggedOut = !accessToken?.length;

  useEffect(() => {
    if (!isLoggedOut) return;
    window.location.href = ROUTES.LOG_IN;
    navigate(ROUTES.LOG_IN);
  }, [isLoggedOut, navigate]);

  useEffect(() => {
    setIsDrawerOpen(false);
  }, [location, isDesktop]);

  useEffect(() => {
    contentRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  // Drawer: move focus in, close on Escape, give focus back on close.
  useEffect(() => {
    if (!isDrawerOpen) return;
    sidebarRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document
        .querySelector<HTMLElement>('[aria-controls="app-sidebar"]')
        ?.focus();
    };
  }, [isDrawerOpen]);

  const { api, getKey } = getOverallCountApi();
  const { data } = useQuery(getKey(), api, {
    refetchOnWindowFocus: userDetails?.role === "super-admin" ? true : false,
    enabled: !isLoggedOut,
  });

  if (isLoggedOut) return null;

  const setRail = (next: boolean) => {
    setRailPreference(next);
    try {
      localStorage.setItem(RAIL_KEY, next ? "1" : "0");
    } catch {
      // Private mode: the choice lasts for this visit only.
    }
  };

  const isModalDrawer = !isDesktop && isDrawerOpen;
  const collapsed = isDesktop && isRail;
  const type = new URLSearchParams(location.search).get("type") ?? "";
  const pageIcon = findPageIcon(location.pathname, type);
  const showTabs =
    !isDesktop && !isInnerPage(location.pathname, location.search);

  // The server checks every request; this keeps a typed address from opening a
  // page the menu hides. Unknown role: the details are still loading.
  const role = userDetails?.role;
  const canOpen = !role || canOpenPage(location.pathname, type, role);
  const isHome = ["/", ROUTES.HOME].includes(location.pathname);
  const page = canOpen ? (
    <Outlet />
  ) : isHome ? (
    <Navigate to={firstPageOf(role)} replace />
  ) : (
    <EmptyState
      icon={<FiLock />}
      title="You don't have access to this page"
      message="Ask a super admin if you need it for your work."
      action={
        <Link to={firstPageOf(role)} className={buttonClass("primary")}>
          Go to your first page
        </Link>
      }
    />
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-canvas">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-white px-3 py-2 text-sm font-medium text-gray-900 shadow-popover focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>

      <aside
        id="app-sidebar"
        ref={sidebarRef}
        inert={!isDesktop && !isDrawerOpen}
        role={isModalDrawer ? "dialog" : undefined}
        aria-modal={isModalDrawer || undefined}
        aria-label={isModalDrawer ? "Menu" : undefined}
        className={
          isDesktop
            ? `h-full shrink-0 bg-brand-700 ${collapsed ? "w-16" : "w-60"}`
            : `fixed inset-y-0 left-0 z-50 w-80 max-w-[85vw] bg-brand-700 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-[translate] duration-200 ease-out ${
                isDrawerOpen ? "translate-x-0" : "-translate-x-full"
              }`
        }
      >
        <DashboardMenu
          accessToken={accessToken}
          overAllCount={data as OverAllCountResponseType}
          collapsed={collapsed}
          onExpand={() => (isDesktop ? setRail(false) : setIsDrawerOpen(true))}
          onClose={isDesktop ? undefined : () => setIsDrawerOpen(false)}
        />
      </aside>

      {!isDesktop ? (
        <div
          aria-hidden
          onClick={() => setIsDrawerOpen(false)}
          className={`fixed inset-0 z-40 bg-gray-900/50 transition-opacity duration-200 ${
            isDrawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
      ) : null}

      <div
        inert={isModalDrawer}
        className="flex h-full min-w-0 flex-1 flex-col"
      >
        <Navbar
          isDesktop={isDesktop}
          isInnerPage={!isDesktop && !showTabs}
          isSidebarOpen={!isRail}
          onToggleSidebar={() => setRail(!isRail)}
          overAllCount={data as OverAllCountResponseType}
        />
        {/* The one page scroller. Definite height: pages that use h-full fill this
            area exactly. Relative: absolutely placed content scrolls here, not
            the document. The scrollbar's 12px are always reserved and taken off
            the right padding, so moving between pages doesn't shift them. */}
        <main
          id="main-content"
          ref={contentRef}
          tabIndex={-1}
          className={`relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain bg-canvas p-4 outline-none lg:p-6 pointer-fine:pr-1 pointer-fine:[scrollbar-gutter:stable] lg:pointer-fine:pr-3 ${
            showTabs ? "[--safe-bottom:0px]" : ""
          }`}
        >
          <PageBoundary resetKey={location.pathname}>
            <PageIconContext.Provider value={pageIcon}>
              {page}
            </PageIconContext.Provider>
          </PageBoundary>
        </main>
        {showTabs ? (
          <AppTabBar
            role={role ?? ""}
            activeHref={findActiveHref(location.pathname, type)}
            overAllCount={data as OverAllCountResponseType}
            isMenuOpen={isDrawerOpen}
            onOpenMenu={() => setIsDrawerOpen(true)}
          />
        ) : null}
      </div>
    </div>
  );
}
