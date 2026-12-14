import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export type OfferScheduleMode = "always" | "dateRange" | "weekly";
export type OfferDiscountType = "PERCENT" | "FIXED";

/** Times are Bangladesh time. weekDays: 0 = Sunday … 6 = Saturday. */
export interface OfferSchedule {
  mode: OfferScheduleMode;
  startAt?: string | null;
  endAt?: string | null;
  weekDays: number[];
  startTime: string;
  endTime: string;
}

export interface FlatDiscountOffer {
  isActive: boolean;
  label: string;
  discountType: OfferDiscountType;
  value: number;
  schedule: OfferSchedule;
}

export interface FreeDeliveryOffer {
  isActive: boolean;
  label: string;
  minCartAmount: number;
  schedule: OfferSchedule;
}

export interface CartDiscountOffer {
  isActive: boolean;
  label: string;
  minCartAmount: number;
  discountType: OfferDiscountType;
  value: number;
  maxDiscount: number;
  schedule: OfferSchedule;
}

export interface PopupBannerOffer {
  isActive: boolean;
  imageUrl: string;
  redirectUrl: string;
  schedule: OfferSchedule;
}

export interface OfferSettings {
  flatDiscount: FlatDiscountOffer;
  freeDelivery: FreeDeliveryOffer;
  cartDiscount: CartDiscountOffer;
  popupBanner: PopupBannerOffer;
  updatedAt?: string;
}

export interface AdminGetOfferSettingsResponse {
  status: boolean;
  message: string;
  result: OfferSettings;
}

export const getOfferSettingsApi = () => {
  return {
    api() {
      return axios
        .get<AdminGetOfferSettingsResponse>(`${BASE_URL_ADMIN}/settings/offers`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getOfferSettingsApi`];
    },
  };
};

export const adminUpdateOfferSettingsApi = () => {
  return {
    api(data: OfferSettings) {
      return axios
        .put<AdminGetOfferSettingsResponse>(
          `${BASE_URL_ADMIN}/settings/offers`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateOfferSettingsApi"];
    },
  };
};
