import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

const URL = `${BASE_URL_ADMIN}/calls`;

export interface CallSettings {
  connected: boolean;
  enabled: boolean;
  keyEnding: string;
  /** The account at the call engine. */
  accountName: string;
  shopName: string;
  deliveryNote: string;
  voice: "FEMALE" | "MALE";
  /** Hours in Dhaka. */
  fromHour: number;
  toHour: number;
}

export const CALL_SETTINGS_KEY = ["call-settings"];

export const getCallSettings = () => axios.get<CallSettings>(`${URL}/settings`).then(({ data }) => data);

export const saveCallSettings = (
  patch: Partial<Omit<CallSettings, "connected" | "keyEnding" | "accountName">> & { apiKey?: string },
) => axios.put<CallSettings>(`${URL}/settings`, patch).then(({ data }) => data);

/** `placed`: an order on the Orders page, not a Messenger draft. */
export const callAboutOrder = (id: string, placed = false) => axios.post(`${URL}/${placed ? "placed-order" : "order"}/${id}`);
