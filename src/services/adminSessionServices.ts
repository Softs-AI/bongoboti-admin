import {
  AdminSessionsResponse,
  TerminateSessionResponse,
} from "@/Types/adminSessionTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export const getAllAdminSessionsApi = () => {
  return {
    api() {
      return axios
        .get<AdminSessionsResponse>(`${BASE_URL_ADMIN}/sessions`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAllAdminSessions"];
    },
  };
};

export const getMyAdminSessionsApi = () => {
  return {
    api() {
      return axios
        .get<AdminSessionsResponse>(`${BASE_URL_ADMIN}/sessions/me`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getMyAdminSessions"];
    },
  };
};

export const terminateAdminSessionApi = () => {
  return {
    api(sessionId: string) {
      return axios
        .delete<TerminateSessionResponse>(
          `${BASE_URL_ADMIN}/sessions/${sessionId}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["terminateAdminSession"];
    },
  };
};

export const logoutAdminSessionApi = () => {
  return axios
    .post(`${BASE_URL_ADMIN}/sessions/logout`)
    .then(({ data }) => data);
};
