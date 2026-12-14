import {
  AdminGetSingleUserDetailsResponse,
  AdminGetSingleUserOrderDetailsResponse,
  AdminCustomerStatsResponse,
  AdminGetUsersListResponse,
} from "@/Types/adminUserTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

interface userListFilterOptions {
  phoneNumber: string;
  name: string;
  referralCode?: string;
  segment?: string;
  sort?: string;
  size: number;
  page: number;
}

export const getAdminUsersListApi = ({
  phoneNumber,
  name,
  referralCode = "",
  segment = "",
  sort = "",
  size,
  page,
}: userListFilterOptions) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    phoneNumber: phoneNumber ?? "",
    name: name ?? "",
    referralCode,
    segment,
    sort,
  });
  const filter = queryParams.toString();
  return {
    api() {
      return axios
        .get<AdminGetUsersListResponse>(
          `${BASE_URL_ADMIN}/users/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminUsersListApi`,
        phoneNumber,
        name,
        referralCode,
        segment,
        sort,
        size,
        page,
      ];
    },
  };
};

export const getAdminSingleUserDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<AdminGetSingleUserDetailsResponse>(
          `${BASE_URL_ADMIN}/users/single-user/${id}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleUserDetailsApi`, id];
    },
  };
};

export const getAdminSingleUserDetailsByMobileApi = (mobileNumber: string) => {
  return {
    api() {
      return axios
        .get<AdminGetSingleUserDetailsResponse>(
          `${BASE_URL_ADMIN}/users/single-user-by-mobile/${mobileNumber}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleUserDetailsByMobileApi`, mobileNumber];
    },
  };
};

export const getAdminSingleUserOrderDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<AdminGetSingleUserOrderDetailsResponse>(
          `${BASE_URL_ADMIN}/users/single-user-orders/${id}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminSingleUserOrderDetailsApi`, id];
    },
  };
};

export const adminSuspendUserApi = () => {
  return {
    api({ id, isSuspended }: { id: string; isSuspended: boolean }) {
      return axios
        .post<any>(`${BASE_URL_ADMIN}/users/suspend/${id}`, { isSuspended })
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminSuspendUserApi`];
    },
  };
};

export const adminSuspendUserIPApi = () => {
  return {
    api({ id, isSuspended }: { id: string; isSuspended: boolean }) {
      return axios
        .post<any>(`${BASE_URL_ADMIN}/users/ip-suspend/${id}`, { isSuspended })
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminSuspendUserIPApi`];
    },
  };
};

export const getAdminCustomerStatsApi = () => {
  return {
    api() {
      return axios
        .get<AdminCustomerStatsResponse>(`${BASE_URL_ADMIN}/users/stats`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAdminCustomerStatsApi"];
    },
  };
};
