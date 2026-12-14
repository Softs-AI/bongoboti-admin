import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/**
 * Syncing the shop's products to its Meta (Facebook / Instagram) catalog. The
 * catalog id and access token are fields of the Meta settings page; these calls
 * only report the sync and run it.
 */

export type MetaSyncState = "idle" | "running" | "submitted" | "failed";

export interface MetaCatalogInfo {
  /** A catalog id *and* an access token are saved in the Meta settings. */
  connected: boolean;
  catalogId: string;
  hasToken: boolean;
  autoSync: boolean;
  productCount: number;
  syncState: MetaSyncState;
  lastSyncAt: string | null;
  lastSyncItemCount: number | null;
  lastSyncError: string;
  batchCount: number;
  /** How the last full sync was grouped, and into how many groups. */
  lastSyncGroupBy: "none" | "brand" | "category";
  lastSyncGroupCount: number;
  setsState: "idle" | "running" | "done" | "failed";
  setsSummary: string;
  setsAt: string | null;
}

export interface MetaBatchStatus {
  handle: string;
  status: string;
  errorsTotal: number;
  warningsTotal: number;
  errors: { id?: string; message: string }[];
}

export interface MetaBatchStatusResult {
  batches: MetaBatchStatus[];
  errorsTotal: number;
  warningsTotal: number;
  inProgress: boolean;
}

interface ApiResponse<T> {
  success: boolean;
  message: string;
  result: T;
}

const url = `${BASE_URL_ADMIN}/meta-catalog`;

export const getMetaCatalogApi = () => ({
  api() {
    return axios
      .get<ApiResponse<MetaCatalogInfo>>(url)
      .then(({ data }) => data);
  },
  getKey() {
    return ["getMetaCatalogApi"];
  },
});

export const testMetaCatalogApi = () =>
  axios
    .post<ApiResponse<{ name: string; productCount: number | null }>>(`${url}/test`, {})
    .then(({ data }) => data);

export type MetaGroupBy = "none" | "brand" | "category";

/** Sends every product; with `groupBy`, group by group (and makes the sets). */
export const syncMetaCatalogApi = (options: {
  groupBy: MetaGroupBy;
  createSets: boolean;
}) =>
  axios
    .post<ApiResponse<{ productCount: number }>>(`${url}/sync`, options)
    .then(({ data }) => data);

export const getMetaCatalogStatusApi = () =>
  axios
    .get<ApiResponse<MetaBatchStatusResult>>(`${url}/status`)
    .then(({ data }) => data);

/** All products as a Meta data-feed CSV, built on the server. */
export const exportMetaCatalogCsvApi = async () => {
  const response = await axios.get<Blob>(`${url}/export`, { responseType: "blob" });
  return {
    blob: response.data,
    exported: Number(response.headers["x-exported-count"] ?? 0),
    skipped: Number(response.headers["x-skipped-count"] ?? 0),
  };
};

/** Makes one Meta product set per brand or per category (in the background). */
export const createMetaProductSetsApi = (kind: "brand" | "category") =>
  axios
    .post<ApiResponse<{ kind: string }>>(`${url}/product-sets`, { kind })
    .then(({ data }) => data);
