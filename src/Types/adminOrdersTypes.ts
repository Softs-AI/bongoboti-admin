import {
  SingleCouponDetails,
  UserDetailsInCoupon,
} from "@/services/couponServices";
import { AdminSingleUserDetails } from "./adminUserTypes";

export interface AdminOrdersListResponse {
  message: string;
  results: AdminSingleOrderDetails[];
  success: boolean;
  totalCount: number;
  totalPage: number;
}

export interface AdminSingleOrderDetailsResponse {
  message: string;
  result: AdminSingleOrderDetails;
  success: boolean;
}

export interface AdminSingleOrderDetails {
  bookedCourier?: "Steadfast" | "Pathao" | "RedX" | "Carrybee" | "" | null;
  courierTracking: string;
  courierTrackingUrl?: string;
  _id: string;
  orderId: string;
  customerSource: string;
  userId: AdminSingleUserDetails;
  name: string;
  phoneNumber: string;
  userIpAddress: string;
  email: string;
  division: string;
  district: string;
  deliveryAddress: string;
  paymentMethod: string;
  bkashNumber: string;
  transactionId: string;
  orderStatus: string;
  trackingHistory: AdminTrackingHistory[];
  notes: AdminNote[];
  products: AdminProduct[];
  productPrice: number;
  deliveryCharge: number;
  deliveryCost: number;
  delivery: string;
  orderType: string;
  createdBy: string;
  createdFrom: string;
  discount: number;
  couponDiscount: number;
  adminDiscount: number;
  /** Storefront offer discount (flat + cart amount); 0 on older orders. */
  offerDiscount?: number;
  flatOfferDiscount?: number;
  cartOfferDiscount?: number;
  isFreeDeliveryOffer?: boolean;
  offerLabel?: string;
  referralCode?: string;
  referralDiscount?: number;
  referralRewardPoints?: number;
  purchaseRewardPoints?: number;
  pointsRedeemed?: number;
  walletReversed?: boolean;
  totalAmount: number;
  paidAmount: number;
  userSubmittedAmount: number;
  dueAmount: number;
  /** The automatic call that asks the customer to confirm. */
  confirmationCall?: { ref?: string; status?: string; reason?: string; at?: string };
  posOrderId: string;
  isSentToPos: string;
  /** Any line was a pre-order product when ordered. */
  isPreOrder?: boolean;
  posOrderSerialNo: string;
  coupon: {
    _id: string;
    couponDetails: SingleCouponDetails;
    couponCreatorDetails: UserDetailsInCoupon;
    paymentStatus: string;
    discount: number;
  };
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface AdminTrackingHistory {
  time: string;
  message: string;
  _id: string;
}

export interface AdminNote {
  name: string;
  time: string;
  message: string;
  _id: string;
}

export interface AdminProduct {
  productId: string;
  name: string;
  variantLabel?: string;
  image: string;
  mainImageUrl: string;
  price: number;
  discountPrice: number;
  buyingPrice: number;
  quantity: number;
  brand: string;
  _id: string;
  isPreOrder?: boolean;
}

export interface IncompleteOrdersResponse {
  success: boolean;
  message: string;
  total: number;
  page: number;
  pages: number;
  data: SingleIncompleteOrderDetails[];
}

export interface SingleIncompleteOrderDetails {
  _id: string;
  sessionId: string;
  __v: number;
  createdAt: string;
  deliveryAddress: string;
  name: string;
  notes: Note[];
  phoneNumber: string;
  products: IncompleteOrderProduct[];
  status: string;
  updatedAt: string;
  userIpAddress: string;
  /** With delivery; only on Messenger drafts. */
  totalAmount?: number;
  /** The automatic call that asks the customer to confirm. */
  confirmationCall?: { ref?: string; status?: string; reason?: string; at?: string };
}

export interface Note {
  name: string;
  time: string;
  message: string;
  _id: string;
}

export interface IncompleteOrderProduct {
  quantity: number;
  productDetails: AdminProduct;
}
