import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface GetGeneralContentResponse {
  message: string;
  result: {
    _id: string;
    content: string;
    __v: number;
  };
  status: boolean;
}

export const getAdminTermsApi = () => {
  return {
    api() {
      return axios
        .get<GetGeneralContentResponse>(`${BASE_URL_ADMIN}/content/get-terms`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminTermsApi`];
    },
  };
};
export const getAdminAboutApi = () => {
  return {
    api() {
      return axios
        .get<GetGeneralContentResponse>(`${BASE_URL_ADMIN}/content/get-about`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminAboutApi`];
    },
  };
};
export const getAdminPrivacyApi = () => {
  return {
    api() {
      return axios
        .get<GetGeneralContentResponse>(`${BASE_URL_ADMIN}/content/get-privacy`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminPrivacyApi`];
    },
  };
};
export const getAdminShippingApi = () => {
  return {
    api() {
      return axios
        .get<GetGeneralContentResponse>(
          `${BASE_URL_ADMIN}/content/get-shipping`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminShippingApi`];
    },
  };
};
export const getAdminReturnApi = () => {
  return {
    api() {
      return axios
        .get<GetGeneralContentResponse>(`${BASE_URL_ADMIN}/content/get-return`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminReturnApi`];
    },
  };
};
