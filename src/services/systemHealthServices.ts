import { BASE_URL_ADMIN } from "@/environment/environment";
import {
  RealtimeTrafficResponse,
  SystemHealthResponse,
} from "@/Types/systemHealthTypes";
import axios from "axios";

/**
 * Backend contract used by the System Health page.
 *
 *   GET {BASE_URL_ADMIN}/system/health
 *     -> SystemHealthResponse   (service probes, uptime, cpu/memory/disk, error rate)
 *
 *   GET {BASE_URL_ADMIN}/system/realtime-traffic?window=30
 *     -> RealtimeTrafficResponse (active visitors, per-minute timeline, top pages,
 *                                 sources, devices, recent events)
 *
 * Realtime pushes arrive over the existing socket connection on the
 * "realtimeTraffic" event carrying a RealtimeTrafficResult payload.
 */

export const getSystemHealthApi = (windowSeconds = 120) => {
  return {
    api() {
      return axios
        .get<SystemHealthResponse>(
          `${BASE_URL_ADMIN}/system/health?window=${windowSeconds}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSystemHealthApi`, windowSeconds];
    },
  };
};

export const getRealtimeTrafficApi = (windowMinutes = 30) => {
  return {
    api() {
      return axios
        .get<RealtimeTrafficResponse>(
          `${BASE_URL_ADMIN}/system/realtime-traffic?window=${windowMinutes}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getRealtimeTrafficApi`, windowMinutes];
    },
  };
};
