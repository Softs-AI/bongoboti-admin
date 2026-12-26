import { ROUTES } from "@/Routes";
import { QueryCache, QueryClient } from "@tanstack/react-query";
import axios, { AxiosError } from "axios";
import { toast } from "react-hot-toast";

export const isAxiosError = (error: any): error is AxiosError<unknown> => {
  return axios.isAxiosError(error);
};

/**
 * Sends a signed-out admin to the login page and back here afterwards. The
 * signed-out pages are left alone: an old token still gets a 401 there, and
 * redirecting would reload the login page for ever.
 */
const redirectToLogin = () => {
  const path = window.location.pathname;
  if (path === ROUTES.LOG_IN || path === ROUTES.FORGOT_PASSWORD) return;
  window.location.href = `${ROUTES.LOG_IN}?redirect=${path}`;
};

const defaultQueryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (err: any) => {
      if (isAxiosError(err)) {
        if (err?.response?.status === 401 && typeof window !== "undefined") {
          redirectToLogin();
          return;
        }
        if (err?.response?.status === 400) {
          toast.error(`${err}`, {
            id: `${err}`,
          });
          return;
        }
        if (
          err?.response?.status != null &&
          err?.response?.status >= 400 &&
          err?.response?.status < 500
        ) {
          toast.error(`${err}`, {
            id: `${err}`,
          });
        }
      }
    },
  }),
});

defaultQueryClient.setDefaultOptions({
  queries: {
    staleTime: 0,
    retry: 1,
    notifyOnChangeProps: ["data", "error"],
  },
  mutations: {
    onError: (err) => {
      if (isAxiosError(err)) {
        if (err?.response?.status === 401 && typeof window !== "undefined") {
          redirectToLogin();
          return;
        }
        if (err?.response?.status === 400) {
          toast.error(`${err}`, {
            id: `${err}`,
          });
          return;
        }
        if (
          err?.response?.status != null &&
          err?.response?.status >= 400 &&
          err?.response?.status < 500
        ) {
          toast.error(`${err}`, {
            id: `${err}`,
          });
        }
      }
    },
  },
});

export { defaultQueryClient };
