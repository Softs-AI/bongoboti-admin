import { BASE_URL_ADMIN } from "@/environment/environment";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import axios from "axios";

interface filterOptions {
  phoneNumber: string;
  orderId: string;
  txnId: string;
  status?: string;
  size: number;
  page: number;
}

export const getAdminOrderPaymentsListApi = ({
  phoneNumber,
  orderId,
  size,
  page,
  status,
  txnId,
}: filterOptions) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    phoneNumber: phoneNumber ?? "",
    orderId: orderId ?? "",
    status: status ?? "",
    txnId: txnId ?? "",
  });

  const filter = queryParams.toString();
  return {
    api() {
      return axios
        .get<AdminOrderPaymentsListResponse>(
          `${BASE_URL_ADMIN}/payments/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminOrderPaymentsListApi`,
        phoneNumber,
        orderId,
        page,
        size,
        txnId,
        status,
      ];
    },
  };
};

export interface AdminOrderPaymentsListResponse {
  message: string;
  results: SinglePaymentDetails[];
  success: boolean;
  totalCount: number;
  totalPage: number;
}

export interface SinglePaymentDetails {
  _id: string;
  orderId: AdminSingleOrderDetails;
  transactionId: string;
  amount: number;
  status: string;
  paymentId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
  mobileNumber?: string;
  orderStatus?: string;
}
