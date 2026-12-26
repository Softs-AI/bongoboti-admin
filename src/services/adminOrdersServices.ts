import {
  AdminOrdersListResponse,
  AdminSingleOrderDetailsResponse,
  IncompleteOrdersResponse,
} from "@/Types/adminOrdersTypes";
import { BASE_URL, BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

interface filterOptions {
  phoneNumber: string;
  orderId: string;
  name: string;
  orderStatus?: string;
  size: number;
  page: number;
  hasCoupon?: string;
  orderType?: string;
  createdFrom?: string;
  customerSource?: string;
}

export const getAdminOrdersListApi = ({
  phoneNumber,
  orderId,
  name,
  orderStatus,
  size,
  page,
  hasCoupon,
  orderType,
  createdFrom,
  customerSource,
}: filterOptions) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    phoneNumber: phoneNumber ?? "",
    orderId: orderId ?? "",
    name: name ?? "",
    orderStatus: orderStatus ?? "",
    hasCoupon: hasCoupon ?? "false",
    orderType: orderType ?? "all",
    createdFrom: createdFrom ?? "",
    customerSource: customerSource ?? "",
  });

  const filter = queryParams.toString();
  return {
    api() {
      return axios
        .get<AdminOrdersListResponse>(
          `${BASE_URL_ADMIN}/orders/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminOrdersListApi`,
        phoneNumber,
        orderId,
        name,
        orderStatus,
        createdFrom,
        customerSource,
        page,
        size,
      ];
    },
  };
};

export interface AdminOrderListSummary {
  total: { count: number; amount: number };
  statuses: { status: string; count: number; amount: number }[];
  createdFromOptions: string[];
  customerSourceOptions: string[];
}

/** Per-status counts for the current list filters (status itself excluded). */
export const getAdminOrderListSummaryApi = (filters: {
  phoneNumber?: string;
  orderId?: string;
  name?: string;
  createdFrom?: string;
  customerSource?: string;
}) => {
  const params = new URLSearchParams(
    Object.entries(filters).filter(([, v]) => Boolean(v)) as [string, string][]
  );
  return {
    api() {
      return axios
        .get<{ success: boolean; result: AdminOrderListSummary }>(
          `${BASE_URL_ADMIN}/orders/list-summary?${params.toString()}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      // Shares the list's key prefix, so every place that refreshes the order
      // list after a status change refreshes these counts too.
      return [
        "getAdminOrdersListApi",
        "summary",
        filters.phoneNumber,
        filters.orderId,
        filters.name,
        filters.createdFrom,
        filters.customerSource,
      ];
    },
  };
};

export const adminGetOrdersDetailsApi = (orderId: string) => {
  return {
    api() {
      return axios
        .get<AdminSingleOrderDetailsResponse>(
          `${BASE_URL_ADMIN}/orders/single-order/${orderId}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminGetOrdersDetailsApi"];
    },
  };
};

export const getAdminIncompleteOrdersListApi = ({
  phoneNumber,
  orderId,
  name,
  orderStatus,
  size,
  page,
  hasCoupon,
  orderType,
  source,
}: filterOptions & { source?: string }) => {
  const queryParams = new URLSearchParams({
    size: size ? size.toString() : "20",
    page: page ? page.toString() : "1",
    phoneNumber: phoneNumber ?? "",
    orderId: orderId ?? "",
    name: name ?? "",
    status: orderStatus ?? "",
    hasCoupon: hasCoupon ?? "false",
    orderType: orderType ?? "all",
    source: source ?? "",
  });

  const filter = queryParams.toString();
  return {
    api() {
      return axios
        .get<IncompleteOrdersResponse>(
          `${BASE_URL_ADMIN}/incomplete-orders/get-all?${filter}`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getAdminOrdersListApi`,
        phoneNumber,
        orderId,
        name,
        orderStatus,
        page,
        size,
        source,
      ];
    },
  };
};

export const adminUpdateIncompleteOrderStatusApi = () => {
  return {
    api(data: { orderId: string; status: string }) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/incomplete-orders/update/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminUpdateIncompleteOrderStatusApi`];
    },
  };
};

interface OrderStatusUpdateData {
  orderId?: string;
  newStatus?: string;
  message: string;
  userId?: string;
}

export const adminUpdateOrderStatusApi = () => {
  return {
    api(data: OrderStatusUpdateData) {
      return axios
        .patch<any>(`${BASE_URL_ADMIN}/orders/update/${data.orderId}`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminUpdateOrderStatusApi`];
    },
  };
};

export const adminUpdateDeliveryAddressApi = () => {
  return {
    api(data: any) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/update/delivery-address/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminUpdateDeliveryAddressApi`];
    },
  };
};

export const adminUpdateOrderItemsApi = () => {
  return {
    api(data: any) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/update/order-items/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminUpdateOrderItemsApi`];
    },
  };
};

interface OrderTrackingUpdateData {
  orderId?: string;
  trackingId?: string;
  userId?: string;
}

export const adminAddOrderTrackingApi = () => {
  return {
    api(data: OrderTrackingUpdateData) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/add/tracking/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddOrderTrackingApi`];
    },
  };
};

