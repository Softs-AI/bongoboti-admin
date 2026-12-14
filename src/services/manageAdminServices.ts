import {
  AdminGetSingleUserDetailsResponse,
  AdminGetUsersListResponse,
} from "@/Types/adminUserTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export const getAdminListApi = () => {
  return {
    api() {
      return axios
        .get<AdminGetUsersListResponse>(`${BASE_URL_ADMIN}/admin/get-all`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminList`];
    },
  };
};

export const getUserDetailsByEmailApi = (email: string) => {
  return {
    api() {
      return axios
        .get<AdminGetSingleUserDetailsResponse>(
          `${BASE_URL_ADMIN}/admin/users/${email}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getUserDetailsByEmailApi`];
    },
  };
};

interface UserUpdateData {
  userId: string;
  role: string;
}

export const updateUserRoleApi = () => {
  return {
    api(data: UserUpdateData) {
      return axios
        .post<AdminGetUsersListResponse>(
          `${BASE_URL_ADMIN}/admin/update-user-role`,
          data
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`updateUserRole`];
    },
  };
};
