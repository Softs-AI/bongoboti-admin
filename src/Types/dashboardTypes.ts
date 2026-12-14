import { AdminProduct, AdminSingleOrderDetails } from "./adminOrdersTypes";

export interface OverAllCountResponseType {
  success: boolean;
  message: string;
  result: {
    totalProductCount: number;
    pendingOrderCount: number;
    incompleteOrderCount: number;
    pendingReviewsCount: number;
  };
}

export interface OrderSummeryResponseType {
  message: string;
  result: {
    summery: OrderSummeryType;
    statistics: {
      categories: SingleCategorySummery[];
      brands: SingleBrandSummery[];
      status: StatusWiseSummery[];
    };
  };
  success: boolean;
}

export interface OrderSummeryType {
  _id: string;
  totalOrderCount: number;
  totalOrderAmount: number;
  cancelledOrderCount: number;
  cancelledOrderAmount: number;
  deliveredOrderCount: number;
  deliveredOrderAmount: number;
  refundedOrderCount: number;
  refundedOrderAmount: number;
  inProgressOrderCount: number;
  inProgressOrderAmount: number;
  pendingOrderCount: number;
  pendingOrderAmount: number;
  totalOrderedProducts: number;
  totalDeliveredProducts: number;
  totalProfitOnDeliveredProducts: number;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface CategoryWiseOrderSummeryResponseType {
  message: string;
  result: {
    categories: SingleCategorySummery[];
    brands: SingleBrandSummery[];
    status: StatusWiseSummery[];
    sources: SingleSourceSummery[];
    customerSources?: SingleSourceSummery[];
  };
  success: boolean;
}

export interface SingleCategorySummery {
  category: string;
  quantity: number;
}
export interface SingleBrandSummery {
  brand: string;
  quantity: number;
}
export interface SingleSourceSummery {
  source: string;
  totalCount: number;
  totalAmount: number;
}
export interface StatusWiseSummery {
  status: string;
  totalCount: number;
  totalAmount: number;
}

export interface SevenAndThirtyDaysResponse {
  message: string;
  result: {
    report: SevenAndThirtyDaysResult[];
    summery: OrderSummeryType;
    orders: AdminSingleOrderDetails[];
  };
  success: boolean;
}

// The custom-range endpoint spells its summary key "summary"; the weekly and
// monthly ones return "summery".
export interface CustomRangeSummeryResponse {
  message: string;
  result: {
    report: SevenAndThirtyDaysResult[];
    summary: OrderSummeryType;
  };
  success: boolean;
}

export interface SevenAndThirtyDaysResult {
  date: string;
  totalOrderCount: number;
  totalOrderAmount: number;
  cancelledOrderCount: number;
  cancelledOrderAmount: number;
  deliveredOrderCount: number;
  deliveredOrderAmount: number;
  refundedOrderCount: number;
  refundedOrderAmount: number;
  inProgressOrderCount: number;
  inProgressOrderAmount: number;
  pendingOrderCount: number;
  pendingOrderAmount: number;
  predictedTotalAmount: number;
}

export interface YearlySummeryResponse {
  message: string;
  results: MonthlySummery[];
  success: boolean;
}

export interface MonthlySummery {
  month: string;
  totalOrderCount: number;
  totalOrderAmount: number;
  cancelledOrderCount: number;
  cancelledOrderAmount: number;
  deliveredOrderCount: number;
  deliveredOrderAmount: number;
  refundedOrderCount: number;
  refundedOrderAmount: number;
  inProgressOrderCount: number;
  inProgressOrderAmount: number;
  pendingOrderCount: number;
  pendingOrderAmount: number;
  totalOrderedProducts: number;
  totalDeliveredProducts: number;
  totalProfitOnDeliveredProducts: number;
}

export interface StatusWiseOrderSummaryResponse {
  message: string;
  success: boolean;
  data: SingleStatusSummary[];
}

export interface SingleStatusSummary {
  count: number;
  amount: number;
  status: string;
}

export interface GetProductWiseSalesSummaryResponse {
  message: string;
  results: ProductWiseSalesSummary[];
  variants: ProductSizeWiseSalesSummary[];
  metrics: CategoryWiseOrderSummeryResponseType["result"];
  success: boolean;
}

export interface ProductSizeWiseSalesSummary {
  size: string;
  totalQuantity: number;
  totalRevenue: number;
  totalDiscountedRevenue: number;
  totalProfit: number;
}

export interface GetProductWiseSalesSummaryGroupedByCategoryResponse {
  message: string;
  results: CategoryWiseSalesSummary[];
  summary: ProductWiseSalesGrandTotal;
  success: boolean;
}

export interface CategoryWiseSalesSummary {
  category: string;
  products: ProductWiseSalesSummary[];
  totalDiscountedRevenue: number;
  totalProfit: number;
  totalQuantity: number;
  totalRevenue: number;
}

export interface ProductWiseSalesGrandTotal {
  totalOrders: number;
  totalCategories: number;
  totalProducts: number;
  totalQuantity: number;
  totalRevenue: number;
  totalDiscountedRevenue: number;
  totalProfit: number;
}

export interface ProductWiseSalesSummary {
  productId: string;
  name: string;
  size: string;
  image: string;
  category?: string;
  price: number;
  totalQuantity: number;
  totalRevenue: number;
  totalDiscountedRevenue: number;
  totalProfit: number;
}

export interface GetDailyOrderSummeryResponse {
  message: string;
  result: DailyOrderSummeryData;
  success: boolean;
}

export interface DailyOrderSummeryData {
  selectedDate: SelectedDate;
  previousDate: SelectedDate;
}

export interface SelectedDate {
  date: string;
  summery: DailySummery;
  metrics: DailyOrderMetrics;
  totalOrderedProducts: number;
  estimatedProfit: number;
  totalPaymentReceived: number;
  customerAnalytics: CustomerTypeAnalytic[];
  hourlyBreakdown: HourlyOrderSummary[];
  orders: DailySummeryOrderDetailsResponse[];
}

export interface DailySummery {
  categories: SingleCategorySummery[];
  brands: SingleBrandSummery[];
  status: StatusWiseSummery[];
  sources: SingleSourceSummery[];
  customerSources: SingleSourceSummery[];
}

export interface DailyOrderMetrics {
  totalOrderCount: number;
  totalOrderAmount: number;
  cancelledOrderCount: number;
  cancelledOrderAmount: number;
  deliveredOrderCount: number;
  deliveredOrderAmount: number;
  refundedOrderCount: number;
  refundedOrderAmount: number;
  inProgressOrderCount: number;
  inProgressOrderAmount: number;
  pendingOrderCount: number;
  pendingOrderAmount: number;
  predictedTotalAmount: number;
}

export interface CustomerTypeAnalytic {
  customerType: string;
  count: number;
}

export interface HourlyOrderSummary {
  hour: number;
  range: string;
  totalOrders: number;
  totalProducts: number;
  /** Money received (paidAmount) in that hour. */
  totalRevenue: number;
  /** Value of all orders placed in that hour, cancelled included. */
  totalSales?: number;
  /** The cancelled part of totalSales. */
  cancelledSales?: number;
}

export interface DailySummeryOrderDetailsResponse {
  _id: string;
  userId: UserId;
  orderStatus: string;
  products: AdminProduct[];
  totalAmount: number;
  paidAmount: number;
  createdFrom: string;
  customerSource: string;
  createdAt: string;
  orderId: string;
}

export interface UserId {
  _id: string;
  totalCompletedOrderCount: number;
}
