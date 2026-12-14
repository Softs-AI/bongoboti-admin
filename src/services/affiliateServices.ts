import { BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import axios from "axios";
import { CouponOrderDetails, UserDetailsInCoupon } from "./couponServices";

export const getAdminAffiliateDashboardApi = ({
  couponType,
}: {
  couponType: string;
}) => {
  return {
    api() {
      return axios
        .get<GetAffiliateDashboardResponse>(
          `${BASE_URL_ADMIN}/affiliate/affiliate-dashboard?couponType=${couponType}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminAffiliateDashboardApi`];
    },
  };
};

export const getAffiliateUserListApi = () => {
  return {
    api() {
      return axios
        .get<GetAffiliateUsersResponse>(
          `${BASE_URL_ADMIN}/affiliate/get-all-users`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAffiliateUserListApi`];
    },
  };
};

export const getAffiliateUserDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetAffiliateDashboardResponse>(
          `${BASE_URL_ADMIN}/affiliate/user/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAffiliateUserDetailsApi`];
    },
  };
};

export const getAffiliatePaymentRequestsApi = ({
  couponType,
}: {
  couponType: string;
}) => {
  return {
    api() {
      return axios
        .get<GetAffiliatePaymentRequestsResponse>(
          `${BASE_URL_ADMIN}/affiliate/payment-requests?couponType=${couponType}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAffiliatePaymentRequestsApi`];
    },
  };
};

export const getAffiliatePaymentDetailsApi = (id: string) => {
  return {
    api() {
      return axios
        .get<GetSingleAffiliatePaymentDetailsResponse>(
          `${BASE_URL_ADMIN}/affiliate/payment-request/${id}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAffiliatePaymentDetailsApi`];
    },
  };
};

export const createAffiliatePaymentRequestApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/affiliate/request-payment`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["createAffiliatePaymentRequestApi"];
    },
  };
};

export const updateAffiliatePaymentRequestApi = () => {
  return {
    api(data: any) {
      return axios
        .patch(`${BASE_URL_ADMIN}/affiliate/payment-requests/${data.id}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["updateAffiliatePaymentRequestApi"];
    },
  };
};

export interface GetAffiliatePaymentRequestsResponse {
  message: string;
  count: number;
  results: SinglePaymentRequestDetails[];
}

export interface SinglePaymentRequestDetails {
  _id: string;
  affiliateUser: UserDetailsInCoupon;
  resolvedBy: UserDetailsInCoupon;
  couponOrders: CouponOrderDetails[];
  amount: number;
  status: string;
  notes: any[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface GetAffiliateUsersResponse {
  message: string;
  results: Result[];
  status: boolean;
  totalCount: number;
}

export interface Result {
  _id: string;
  affiliateUser: AdminSingleUserDetails;
  totalOrderCount: number;
  totalCancelledOrderCount: number;
  totalReturnedOrderCount: number;
  totalDeliveredOrderCount: number;
  totalEarning: number;
  totalGivenDiscountToCustomer: number;
  withdrawAbleAmount: number;
  paymentRequestedAmount: number;
  totalPaidAmount: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
  totalPendingEarning: number;
  totalOrderAmountCount: number;
}

export interface GetAffiliateDashboardResponse {
  message: string;
  result: SingleStatusWiseDataOfAffiliate;
  type: string;
  status: boolean;
}

export interface SingleStatusWiseDataOfAffiliate {
  _id: string;
  affiliateUser: string;
  totalOrderCount: number;
  totalOrderAmount: number;
  totalOrderAmountCount: number;
  totalCancelledOrderCount: number;
  totalReturnedOrderCount: number;
  totalDeliveredOrderCount: number;
  totalPendingEarning: number;
  totalEarning: number;
  totalGivenDiscountToCustomer: number;
  withdrawAbleAmount: number;
  paymentRequestedAmount: number;
  totalPaidAmount: number;
  createdAt: string;
  updatedAt: string;
  __v: number;
  totalCancelledOrderAmount: number;
  totalPendingOrderCount: number;
  totalReturnedOrderAmount: number;
}

export interface GetSingleAffiliatePaymentDetailsResponse {
  message: string;
  result: SingleAffiliatePaymentDetails;
  status: boolean;
}

export interface SingleAffiliatePaymentDetails {
  _id: string;
  affiliateUser: AdminSingleUserDetails;
  couponOrders: CouponOrderDetails[];
  amount: number;
  status: string;
  notes: any[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}