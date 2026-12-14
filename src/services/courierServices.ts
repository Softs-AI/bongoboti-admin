import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export type CourierType = "PATHAO" | "STEADFAST" | "REDX" | "CARRYBEE";

export interface SingleCourier {
  _id: string;
  nickname: string;
  courierType: CourierType;
  apiKey: string;
  apiSecret: string;
  username?: string;
  password?: string;
  storeId?: string;
  shopId?: string;
  /** Carrybee: sent as `Client-Context`. */
  clientContext?: string;
  /** Carrybee: the secret in `X-CB-Webhook-Integration-Header`. */
  webhookSecret?: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface GetCouriersResponse {
  status: boolean;
  message: string;
  results: SingleCourier[];
}

export interface SingleCourierResponse {
  status: boolean;
  message: string;
  result?: SingleCourier;
}

export interface CourierPayload {
  nickname: string;
  courierType: CourierType;
  apiKey: string;
  apiSecret?: string;
  username?: string;
  password?: string;
  storeId?: string;
  shopId?: string;
  clientContext?: string;
  /** Blank on edit keeps the saved one. */
  webhookSecret?: string;
}

export const getAdminCouriersApi = () => {
  return {
    api() {
      return axios
        .get<GetCouriersResponse>(
          `${BASE_URL_ADMIN}/couriers/get-all`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAdminCouriersApi"];
    },
  };
};

export const adminAddCourierApi = () => {
  return {
    api(payload: CourierPayload) {
      return axios
        .post<SingleCourierResponse>(
          `${BASE_URL_ADMIN}/couriers/add-new`,
          payload,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddCourierApi"];
    },
  };
};

export const adminUpdateCourierApi = (courierId: string) => {
  return {
    api(payload: CourierPayload) {
      return axios
        .patch<SingleCourierResponse>(
          `${BASE_URL_ADMIN}/couriers/update/${courierId}`,
          payload,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateCourierApi", courierId];
    },
  };
};

export const adminDeleteCourierApi = (courierId: string) => {
  return {
    api() {
      return axios
        .delete<SingleCourierResponse>(
          `${BASE_URL_ADMIN}/couriers/delete/${courierId}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteCourierApi", courierId];
    },
  };
};

/* ── RedX ───────────────────────────────────────────────────────────────
   The RedX API token stays on the server; these calls send only the
   courier's id and the backend signs the request. */

export interface RedxArea {
  id: number;
  name: string;
  post_code: number;
  division_name: string;
  zone_id: number;
}

export interface RedxPickupStore {
  id: number;
  name: string;
  address: string;
  area_name: string;
  area_id: number;
  phone: string;
  created_at: string;
}

export interface RedxCharge {
  deliveryCharge: number;
  codCharge: number;
}

export const getRedxAreasApi = (courierId: string) => {
  return {
    api() {
      return axios
        .get<{ success: boolean; results: RedxArea[] }>(
          `${BASE_URL_ADMIN}/couriers/redx/areas`,
          { params: { courierId } },
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getRedxAreasApi", courierId];
    },
  };
};

export const getRedxPickupStoresApi = (courierId: string) => {
  return {
    api() {
      return axios
        .get<{
          success: boolean;
          results: RedxPickupStore[];
          defaultStoreId: string;
        }>(`${BASE_URL_ADMIN}/couriers/redx/pickup-stores`, {
          params: { courierId },
        })
        .then(({ data }) => data);
    },
    getKey() {
      return ["getRedxPickupStoresApi", courierId];
    },
  };
};

export const getRedxChargeApi = (params: {
  courierId: string;
  delivery_area_id: number;
  pickup_area_id: number;
  cash_collection_amount: number;
  weight: number;
}) => {
  return {
    api() {
      return axios
        .get<{ success: boolean; result: RedxCharge }>(
          `${BASE_URL_ADMIN}/couriers/redx/charge`,
          { params },
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getRedxChargeApi", params];
    },
  };
};

/** The URL to paste into RedX → Developer APIs → Webhook. */
export const getRedxWebhookUrl = (courier: SingleCourier) =>
  `${BASE_URL_ADMIN}/courier-webhooks/redx/${courier._id}?token=${courier.apiSecret}`;

/* ── Carrybee ───────────────────────────────────────────────────────────
   Client ID, Secret and Context stay on the server; these calls send only
   the courier's id. */

export interface CarrybeeCity {
  id: number;
  name: string;
}
export interface CarrybeeZone {
  id: number;
  name: string;
  city_id: number;
}
export interface CarrybeeArea {
  id: number;
  name: string;
  zone_id: number;
}
export interface CarrybeeSuggestion {
  city_id: number;
  city_name: string;
  zone_id: number;
  zone_name: string;
  area_id: number;
  area_name: string;
}
export interface CarrybeeStore {
  id: string;
  name: string;
  contact_person_name: string;
  contact_person_number: string;
  address: string;
  city_id: number;
  zone_id: number;
  area_id: number;
  is_active: boolean;
  is_approved: boolean;
  is_default_pickup_store: boolean;
}

const carrybeeGet = <T,>(path: string, params: Record<string, unknown>) =>
  axios
    .get<{ success: boolean; results: T[]; defaultStoreId?: string }>(
      `${BASE_URL_ADMIN}/couriers/carrybee/${path}`,
      { params },
    )
    .then(({ data }) => data);

export const getCarrybeeCitiesApi = (courierId: string) => ({
  api: () => carrybeeGet<CarrybeeCity>("cities", { courierId }),
  getKey: () => ["getCarrybeeCitiesApi", courierId],
});

export const getCarrybeeZonesApi = (
  courierId: string,
  cityId: number,
) => ({
  api: () =>
    carrybeeGet<CarrybeeZone>(`cities/${cityId}/zones`, { courierId }),
  getKey: () => ["getCarrybeeZonesApi", courierId, cityId],
});

export const getCarrybeeAreasApi = (
  courierId: string,
  cityId: number,
  zoneId: number,
) => ({
  api: () =>
    carrybeeGet<CarrybeeArea>(`cities/${cityId}/zones/${zoneId}/areas`, {
      courierId,
    }),
  getKey: () => ["getCarrybeeAreasApi", courierId, cityId, zoneId],
});

export const searchCarrybeeAreasApi = (
  courierId: string,
  search: string,
) => ({
  api: () =>
    carrybeeGet<CarrybeeSuggestion>("area-suggestion", {
      courierId,
      search,
    }),
  getKey: () => ["searchCarrybeeAreasApi", courierId, search],
});

export const getCarrybeeStoresApi = (courierId: string) => ({
  api: () => carrybeeGet<CarrybeeStore>("stores", { courierId }),
  getKey: () => ["getCarrybeeStoresApi", courierId],
});

/** City and zone Carrybee reads off a written address. */
export const resolveCarrybeeAddressApi = (payload: {
  courierId: string;
  query: string;
}) =>
  axios
    .post<{ success: boolean; result: { city_id: number; zone_id: number } | null }>(
      `${BASE_URL_ADMIN}/couriers/carrybee/address-details`,
      payload,
    )
    .then(({ data }) => data);

/** The URL to put on Carrybee → Webhook Integration. */
export const getCarrybeeWebhookUrl = (courier: SingleCourier) =>
  `${BASE_URL_ADMIN}/courier-webhooks/carrybee/${courier._id}`;

export const getCourierTrackingUrl = (
  bookedCourier: string | null | undefined,
  trackingId: string,
  phoneNumber?: string,
) => {
  if (bookedCourier === "Steadfast") {
    return `https://steadfast.com.bd/t/${trackingId}`;
  }
  if (bookedCourier === "RedX") {
    return `https://redx.com.bd/track-parcel/?trackingId=${trackingId}`;
  }
  if (bookedCourier === "Carrybee") {
    return `https://merchant.carrybee.com/order-track/${encodeURIComponent(trackingId)}`;
  }
  // Pathao, and orders booked before `bookedCourier` existed (all were Pathao).
  return `https://merchant.pathao.com/tracking?consignment_id=${trackingId}&phone=${phoneNumber ?? ""}`;
};
