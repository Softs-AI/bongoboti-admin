import { BASE_URL_ADMIN } from "@/environment/environment";
import { UserDetailsOnHistory } from "@/Types/historyTypes";
import axios from "axios";

export const getAdminSmsDashboardApi = () => {
  return {
    api() {
      return axios
        .get<any>(`${BASE_URL_ADMIN}/sms/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSmsDashboardApi`];
    },
  };
};

export const getAdminSmsListApi = (page: any) => {
  return {
    api() {
      return axios
        .get<GetSmsListResponse>(
          `${BASE_URL_ADMIN}/sms/get-sms-list?page=${page ?? "1"}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSmsListApi`, page];
    },
  };
};

export interface GetSmsListResponse {
  message: string;
  results: SingleSmsDetails[];
  status: boolean;
  total: number;
}

export interface SingleSmsDetails {
  _id: string;
  userDetails: UserDetailsOnHistory;
  mobileNumber: string;
  message: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}


interface SendMessageData {
  name?: string;
  message?: string;
  mobileNumber?: string;
}
export const adminSendSingleMessageApi = () => {
  return {
    api(data: SendMessageData) {
      return axios
        .post<any>(`${BASE_URL_ADMIN}/sms/send-single-message`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminSendSingleMessageApi`];
    },
  };
};

export interface SmsSettings {
  /** Where the account in use comes from. */
  source: "panel" | "env" | "none";
  keyEnding: string;
  senderId: string;
  balanceAccount: string;
}

export const SMS_SETTINGS_KEY = ["sms-settings"];

/** Super admin only. */
export const getSmsSettings = () =>
  axios.get<SmsSettings>(`${BASE_URL_ADMIN}/sms/settings`).then(({ data }) => data);

/** An empty key and secret keep the saved ones. */
export const saveSmsSettings = (
  settings: Pick<SmsSettings, "senderId" | "balanceAccount"> & { apiKey: string; apiSecret: string },
) => axios.put<SmsSettings>(`${BASE_URL_ADMIN}/sms/settings`, settings).then(({ data }) => data);
