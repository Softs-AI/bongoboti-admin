import {
  adminAdjustUserWalletApi,
  getAdminUserWalletApi,
  WalletTransactionType,
} from "@/services/adminWalletServices";
import {
  AdminTable,
  adminListFooterClass,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import {
  Button,
  EmptyState,
  ErrorState,
  Panel,
  StatStrip,
  TableSkeleton,
} from "@/Components/ui";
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

const inputClass =
  "h-9 w-full rounded-md border border-gray-300 bg-white px-3 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-500 hover:border-gray-400 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/15";

const UserWalletSection = ({ userId }: { userId: string }) => {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");

  const { api, getKey } = getAdminUserWalletApi(userId, page);
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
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

  if (isLoading || !wallet) {
    return (
      <Panel flush>
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
          <TableSkeleton rows={5} />
        )}
      </Panel>
    );
  }

  return (
    <div className="space-y-4">
      <StatStrip
        items={[
          { key: "balance", label: "Balance", value: wallet.walletPoints, hint: "Points" },
          {
            key: "code",
            label: "Referral code",
            value: wallet.referralCode,
            hint: wallet.hasUsedReferralCode
              ? `Used code ${wallet.referralCodeUsed}`
              : "Has not used a code yet",
          },
          { key: "referred", label: "Referred orders", value: wallet.referredOrderCount },
          { key: "referral", label: "Referral earned", value: wallet.totalReferralEarned },
          { key: "purchase", label: "Purchase earned", value: wallet.totalPurchaseEarned },
          { key: "redeemed", label: "Redeemed", value: wallet.totalRedeemed },
        ]}
      />

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel title="Wallet history" flush>
          {items.length ? (
            <div className="overflow-x-auto rounded-b-lg">
              <AdminTable minWidth="min-w-[720px]">
                <thead>
                  <tr>
                    <th className={adminTh}>Date</th>
                    <th className={adminTh}>Type</th>
                    <th className={adminTh}>Order</th>
                    <th className={adminTh}>Note</th>
                    <th className={adminThRight}>Points</th>
                    <th className={adminThRight}>Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id} className={adminRowClass()}>
                      <td className={`${adminTd} whitespace-nowrap`}>
                        {new Date(item.createdAt).toLocaleString("en-GB", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </td>
                      <td className={adminTd}>
                        {TYPE_LABEL[item.type] ?? item.type}
                      </td>
                      <td className={adminTd}>
                        {item.orderId ? (
                          <Link
                            to={ROUTES.ORDERS.VIEW(item.orderId)}
                            className="font-medium text-gray-900 hover:text-brand-600 hover:underline"
                          >
                            {item.orderId}
                          </Link>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className={adminTd}>{item.note}</td>
                      <td
                        className={`${adminTdRight} font-medium ${
                          item.points >= 0 ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {item.points >= 0 ? "+" : ""}
                        {item.points}
                      </td>
                      <td className={adminTdRight}>{item.balanceAfter}</td>
                    </tr>
                  ))}
                </tbody>
              </AdminTable>
            </div>
          ) : (
            <EmptyState title="No wallet activity" />
          )}
          {totalPages > 1 ? (
            <div className={`${adminListFooterClass} border-t border-line px-4 pb-3`}>
              <span className="text-xs text-gray-500 tabular-nums">
                {wallet.history?.total} entries
              </span>
              <CustomPagination
                className=""
                currentPage={page}
                totalPages={totalPages}
                handlePageChange={setPage}
              />
            </div>
          ) : null}
        </Panel>

        <Panel title="Adjust points">
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Points
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(e.target.value)}
                className={`${inputClass} mt-1 font-normal`}
                placeholder="50 to add, -50 to remove"
              />
            </label>
            <label className="block text-sm font-medium text-gray-700">
              Reason
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className={`${inputClass} mt-1 font-normal`}
                placeholder="Why is this being adjusted?"
              />
            </label>
            <Button
              variant="primary"
              loading={isAdjusting}
              disabled={!Number(points) || note.trim().length === 0}
              onClick={() => adjust()}
            >
              {isAdjusting ? "Saving…" : "Adjust points"}
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  );
};

export default UserWalletSection;
