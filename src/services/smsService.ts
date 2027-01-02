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

export interface SmsField {
  key: string;
  label: string;
  type?: "text" | "textarea" | "select";
  /** Only its last characters ever come back. */
  secret?: boolean;
  required?: boolean;
  helper?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface SmsProvider {
  id: string;
  label: string;
  hint: string;
  fields: SmsField[];
  values: Record<string, string>;
  /** Last characters of each saved secret, by its field. */
  savedSecrets: Record<string, string>;
}

export interface SmsSettings {
  /** Where the account in use comes from. */
  source: "panel" | "env" | "none";
  /** The gateway in use. */
  provider: string;
  providers: SmsProvider[];
}

export const SMS_SETTINGS_KEY = ["sms-settings"];

/** Super admin only. */
export const getSmsSettings = () =>
  axios.get<SmsSettings>(`${BASE_URL_ADMIN}/sms/settings`).then(({ data }) => data);

/** Saves a gateway's details and puts it in use. An empty secret keeps the saved one. */
export const saveSmsSettings = (settings: { provider: string; values: Record<string, string> }) =>
  axios.put<SmsSettings>(`${BASE_URL_ADMIN}/sms/settings`, settings).then(({ data }) => data);
