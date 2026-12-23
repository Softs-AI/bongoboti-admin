import { DailyOrderMetrics } from "./dashboardTypes";

export type InsightRange = "today" | "7d" | "30d" | "3m";

export interface InsightTrendPoint {
  label: string;
  /** The span in full, for the tooltip. */
  title: string;
  sales: number;
  orders: number;
  previousSales: number;
  previousOrders: number;
  newCustomers: number;
}

export interface PeriodFigure {
  current: number;
  previous: number;
}

export interface OrderGroup {
  name: string;
  count: number;
  amount: number;
}

export interface SoldProduct {
  id: string;
  name: string;
  image: string;
  units: number;
  amount: number;
}

export interface SoldCategory {
  name: string;
  units: number;
  amount: number;
}

export interface TopSearch {
  query: string;
  count: number;
  noResult: number;
}

export interface SalesInsights {
  range: InsightRange;
  from: string;
  to: string;
  previousFrom: string;
  previousTo: string;
  current: DailyOrderMetrics;
  previous: DailyOrderMetrics;
  products: PeriodFigure;
  received: PeriodFigure;
  profit: {
    difference: number;
    /** Sent to super admins only. */
    current?: number;
    previous?: number;
  };
  trend: InsightTrendPoint[];
  topProducts: SoldProduct[];
  categories: SoldCategory[];
  sources: OrderGroup[];
  payments: OrderGroup[];
  districts: OrderGroup[];
  customers: {
    new: number;
    previousNew: number;
    buyers: number;
    returningBuyers: number;
  };
  searches: { total: number; noResult: number; top: TopSearch[] };
}

export interface SavedProduct {
  id: string;
  name: string;
  image: string;
  stock: number;
  customers: number;
}

export interface LowStockProduct {
  id: string;
  name: string;
  image: string;
  stock: number;
}

export interface VisitorDay {
  label: string;
  title: string;
  visitors: number;
  views: number;
}

export interface StoreInsights {
  visitors: VisitorDay[];
  funnel: {
    visitors: number;
    addedToCart: number;
    checkout: number;
    ordered: number;
  };
  devices: { name: string; visitors: number }[];
  stock: {
    total: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    units: number;
    lowStockThreshold: number;
    runningLow: LowStockProduct[];
  };
  inCarts: SavedProduct[];
  inWishlists: SavedProduct[];
  openWork: {
    refundRequests: number;
    paymentsToCheck: number;
    ordersToBook: number;
  };
}

export interface SalesInsightsResponse {
  success: boolean;
  message: string;
  result: SalesInsights;
}

export interface StoreInsightsResponse {
  success: boolean;
  message: string;
  result: StoreInsights;
}
