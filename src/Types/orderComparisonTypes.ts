export interface OrderComparisonResponse {
  message: string;
  result: OrderComparisonResult;
  success: boolean;
}

export interface OrderComparisonResult {
  current: ComparisonPeriodReport;
  previous: ComparisonPeriodReport;
  timeline: ComparisonTimelinePoint[];
  peak: {
    current: ComparisonPeak | null;
    previous: ComparisonPeak | null;
  };
  change: Record<ComparisonChangeKey, ComparisonChange>;
}

export type ComparisonChangeKey =
  | "totalOrderAmount"
  | "totalOrderCount"
  | "deliveredOrderAmount"
  | "deliveredOrderCount"
  | "cancelledOrderCount"
  | "averageOrderValue"
  | "totalOrderedProducts"
  | "totalProfitOnDeliveredProducts";

export interface ComparisonPeriodReport {
  startDate: string;
  endDate: string;
  label: string;
  dayCount: number;
  summary: ComparisonPeriodSummary;
  report: ComparisonDailyBreakdown[];
}

export interface ComparisonPeriodSummary extends ComparisonMetrics {
  totalOrderedProducts: number;
  totalDeliveredProducts: number;
  totalProfitOnDeliveredProducts: number;
  averageOrderValue: number;
}

export interface ComparisonMetrics {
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
}

export interface ComparisonDailyBreakdown extends ComparisonMetrics {
  date: string;
  label: string;
}

export interface ComparisonTimelinePoint {
  dayIndex: number;
  label: string;
  current: ComparisonDailyBreakdown | null;
  previous: ComparisonDailyBreakdown | null;
}

export interface ComparisonPeak {
  dayIndex: number;
  label: string;
  date: string;
  totalOrderAmount: number;
  totalOrderCount: number;
}

export interface ComparisonChange {
  current: number;
  previous: number;
  difference: number;
  percentage: number;
  direction: "up" | "down" | "flat";
}

export interface OrderComparisonQuery {
  currentStart: string;
  currentEnd: string;
  compareStart: string;
  compareEnd: string;
}
