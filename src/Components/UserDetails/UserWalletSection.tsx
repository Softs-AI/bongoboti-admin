import {
  adminAdjustUserWalletApi,
  getAdminUserWalletApi,
  WalletTransactionType,
} from "@/services/adminWalletServices";
import {
  Button,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  ErrorState,
  NumberField,
  Panel,
  StatStrip,
  TableSkeleton,
  TextField,
  formatDayTime,
} from "@/Components/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useContext, useState } from "react";
import toast from "react-hot-toast";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";

const TYPE_LABEL: Record<WalletTransactionType, string> = {
  REFERRAL_EARN: "Referral reward",
  PURCHASE_EARN: "Purchase reward",
  REDEEM: "Redeemed",
  REDEEM_REFUND: "Redeem refunded",
  REFERRAL_REVERSAL: "Referral reversed",
  PURCHASE_REVERSAL: "Purchase reward reversed",
  ADMIN_ADJUSTMENT: "Admin adjustment",
};

type WalletEntry = Awaited<
  ReturnType<ReturnType<typeof getAdminUserWalletApi>["api"]>
>["result"]["history"]["items"][number];

const columns: Column<WalletEntry>[] = [
  {
    key: "date",
    header: "Date",
    className: "whitespace-nowrap",
    cell: (item) => formatDayTime(item.createdAt),
  },
  {
    key: "type",
    header: "Type",
    cell: (item) => TYPE_LABEL[item.type] ?? item.type,
  },
  {
    key: "order",
    header: "Order",
    cell: (item) =>
      item.orderId ? (
        <CellMain to={ROUTES.ORDERS.VIEW(item.orderId)} title={item.orderId} />
      ) : null,
  },
  { key: "note", header: "Note", wideOnPhone: true, cell: (item) => item.note },
  {
    key: "points",
    header: "Points",
    align: "right",
    cell: (item) => (
      <span
        className={`font-medium ${
          item.points >= 0 ? "text-emerald-700" : "text-red-700"
        }`}
      >
        {item.points >= 0 ? "+" : ""}
        {item.points}
      </span>
    ),
  },
  {
    key: "balance",
    header: "Balance",
    align: "right",
    cell: (item) => item.balanceAfter,
  },
];

const UserWalletSection = ({ userId }: { userId: string }) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  // Keep in step with the wallet rule in the backend's adminAccess.
  const canAdjust = ["super-admin", "admin"].includes(userDetails?.role ?? "");
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [points, setPoints] = useState("");
  const [note, setNote] = useState("");

  const { api, getKey } = getAdminUserWalletApi(userId, page);
  const { data, isLoading, isError, isPreviousData, refetch } = useQuery(getKey(), api, {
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
      onError: (error) => {
        toast.error(
          (isAxiosError(error) && error.response?.data?.message) ||
            "Could not update wallet",
        );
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
    <div className="space-y-5">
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

      <div
        className={`grid items-start gap-5 ${canAdjust ? "xl:grid-cols-[minmax(0,1fr)_340px]" : ""}`}
      >
        <Panel title="Wallet history" flush className="overflow-hidden">
          <DataTable
            bare
            label="Wallet history"
            rows={items}
            rowKey={(item) => item._id}
            columns={columns}
            fetching={isPreviousData}
            minWidth={720}
            empty={<EmptyState title="No wallet activity" />}
            pagination={
              totalPages > 1
                ? {
                    page,
                    pageSize: wallet.history?.limit ?? 15,
                    total: wallet.history?.total,
                    totalPages,
                    onPageChange: setPage,
                  }
                : undefined
            }
          />
        </Panel>

        {canAdjust ? (
          <Panel title="Adjust points">
            <div className="flex flex-col gap-4">
              <NumberField
                label="Points"
                helper="50 to add, -50 to remove"
                // Phone number pads have no minus sign.
                inputMode="text"
                value={points}
                onChange={(event) => setPoints(event.target.value)}
              />
              <TextField
                label="Reason"
                placeholder="Why is this being adjusted?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
              />
              <Button
                variant="primary"
                className="self-start"
                loading={isAdjusting}
                disabled={!Number(points) || note.trim().length === 0}
                onClick={() => adjust()}
              >
                Adjust points
              </Button>
            </div>
          </Panel>
        ) : null}
      </div>
    </div>
  );
};

export default UserWalletSection;
