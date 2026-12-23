import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export interface AdminGetCouponsResponse {
  message: string;
  results: SingleCouponDetails[];
  status: boolean;
}

export interface SingleCouponDetails {
  _id: string;
  userDetails: UserDetailsInCoupon;
  discountType: string;
  discountAmount: number;
  minimumOrderAmount: number;
  couponCode: string;
  companyDiscountTypeForCollaborator: string;
  companyDiscountForCollaborator: number;
  expiryDate: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface UserDetailsInCoupon {
  _id: string;
  name: string;
  email: string;
  role: string;
  mobileNumber: string;
}

export interface GetCouponOrdersResponse {
  message: string;
  totalCount: number;
  results: CouponOrderDetails[];
  type: string;
  status: boolean;
}

export interface CouponOrderDetails {
  _id: string;
  couponDetails: SingleCouponDetails;
  couponCreatorDetails: AdminSingleUserDetails;
  userDetails: string;
  orderDetails: AdminSingleOrderDetails;
  totalOrderAmount: number;
  totalProductPrice: number;
  generatedProfitOnAffiliate: number;
  discount: number;
  paymentStatus: string;
  notes: any[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export const getAdminCouponListApi = ({
  couponType,
}: {
  couponType: string;
}) => {
  return {
    api() {
      return axios
        .get<AdminGetCouponsResponse>(
          `${BASE_URL_ADMIN}/coupons/get-all?couponType=${couponType}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminCouponListApi`, couponType];
    },
  };
};

export const getAdminCouponOrdersListApi = ({
  couponType,
}: {
  couponType: string;
}) => {
  return {
    api() {
      return axios
        .get<GetCouponOrdersResponse>(
          `${BASE_URL_ADMIN}/coupons/orders?couponType=${couponType}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminCouponOrdersListApi`, couponType];
    },
  };
};

/* export const getAdminCouponListApi = ({
  phoneNumber,
  name,
  size,
  page,
}: userListFilterOptions) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    phoneNumber: phoneNumber ?? "",
    name: name ?? "",
  });
  const filter = queryParams.toString();
  return {
    api() {
      return axios
        .get<AdminGetUsersListResponse>(
          `${BASE_URL_ADMIN}/coupons/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getAdminCouponListApi`, phoneNumber, name, size, page];
    },
  };
};
 */

export const adminAddNewCouponApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/coupons/add-new`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminAddNewCouponApi"];
    },
  };
};
