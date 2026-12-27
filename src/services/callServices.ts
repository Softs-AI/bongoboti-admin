import { BASE_URL_ADMIN } from "@/environment/environment";
import { CallableOrder } from "@/Components/ConfirmationCalls/callState";
import axios from "axios";

const URL = `${BASE_URL_ADMIN}/calls`;

export interface CallSettings {
  connected: boolean;
  /** Messenger orders. */
  enabled: boolean;
  websiteEnabled: boolean;
  waitSeconds: number;
  retries: number;
  dailyLimit: number;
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

/** A placed order, or a Messenger draft when there is no `orderId`. */
export interface CalledOrder extends CallableOrder {
  orderId?: string;
  conversationId?: string;
  isPending: boolean;
}

export interface RecentCalls {
  summary: Record<"called" | "confirmed" | "cancelled" | "askedForPerson" | "missed" | "failed" | "active", number>;
  calls: CalledOrder[];
}

export const RECENT_CALLS_KEY = ["recent-calls"];

export const getRecentCalls = () => axios.get<RecentCalls>(`${URL}/recent`).then(({ data }) => data);

/** A real call about a made-up order. */
export const testCall = (phone: string) => axios.post(`${URL}/test`, { phone });

/** `placed`: an order on the Orders page, not a Messenger draft. */
export const callAboutOrder = (id: string, placed = false) => axios.post(`${URL}/${placed ? "placed-order" : "order"}/${id}`);
