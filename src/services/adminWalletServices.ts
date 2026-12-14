import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";

export type WalletTransactionType =
  | "REFERRAL_EARN"
  | "PURCHASE_EARN"
  | "REDEEM"
  | "REDEEM_REFUND"
  | "REFERRAL_REVERSAL"
  | "PURCHASE_REVERSAL"
  | "ADMIN_ADJUSTMENT";

export interface AdminWalletTransaction {
  _id: string;
  type: WalletTransactionType;
  points: number;
  balanceAfter: number;
  orderId: string;
  note: string;
  createdAt: string;
}

export interface AdminUserWallet {
  referralCode: string;
  walletPoints: number;
  canRedeem: boolean;
  hasUsedReferralCode: boolean;
  referralCodeUsed: string;
  referredOrderCount: number;
  totalReferralEarned: number;
  totalPurchaseEarned: number;
  totalRedeemed: number;
  history: {
    items: AdminWalletTransaction[];
    total: number;
    page: number;
    limit: number;
  };
}

export interface AdminUserWalletResponse {
  success: boolean;
  message: string;
  result: AdminUserWallet;
}

export const getAdminUserWalletApi = (userId: string, page: number) => {
  return {
    api() {
      return axios
        .get<AdminUserWalletResponse>(
          `${BASE_URL_ADMIN}/users/wallet/${userId}`,
          { params: { page, limit: 15 } }
        )
        .then(({ data }) => data);
    },
    getKey() {
      return ["getAdminUserWalletApi", userId, page];
    },
  };
};

export const adminAdjustUserWalletApi = (
  userId: string,
  data: { points: number; note: string }
) =>
  axios
    .post(`${BASE_URL_ADMIN}/users/wallet/${userId}/adjust`, data)
    .then(({ data }) => data);
