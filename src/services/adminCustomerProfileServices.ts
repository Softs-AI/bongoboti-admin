import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

/* Admin customer page: one call returns the whole profile. */

export interface CustomerProfileUser {
  _id: string;
  name: string;
  email?: string;
  mobileNumber?: string;
  profilePicture?: string;
  division?: string;
  district?: string;
  zipCode?: string;
  deliveryAddress?: string;
  signUpMethod?: string;
  signUpBy?: string;
  dateOfBirth?: string | null;
  isSuspended?: boolean;
  isIpSuspended?: boolean;
  suspendedIpAddress?: string | null;
  userIpAddress?: string;
  referralCode?: string;
  referralCodeUsed?: string;
  referredBy?: { _id: string; name: string; mobileNumber?: string; referralCode?: string } | null;
  referredCount: number;
  walletPoints?: number;
  totalOrderCount?: number;
  totalConfirmedOrderCount?: number;
  totalCompletedOrderCount?: number;
  totalCanceledOrderCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CustomerProfileStats {
  totalOrders: number;
  deliveredOrders: number;
  lifetimeValue: number;
  openOrders: number;
  openAmount: number;
  lostOrders: number;
  averageOrderValue: number;
  successRate: number | null;
  itemsBought: number;
  totalDiscount: number;
  firstOrderAt: string | null;
  lastOrderAt: string | null;
  daysSinceLastOrder: number | null;
  averageDaysBetweenOrders: number | null;
}

export interface CustomerOrderItem {
  productId: string;
  name: string;
  image: string;
  variantLabel?: string;
  brand?: string;
  quantity: number;
  price: number;
  discountPrice: number;
}

export interface CustomerOrderRow {
  orderId: string;
  createdAt: string;
  updatedAt?: string;
  orderStatus: string;
  paymentMethod: string;
  name: string;
  phoneNumber: string;
  deliveryAddress: string;
  district?: string;
  division?: string;
  productPrice: number;
  deliveryCharge: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  discount: number;
  pointsRedeemed: number;
  offerLabel: string;
  courierTracking: string;
  isPreOrder: boolean;
  orderType: string;
  items: CustomerOrderItem[];
}

export interface CustomerPurchasedProduct {
  productId: string;
  name: string;
  image: string;
  brand?: string;
  category?: string;
  variantLabel?: string;
  quantity: number;
  delivered: number;
  orders: number;
  amount: number;
  lastOrderedAt: string;
  lastOrderId: string;
}

export interface CustomerNamedTotal {
  name: string;
  quantity: number;
  amount: number;
}

export interface CustomerProductLite {
  _id: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  discountPrice: number;
  isAvailable: boolean;
}

export interface CustomerTimelineEvent {
  type: "account" | "referral" | "order" | "review" | "incomplete";
  at: string;
  title: string;
  detail?: string;
  ref?: string;
}

export interface CustomerProfile {
  user: CustomerProfileUser;
  stats: CustomerProfileStats;
  statusBreakdown: { status: string; count: number; amount: number }[];
  orders: CustomerOrderRow[];
  products: CustomerPurchasedProduct[];
  brands: CustomerNamedTotal[];
  categories: CustomerNamedTotal[];
  addresses: {
    address: string;
    district: string;
    division: string;
    count: number;
    lastUsedAt: string;
  }[];
  phones: { phone: string; count: number }[];
  activity: {
    reviews: {
      _id: string;
      rating: number;
      message: string;
      image: string;
      isApproved: boolean;
      createdAt: string;
      product: CustomerProductLite | null;
    }[];
    wishlist: { addedAt: string; product: CustomerProductLite }[];
    cart: { quantity: number; updatedAt: string; product: CustomerProductLite }[];
    bongobotikaChats: number;
    incompleteCheckouts: number;
  };
  timeline: CustomerTimelineEvent[];
  /** Null when none of their orders was made in Messenger. */
  messenger?: {
    conversationId: string;
    lastMessageAt: string;
    assignedTo: string;
    /** 0 to 100. */
    rating: number | null;
    summary: string;
    facts: string[];
    mood: string;
    stage: string;
    cases: { _id: string; reason: string; openedAt: string; closedAt?: string; closedBy?: string }[];
  } | null;
}

export const getAdminCustomerProfileApi = (userId: string) => ({
  api() {
    return axios
      .get<{ status: boolean; result: CustomerProfile }>(
        `${BASE_URL_ADMIN}/users/customer-profile/${userId}`,
      )
      .then(({ data }) => data.result);
  },
  getKey() {
    return ["getAdminCustomerProfileApi", userId];
  },
});
