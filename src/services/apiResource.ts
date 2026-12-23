import { ROUTES } from "@/Routes";
import axios from "axios";
import Cookies from "js-cookie";

export const readCookie = () => {
  const cookieValue = Cookies.get("GMK-ADMIN");
  if (cookieValue) {
    return cookieValue;
  } else {
    return false;
  }
};

axios.interceptors.request.use(
  (config) => {
    let accessToken = readCookie();
    if (accessToken) {
      config.headers["Authorization"] = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.log(error);
    const message =
      error?.response?.data?.message ||
      error?.response?.data?.error?.message ||
      "";

    if (
      message === "jwt expired" ||
      message === "Session terminated" ||
      message === "session terminated"
    ) {
      document.cookie = `GMK-ADMIN=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
      window.location.href = ROUTES.LOG_IN;
    }
    // Without this a failed request resolves, and callers report success.
    return Promise.reject(error);
  }
);
