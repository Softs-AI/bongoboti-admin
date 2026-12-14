import axios from "axios";
import { BASE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import { AdminGetSingleUserDetailsResponse } from "@/Types/adminUserTypes";

export const getUserDetailsApi = () => {
  return {
    api() {
      return axios
        .get<AdminGetSingleUserDetailsResponse>(
          `${BASE_URL_ADMIN}/admin/get-details`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getUserDetailsApi"];
    },
  };
};

export const updateUserDetailsApi = () => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL}/users/update-details`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["updateUserDetailsApi"];
    },
  };
};
export const updatePasswordApi = () => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL}/users/update-password`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["updateUserDetailsApi"];
    },
  };
};
