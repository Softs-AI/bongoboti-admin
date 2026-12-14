import {
  adminAdjustUserWalletApi,
  getAdminUserWalletApi,
  WalletTransactionType,
} from "@/services/adminWalletServices";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import { ROUTES } from "@/Routes";
import { Link } from "react-router-dom";

const TYPE_LABEL: Record<WalletTransactionType, string> = {
  REFERRAL_EARN: "Referral reward",
  PURCHASE_EARN: "Purchase reward",
  REDEEM: "Redeemed",
  REDEEM_REFUND: "Redeem refunded",
  REFERRAL_REVERSAL: "Referral reversed",
  PURCHASE_REVERSAL: "Purchase reward reversed",
  ADMIN_ADJUSTMENT: "Admin adjustment",
};

const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="rounded-lg border border-gray-100 bg-gray-50 px-4 py-2">
    <div className="text-xs font-medium text-gray-500">{label}</div>
    <div className="mt-1 text-xl font-bold text-gray-800">{value}</div>
  </div>
);

const UserWalletSection = ({ userId }: { userId: string }) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");

  const { api, getKey } = getAdminUserWalletApi(userId, page);
  const { data, isLoading } = useQuery(getKey(), api, {
    enabled: Boolean(userId),
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const { mutate: adjust, isLoading: isAdjusting } = useMutation(
    () => adminAdjustUserWalletApi(userId, { points: Number(points), note }),
    {
      onSuccess: () => {
        toast.success("Wallet updated");
        setPoints("");
        setNote("");
        queryClient.invalidateQueries({ queryKey: ["getAdminUserWalletApi"] });
      },
      onError: (error: any) => {
        toast.error(error?.response?.data?.message ?? "Could not update wallet");
      },
    }
  );

  const wallet = data?.result;
  const items = wallet?.history?.items ?? [];
  const totalPages = Math.max(
    1,
    Math.ceil((wallet?.history?.total ?? 0) / (wallet?.history?.limit ?? 15))
  );

  return (
    <div className="rounded-lg bg-white p-6 shadow-lg">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold">Wallet &amp; Referral</h2>
        {wallet && (
          <span className="rounded-md bg-orange-50 px-3 py-1 font-mono text-lg font-bold tracking-widest text-orange-700">
            Code: {wallet.referralCode}
          </span>
        )}
      </div>

      {isLoading || !wallet ? (
        <p className="text-sm text-gray-500">Loading wallet…</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            <Stat label="Balance (points)" value={wallet.walletPoints} />
            <Stat label="Referred orders" value={wallet.referredOrderCount} />
            <Stat label="Referral earned" value={wallet.totalReferralEarned} />
            <Stat label="Purchase earned" value={wallet.totalPurchaseEarned} />
            <Stat label="Redeemed" value={wallet.totalRedeemed} />
          </div>
          <p className="mt-2 text-sm text-gray-500">
            {wallet.hasUsedReferralCode
              ? `Used referral code ${wallet.referralCodeUsed}`
              : "Has not used a referral code yet"}
          </p>

          {/* Manual adjustment */}
          <div className="mt-4 flex flex-wrap items-end gap-2 rounded-lg border border-gray-100 p-3">
            <div>
              <label className="block text-xs text-gray-500">
                Points (+ add / − remove)
              </label>
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className="w-36 rounded border px-2 py-1.5 text-sm"
                placeholder="e.g. 50 or -50"
              />
            </div>
            <div className="min-w-[200px] flex-1">
              <label className="block text-xs text-gray-500">Reason</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="w-full rounded border px-2 py-1.5 text-sm"
                placeholder="Why is this being adjusted?"
              />
            </div>
            <button
              type="button"
              disabled={
                isAdjusting || !Number(points) || note.trim().length === 0
              }
              onClick={() => adjust()}
              className="rounded bg-orange-500 px-4 py-1.5 text-sm font-semibold text-white disabled:bg-gray-300"
            >
              {isAdjusting ? "Saving…" : "Adjust"}
            </button>
          </div>

          {/* History */}
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-3 py-2">Date</th>
                  <th className="px-3 py-2">Type</th>
                  <th className="px-3 py-2">Order</th>
                  <th className="px-3 py-2">Note</th>
                  <th className="px-3 py-2 text-right">Points</th>
                  <th className="px-3 py-2 text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-3 py-4 text-center text-gray-400">
                      No wallet activity
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item._id} className="border-t border-gray-100">
                      <td className="whitespace-nowrap px-3 py-2">
                        {new Date(item.createdAt).toLocaleString("en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className="px-3 py-2">
                        {TYPE_LABEL[item.type] ?? item.type}
                      </td>
                      <td className="px-3 py-2">
                        {item.orderId ? (
                          <Link
                            to={ROUTES.ORDERS.VIEW(item.orderId)}
                            className="text-blue-600 hover:underline"
                          >
                            {item.orderId}
                          </Link>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="px-3 py-2 text-gray-600">{item.note}</td>
                      <td
                        className={`px-3 py-2 text-right font-semibold ${
                          item.points >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {item.points >= 0 ? "+" : ""}
                        {item.points}
                      </td>
                      <td className="px-3 py-2 text-right">{item.balanceAfter}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="mt-3 flex items-center justify-end gap-3 text-sm">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded border px-3 py-1 disabled:opacity-40"
              >
                Prev
              </button>
              <span>
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border px-3 py-1 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default UserWalletSection;
