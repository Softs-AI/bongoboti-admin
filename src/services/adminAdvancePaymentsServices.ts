import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/**
 * Customer-submitted bKash/Nagad advance payments awaiting review.
 *
 * Separate from `adminPaymentsServices`, which lists gateway payments. A row
 * here is an unverified claim typed in by a customer on the order-success page;
 * it becomes money only once an admin confirms it against the real statement —
 * the bKash/Nagad merchant account, or the bank account for an NPSB transfer.
 */

export type AdvancePaymentStatus = "pending" | "confirmed" | "rejected";

export interface AdvancePaymentOrderSummary {
  _id: string;
  orderId: string;
  name: string;
  phoneNumber: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  orderStatus: string;
  paymentMethod: string;
}

export interface SingleAdvancePayment {
  _id: string;
  order: AdvancePaymentOrderSummary | null;
  orderId: string;
  userId: string | null;
  paymentMethod: "bkash" | "nagad" | "bank";
  accountNumber: string;
  transactionId: string;
  amount: number;
  status: AdvancePaymentStatus;
  customerName: string;
  customerPhone: string;
  reviewedByName?: string;
  reviewedAt?: string | null;
  reviewNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdvancePaymentsListResponse {
  success: boolean;
  message: string;
  results: SingleAdvancePayment[];
  totalCount: number;
  totalPage: number;
  counts: Record<AdvancePaymentStatus, number>;
}

interface FilterOptions {
  page: number;
  size: number;
  status?: string;
  orderId?: string;
  phoneNumber?: string;
  transactionId?: string;
  paymentMethod?: string;
}

export const getAdminAdvancePaymentsListApi = ({
  page,
  size,
  status,
  orderId,
  phoneNumber,
  transactionId,
  paymentMethod,
}: FilterOptions) => {
  const queryParams = new URLSearchParams({
    page: page ? page.toString() : "1",
    size: size ? size.toString() : "20",
    status: status ?? "",
    orderId: orderId ?? "",
    phoneNumber: phoneNumber ?? "",
    transactionId: transactionId ?? "",
    paymentMethod: paymentMethod ?? "",
  });

  const filter = queryParams.toString();

  return {
    api() {
      return axios
        .get<AdvancePaymentsListResponse>(
          `${BASE_URL_ADMIN}/advance-payments/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        "getAdminAdvancePaymentsListApi",
        page,
        size,
        status,
        orderId,
        phoneNumber,
        transactionId,
        paymentMethod,
      ];
    },
  };
};

export const reviewAdvancePaymentApi = () => {
  return {
    api(data: {
      id: string;
      status: AdvancePaymentStatus;
      reviewNote?: string;
    }) {
      return axios
        .put(`${BASE_URL_ADMIN}/advance-payments/review/${data.id}`, {
          status: data.status,
          reviewNote: data.reviewNote ?? "",
        })
        .then(({ data }) => data);
    },
    getKey() {
      return ["reviewAdvancePaymentApi"];
    },
  };
};

export const deleteAdvancePaymentApi = () => {
  return {
    api(id: string) {
      return axios
        .delete(`${BASE_URL_ADMIN}/advance-payments/delete/${id}`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["deleteAdvancePaymentApi"];
    },
  };
};
