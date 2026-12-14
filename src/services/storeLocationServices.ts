//banners

import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface GetStoreLocationsResponse {
  message: string;
  results: SingleStoreLocation[];
  status: boolean;
}

export interface SingleStoreLocation {
  _id: string;
  branchName: string;
  address: string;
  imageUrl: string;
  mapLink: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export const getAdminStoreLocationListApi = () => {
  return {
    api() {
      return axios
        .get<GetStoreLocationsResponse>(
          `${BASE_URL_ADMIN}/shop-location/get-all`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminStoreLocationListApi`];
    },
  };
};

export const adminAddNewStoreLocationApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/shop-location/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewStoreLocationApi"];
    },
  };
};

export const adminUpdateStoreLocationApi = (id: string) => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL_ADMIN}/shop-location/update/${id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminUpdateStoreLocationApi"];
    },
  };
};

export const adminDeleteStoreLocationApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/shop-location/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminDeleteStoreLocationApi"];
    },
  };
};
