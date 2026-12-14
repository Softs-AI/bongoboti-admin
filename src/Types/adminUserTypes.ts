import {
  SingleBrandSummery,
  SingleCategorySummery,
  StatusWiseSummery,
} from "./dashboardTypes";

export interface AdminGetUsersListResponse {
  status: boolean;
  message: string;
  results: AdminSingleUserDetails[];
  totalCount: number;
  totalPage: number;
}
export interface AdminGetSingleUserDetailsResponse {
  status: boolean;
  message: string;
  result: AdminSingleUserDetails;
}

export interface AdminSingleUserDetails {
  _id: string;
  name: string;
  email: string;
  profilePicture: string;
  role: string;
  mobileNumber: string;
  userIpAddress: string;
  suspendedIpAddress: string;
  username: string;
  isSuspended: boolean;
  isIpSuspended: boolean;
  password: string;
  division: string;
  district: string;
  zipCode: string;
  deliveryAddress: string;
  totalOrderCount: number;
  totalOrderAmount: number;
  totalCompletedOrderCount: number;
  totalCompletedOrderAmount: number;
  totalPendingOrderCount: number;
  totalPendingOrderAmount: number;
  totalCanceledOrderCount: number;
  totalCanceledOrderAmount: number;
  totalConfirmedOrderCount: number;
  totalConfirmedOrderAmount: number;
  totalReturnedOrderCount?: number;
  totalReturnedOrderAmount?: number;
  referralCode?: string;
  walletPoints?: number;
  referredBy?: {
    _id: string;
    name: string;
    mobileNumber: string;
    referralCode: string;
  } | null;
  referralCodeUsed?: string;
  createdAt: Date;
  updatedAt: Date;
  __v: number;
}

export interface AdminGetSingleUserOrderDetailsResponse {
  status: boolean;
  message: string;
  result: UserOrderDetailsResult;
}

export interface UserOrderDetailsResult {
  orders: UserSingleOrder[];
  summery: SingleUserSummery;
}

export interface UserSingleOrder {
  orderId: string;
  name: string;
  phone: string;
  division: string;
  district: string;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  bkashNumber: string;
  couponDiscount: number;
  offerDiscount?: number;
  orderStatus: string;
  deliveryAddress: string;
  deliveryCharge: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface SingleUserSummery {
  categories: SingleCategorySummery[];
  brands: SingleBrandSummery[];
  status: StatusWiseSummery[];
}

export interface AdminCustomerStats {
  totalCustomers: number;
  newThisMonth: number;
  orderingCustomers: number;
  repeatCustomers: number;
  referredCustomers: number;
  pointsOutstanding: number;
  customersCanRedeem: number;
  suspendedCustomers: number;
  deliveredRevenue: number;
  minRedeemPoints: number;
}

export interface AdminCustomerStatsResponse {
  status: boolean;
  message: string;
  result: AdminCustomerStats;
}
