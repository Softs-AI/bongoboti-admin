import {
  CellMain,
  Column,
  DataTable,
  EmptyState,
  PageHeader,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAffiliateUserListApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import { count, taka } from "./affiliateFigures";

type AffiliateRow = NonNullable<
  Awaited<ReturnType<ReturnType<typeof getAffiliateUserListApi>["api"]>>["results"]
>[number];

const figure = (
  key: string,
  header: string,
  value: (user: AffiliateRow) => number | undefined,
  { money = true, strong = false } = {},
): Column<AffiliateRow> => ({
  key,
  header,
  align: "right",
  sortable: true,
  sortValue: (user) => Number(value(user) ?? 0),
  className: strong ? "font-medium text-gray-900!" : undefined,
  cell: (user) => (money ? taka(value(user)) : count(value(user))),
});

const columns: Column<AffiliateRow>[] = [
  {
    key: "affiliate",
    header: "Affiliate",
    sticky: "left",
    cell: (user) => (
      <CellMain
        to={ROUTES.AFFILIATE.USER_DETAILS(user.affiliateUser?._id)}
        title={user.affiliateUser?.name || "Unnamed"}
        meta={
          user.affiliateUser?.email ||
          user.affiliateUser?.mobileNumber ||
          "No email"
        }
      />
    ),
  },
  figure("orders", "Orders", (user) => user.totalOrderCount, { money: false }),
  figure("delivered", "Delivered", (user) => user.totalDeliveredOrderCount, {
    money: false,
  }),
  figure("pending", "Pending", (user) => user.totalPendingOrderCount, {
    money: false,
  }),
  figure("earnings", "Earnings", (user) => user.totalEarning),
  figure("withdrawable", "Withdrawable", (user) => user.withdrawAbleAmount, {
    strong: true,
  }),
  figure("requested", "Requested", (user) => user.paymentRequestedAmount),
  figure("paid", "Paid", (user) => user.totalPaidAmount),
];

const AffiliateUsersPageOverview = () => {
  const { api, getKey } = getAffiliateUserListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const users = data?.results || [];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title="Affiliates"
        count={isLoading || isError ? undefined : users.length}
      />
      <DataTable
        fill
        label="Affiliates"
        rows={users}
        rowKey={(user) => user._id}
        columns={columns}
        loading={isLoading}
        error={isError ? "Affiliates could not be loaded." : undefined}
        onRetry={() => refetch()}
        minWidth={960}
        empty={
          <EmptyState
            title="No affiliates yet"
            message="Give someone the Collaborator role under Admins to add them here."
          />
        }
      />
    </div>
  );
};

export default AffiliateUsersPageOverview;