interface OrderDeliveryCostUpdateData {
  orderId?: string;
  deliveryCost?: number;
  userId?: string;
}

export const adminAddOrderDeliveryCostApi = () => {
  return {
    api(data: OrderDeliveryCostUpdateData) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/add/delivery-cost/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddOrderDeliveryCostApi`];
    },
  };
};

interface OrderDeliveryChargeUpdateData {
  orderId?: string;
  deliveryCharge?: number;
  userId?: string;
}

export const adminAddOrderDeliveryChargeApi = () => {
  return {
    api(data: OrderDeliveryChargeUpdateData) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/add/delivery-charge/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddOrderDeliveryChargeApi`];
    },
  };
};

interface OrderProductRemoveData {
  orderId?: string;
  userId?: string;
  productId: string;
}

export const adminRemoveOrderProductChargeApi = () => {
  return {
    api(data: OrderProductRemoveData) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/orders/remove-product/${data.orderId}`,
          data,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddOrderDeliveryChargeApi`];
    },
  };
};

export const createNewOrderWithoutUserApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL}/orders/add-new-without-user`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["createNewOrderWithoutUserApi"];
    },
  };
};

export const adminGenerateBulkPdfApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/orders/generate-bulk`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminGenerateBulkPdfApi"];
    },
  };
};

export const adminGetBulkOrdersPdfApi = () => {
  return {
    api() {
      return axios
        .get<any>(`${BASE_URL_ADMIN}/orders/get-pdfs`)
        .then(({ data }) => data);
    },
    getKey() {
      return ["adminGetBulkOrdersPdfApi"];
    },
  };
};

interface OrderNoteUpdateData {
  name?: string;
  message?: string;
  orderId?: string;
}

export const adminAddOrderNoteApi = () => {
  return {
    api(data: OrderNoteUpdateData) {
      return axios
        .patch<any>(`${BASE_URL_ADMIN}/orders/add/note/${data.orderId}`, {
          note: data,
        })
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddOrderNoteApi`];
    },
  };
};

export const sendOrderToPosApi = () => {
  return {
    api(data: any) {
      return axios
        .post(`${BASE_URL_ADMIN}/orders/send-order-to-pos`, data)
        .then(({ data }) => data);
    },
    getKey() {
      return ["sendOrderToPosApi"];
    },
  };
};

export const adminAddIncompleteOrderNoteApi = () => {
  return {
    api(data: OrderNoteUpdateData) {
      return axios
        .patch<any>(
          `${BASE_URL_ADMIN}/incomplete-orders/add/note/${data.orderId}`,
          {
            note: data,
          },
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`adminAddIncompleteOrderNoteApi`];
    },
  };
};