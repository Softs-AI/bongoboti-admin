import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  SearchQueriesListResponse,
  SearchQuerySummaryResponse,
} from "@/Types/searchQueryTypes";
import axios from "axios";

/**
 * Backend contract used by the Search Queries page.
 *
 *   GET {BASE_URL_ADMIN}/search-queries/summary?from=&to=&limit=
 *     -> totals, top searched terms, zero-result terms, per-day trend
 *
 *   GET {BASE_URL_ADMIN}/search-queries/list?search=&from=&to=&hasResults=&page=&size=
 *     -> raw newest-first log of every search a customer ran
 */

const buildQuery = (params: Record<string, string | number | undefined>) => {
  const query = Object.entries(params)
    .filter(([, value]) => value !== undefined && value !== "")
    .map(([key, value]) => `${key}=${encodeURIComponent(String(value))}`)
    .join("&");
  return query ? `?${query}` : "";
};

export const getSearchQuerySummaryApi = ({
  from,
  to,
  limit = 15,
}: {
  from?: string;
  to?: string;
  limit?: number;
}) => {
  return {
    api() {
      return axios
        .get<SearchQuerySummaryResponse>(
          `${BASE_URL_ADMIN}/search-queries/summary${buildQuery({
            from,
            to,
            limit,
          })}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSearchQuerySummaryApi`, from, to, limit];
    },
  };
};

export const getSearchQueriesListApi = ({
  search,
  from,
  to,
  hasResults,
  page = 1,
  size = 30,
}: {
  search?: string;
  from?: string;
  to?: string;
  hasResults?: string;
  page?: number;
  size?: number;
}) => {
  return {
    api() {
      return axios
        .get<SearchQueriesListResponse>(
          `${BASE_URL_ADMIN}/search-queries/list${buildQuery({
            search,
            from,
            to,
            hasResults: hasResults === "all" ? undefined : hasResults,
            page,
            size,
          })}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getSearchQueriesListApi`,
        search,
        from,
        to,
        hasResults,
        page,
        size,
      ];
    },
  };
};
