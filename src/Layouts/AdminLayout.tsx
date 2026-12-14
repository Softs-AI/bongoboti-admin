import DashboardMenu from "@/Components/DashboardMenu/DashboardMenu";
import Navbar from "@/Components/Navbar/Navbar";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import { getOverallCountApi } from "@/services/dashboardServices";
import { OverAllCountResponseType } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import Cookies from "js-cookie";
import { useContext, useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userDetails }: ContextDataType = useContext(DataContext);

  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      setIsSidebarOpen(false);
    }
  };

  const accessToken = Cookies.get("GMK-ADMIN");
  if (!accessToken?.length) {
    console.log("i am logout");
    window.location.href = ROUTES.LOG_IN;
    navigate(ROUTES.LOG_IN);
    return null;
  }

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location]);

  const { api, getKey } = getOverallCountApi();
  const { data } = useQuery(getKey(), api, {
    refetchOnWindowFocus: userDetails?.role === "super-admin" ? true : false,
  });

  return (
    <section
      style={{
        height: "100vh",
        overflowY: "hidden",
        width: "100vw",
      }}
    >
      <div className="flex h-full overflow-hidden w-full">
        <div className="bg-primary text-white h-full md:w-[220px] hidden sm:hidden md:block">
          <DashboardMenu
            accessToken={accessToken ? accessToken : ""}
            isSidebarOpen={isSidebarOpen}
            setIsSidebarOpen={setIsSidebarOpen}
            overAllCount={data as OverAllCountResponseType}
          />
        </div>
        <div className="z-50">
          <div
            className={`fixed inset-y-0 top-[0px] z-30 h-sidebar w-[240px] transform overflow-y-auto bg-primary text-white transition-transform delay-200 duration-200 md:relative md:top-0 md:translate-x-0 lg:w-[220px] xl:w-[240px] ${
              isSidebarOpen
                ? "md:translate-x-0 fixed"
                : "-translate-x-full hidden"
            }`}
          >
            <DashboardMenu
              accessToken={accessToken ? accessToken : ""}
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
              overAllCount={data as OverAllCountResponseType}
            />
          </div>
        </div>
        {isSidebarOpen && (
          <div
            className="absolute z-40 h-full w-full cursor-pointer bg-[#28243d5e]"
            onClick={() => setIsSidebarOpen(false)}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label="Close sidebar"
          />
        )}
        <div className="w-full md:w-[calc(100vw-220px)] lg:w-[calc(100vw-220px)] xl:w-[calc(100vw-220px)] h-full">
          <div
            style={{
              position: "sticky",
              width: "100%",
              // zIndex: 999,
              height: "50px",
              top: 0,
            }}
          >
            <Navbar
              isSidebarOpen={isSidebarOpen}
              setIsSidebarOpen={setIsSidebarOpen}
              overAllCount={data as OverAllCountResponseType}
            />
          </div>
          <div
            className="w-full overflow-auto overflow-y-auto px-2 pt-2"
            style={{
              height: "calc(100vh - 60px)",
            }}
          >
            <Outlet />
          </div>
        </div>
      </div>
    </section>
  );
}
