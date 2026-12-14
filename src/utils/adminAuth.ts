import { ROUTES } from "@/Routes";
import { logoutAdminSessionApi } from "@/services/adminSessionServices";
import Cookies from "js-cookie";

export const clearAdminAuthCookie = () => {
  Cookies.remove("GMK-ADMIN");
  document.cookie = `GMK-ADMIN=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

export const logoutAdmin = async (navigate?: (path: string) => void) => {
  try {
    await logoutAdminSessionApi();
  } catch {
    // Still clear local auth even if the server call fails.
  } finally {
    clearAdminAuthCookie();
    if (navigate) {
      navigate(ROUTES.LOG_IN);
    } else {
      window.location.href = ROUTES.LOG_IN;
    }
  }
};
