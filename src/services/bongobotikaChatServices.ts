import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  BongobotikaChatDetailsResponse,
  BongobotikaChatListResponse,
  BongobotikaChatSummaryResponse,
} from "@/Types/bongobotikaChatTypes";
import axios from "axios";

/**
 * Backend contract used by the Bongobotika Chats page.
 *
 *   GET {BASE_URL_ADMIN}/bongobotika-chats/summary?search=&from=&to=&customerType=
 *     &hasProducts=&hasErrors=&language=&limit=
 *     -> totals, languages, outcomes, top searches, top products, daily trend
 *
 *   GET {BASE_URL_ADMIN}/bongobotika-chats/list?…same filters…&page=&size=
 *     -> conversations, most recently active first
 *
 *   GET {BASE_URL_ADMIN}/bongobotika-chats/:sessionId
 *     -> one conversation with every exchange in order
 *
 * `search` matches session/visitor ids and anything said in the chat.
 */

const buildQuery = (params: Record<string, string | number | undefined>) => {
  const query = Object.entries(params)
    .filter(
      ([, value]) => value !== undefined && value !== "" && value !== "all",
    )
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");
  return query ? `?${query}` : "";
};

export interface BongobotikaChatFilterParams {
  search?: string;
  from?: string;
  to?: string;
  /** "registered" | "guest" */
  customerType?: string;
  /** "true" | "false" */
  hasProducts?: string;
  /** "true" */
  hasErrors?: string;
  /** "bn" | "en" | "mixed" */
  language?: string;
}

export const getBongobotikaChatSummaryApi = (
  filters: BongobotikaChatFilterParams & { limit?: number },
) => {
  const params = { limit: 10, ...filters };
  return {
    api() {
      return axios
        .get<BongobotikaChatSummaryResponse>(
          `${BASE_URL_ADMIN}/bongobotika-chats/summary${buildQuery(params)}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getBongobotikaChatSummaryApi", params];
    },
  };
};

export const getBongobotikaChatListApi = (
  filters: BongobotikaChatFilterParams & { page?: number; size?: number },
) => {
  const params = { page: 1, size: 20, ...filters };
  return {
    api() {
      return axios
        .get<BongobotikaChatListResponse>(
          `${BASE_URL_ADMIN}/bongobotika-chats/list${buildQuery(params)}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getBongobotikaChatListApi", params];
    },
  };
};

export const getBongobotikaChatDetailsApi = ({
  sessionId,
}: {
  sessionId: string;
}) => {
  return {
    api() {
      return axios
        .get<BongobotikaChatDetailsResponse>(
          `${BASE_URL_ADMIN}/bongobotika-chats/${encodeURIComponent(sessionId)}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getBongobotikaChatDetailsApi", sessionId];
    },
  };
};
