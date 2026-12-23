import {
  GetDailyOrderSummeryResponse,
  GetProductWiseSalesSummaryGroupedByCategoryResponse,
  CustomRangeSummeryResponse,
  GetProductWiseSalesSummaryResponse,
  OrderSummeryResponseType,
  OverAllCountResponseType,
  SevenAndThirtyDaysResponse,
  StatusWiseOrderSummaryResponse,
  YearlySummeryResponse,
} from "@/Types/dashboardTypes";
import {
  InsightRange,
  SalesInsightsResponse,
  StoreInsightsResponse,
} from "@/Types/dashboardInsightTypes";
import {
  OrderComparisonQuery,
  OrderComparisonResponse,
} from "@/Types/orderComparisonTypes";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export const getOverallCountApi = () => {
  return {
    api() {
      return axios
        .get<OverAllCountResponseType>(`${BASE_URL_ADMIN}/dashboard/counts`)
        .then(({ data }) => data);
    },
    getKey() {
      return [`getOverallCountApi`];
    },
  };
};
/** Sales, products, customers and searches of one period. */
export const getSalesInsightsApi = (range: InsightRange) => {
  return {
    api() {
      return axios
        .get<SalesInsightsResponse>(
          `${BASE_URL_ADMIN}/dashboard/sales-insights`,
          { params: { range } }
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSalesInsightsApi`, range];
    },
  };
};

/** Visitors, stock, saved products and open work as they stand now. */
export const getStoreInsightsApi = () => {
  return {
    api() {
      return axios
        .get<StoreInsightsResponse>(
          `${BASE_URL_ADMIN}/dashboard/store-insights`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getStoreInsightsApi`];
    },
  };
};

export const getOrdersSummeryApi = () => {
  return {
    api() {
      return axios
        .get<OrderSummeryResponseType>(
          `${BASE_URL_ADMIN}/dashboard/orders-summery`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getOrdersSummeryApi`];
    },
  };
};

export const getCustomOrderSummeryApi = (start_date: Date, end_date: Date) => {
  return {
    api() {
      return axios
        .get<CustomRangeSummeryResponse>(
          `${BASE_URL_ADMIN}/dashboard/custom-orders-summery?start_date=${start_date.toISOString()}&end_date=${end_date.toISOString()}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getCustomOrderSummeryApi`,
        start_date.toISOString(),
        end_date.toISOString(),
      ];
    },
  };
};

/* export const getCategoryWiseOrderSummeryApi = () => {
  return {
    api() {
      return axios
        .get<CategoryWiseOrderSummeryResponseType>(
          `${BASE_URL_ADMIN}/dashboard/category-and-brand-wise-order-summery`,
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getCategoryWiseOrderSummeryApi`];
    },
  };
}; */

export const getTodaysOrderSummeryApi = (date: Date) => {
  return {
    api() {
      return axios
        .get<GetDailyOrderSummeryResponse>(
          `${BASE_URL_ADMIN}/dashboard/todays-orders-summery?date=${date.toISOString()}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      // The day, not the moment, so reopening the report finds it in the cache.
      return [`getTodaysOrderSummeryApi`, date.toDateString()];
    },
  };
};

export const getStatusWiseOrderSummeryApi = () => {
  return {
    api() {
      return axios
        .get<StatusWiseOrderSummaryResponse>(
          `${BASE_URL_ADMIN}/orders/status-wise-summary`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getStatusWiseOrderSummeryApi`];
    },
  };
};

export const getSevenDaysOrderSummeryApi = () => {
  return {
    api() {
      return axios
        .get<SevenAndThirtyDaysResponse>(
          `${BASE_URL_ADMIN}/dashboard/seven-days-orders-summery`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getSevenDaysOrderSummeryApi`];
    },
  };
};
export const getThirtyDaysOrderSummeryApi = ({
  month,
  year,
}: {
  month: number;
  year: number;
}) => {
  return {
    api() {
      return axios
        .get<SevenAndThirtyDaysResponse>(
          `${BASE_URL_ADMIN}/dashboard/thirty-days-orders-summery?month=${month}&year=${year}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getThirtyDaysOrderSummeryApi`, month, year];
    },
  };
};

export const getYearlyOrderSummeryApi = ({ year }: { year: number }) => {
  return {
    api() {
      return axios
        .get<YearlySummeryResponse>(
          `${BASE_URL_ADMIN}/dashboard/yearly-orders-summery?year=${year}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getYearlyOrderSummeryApi`, year];
    },
  };
};

export const getProductWiseSalesSummeryApi = (
  start_date: Date,
  end_date: Date,
  status: string
) => {
  return {
    api() {
      return axios
        .get<GetProductWiseSalesSummaryGroupedByCategoryResponse>(
          `${BASE_URL_ADMIN}/dashboard/product-wise-sales-summary?start_date=${start_date.toISOString()}&end_date=${end_date.toISOString()}&status=${status}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [`getProductWiseSalesSummeryApi`, start_date, end_date, status];
    },
  };
};

export const getSingleProductSalesSummeryApi = (
  start_date: Date,
  end_date: Date,
  status: string,
  productId: string
) => {
  return {
    api() {
      return axios
        .get<GetProductWiseSalesSummaryResponse>(
          `${BASE_URL_ADMIN}/dashboard/single-product-sales-summary/${productId}?start_date=${start_date.toISOString()}&end_date=${end_date.toISOString()}&status=${status}`
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getSingleProductSalesSummeryApi`,
        productId,
        start_date,
        end_date,
        status,
      ];
    },
  };
};

export const getOrdersComparisonReportApi = ({
  currentStart,
  currentEnd,
  compareStart,
  compareEnd,
}: OrderComparisonQuery) => {
  return {
    api() {
      return axios
        .get<OrderComparisonResponse>(
          `${BASE_URL_ADMIN}/dashboard/orders-comparison`,
          {
            params: {
              current_start: currentStart,
              current_end: currentEnd,
              compare_start: compareStart,
              compare_end: compareEnd,
            },
          }
        )
        .then(({ data }) => data);
    },
    getKey() {
      return [
        `getOrdersComparisonReportApi`,
        currentStart,
        currentEnd,
        compareStart,
        compareEnd,
      ];
    },
  };
};
