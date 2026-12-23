import { BASE_URL_ADMIN } from "@/environment/environment";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import axios from "axios";
import type { Tone } from "../ui";

export interface AddressBook {
  customer_id: number;
  customer_name: string;
  customer_address: string;
  customer_city_name: string;
  customer_zone_name: string;
  customer_area_name: string;
  customer_hub_name: string;
  customer_number: string;
}

export interface FraudResult {
  fraud_level: number;
  fraud_count: number;
  fraud_reason: string;
  is_new: boolean;
  address_book?: AddressBook[];
  customer?: {
    customer_number: string;
    successful_delivery: number;
    total_delivery: number;
  };
}

export interface CourierHistory {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
  name?: string;
  logo?: string;
}

export interface FraudCheckResponse {
  result?: FraudResult;
  allCourierResponse?: { courierData?: Record<string, CourierHistory> };
}

export const checkFraud = async (phoneNumber: string) => {
  const { data } = await axios.post<FraudCheckResponse>(
    `${BASE_URL_ADMIN}/pathao/fraud-check`,
    {
      phoneNumber,
      access_token: (await tryPathaoAccessToken()) || undefined,
    },
  );
  return data;
};

/** Per-courier rows and the combined figure, which arrives as a "summary" row. */
export const splitCourierHistory = (response?: FraudCheckResponse) => {
  const { summary, ...couriers } =
    response?.allCourierResponse?.courierData ?? {};
  return {
    summary: summary as CourierHistory | undefined,
    couriers: Object.entries(couriers).map(([key, data]) => ({ key, ...data })),
  };
};

export const deliveryRatioTone = (ratio: number, hasParcels: boolean): Tone => {
  if (!hasParcels) return "neutral";
  if (ratio >= 80) return "success";
  if (ratio >= 50) return "warning";
  return "danger";
};
