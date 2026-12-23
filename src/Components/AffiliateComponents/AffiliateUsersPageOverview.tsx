import {
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import { getAffiliateUserListApi } from "@/services/affiliateServices";
import { useQuery } from "@tanstack/react-query";
import { FiEye } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "../ReusableComponents/AdminTable/AdminTable";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { taka } from "./affiliateFigures";

const AffiliateUsersPageOverview = () => {
  const { api, getKey } = getAffiliateUserListApi();
  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const users = data?.results || [];

  return (
    <div className={adminListPageClass}>
      <PageHeader title="Affiliates" count={isLoading ? undefined : users.length} />

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !users.length ? (
          <EmptyState
            title="No affiliates yet"
            message="Affiliates appear here once their coupon is used on an order."
          />
        ) : (
          <AdminTable minWidth="min-w-[980px]">
            <thead>
              <tr>
                <th className={adminTh}>Affiliate</th>
                <th className={adminThRight}>Orders</th>
                <th className={adminThRight}>Delivered</th>
                <th className={adminThRight}>Earnings</th>
                <th className={adminThRight}>Withdrawable</th>
                <th className={adminThRight}>Requested</th>
                <th className={adminThRight}>Paid</th>
                <th className={`${adminTh} w-12`}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className={adminRowClass()}>
                  <td className={adminTd}>
                    <Link
                      to={ROUTES.AFFILIATE.USER_DETAILS(user.affiliateUser?._id)}
                      className="font-medium text-gray-900 hover:text-brand-600 hover:underline"
                    >
                      {user.affiliateUser?.name || "Unnamed"}
                    </Link>
                    <p className="text-xs text-gray-500">
                      {user.affiliateUser?.email || "No email"}
                    </p>
                  </td>
                  <td className={adminTdRight}>{user.totalOrderCount}</td>
                  <td className={adminTdRight}>
                    {user.totalDeliveredOrderCount}
                  </td>
                  <td className={adminTdRight}>{taka(user.totalEarning)}</td>
                  <td className={`${adminTdRight} font-medium text-gray-900`}>
                    {taka(user.withdrawAbleAmount)}
                  </td>
                  <td className={adminTdRight}>
                    {taka(user.paymentRequestedAmount)}
                  </td>
                  <td className={adminTdRight}>{taka(user.totalPaidAmount)}</td>
                  <td className={adminTdRight}>
                    <RowActionMenu
                      label={`Actions for ${user.affiliateUser?.name || "affiliate"}`}
                      groups={[
                        [
                          {
                            key: "view",
                            label: "View details",
                            icon: <FiEye />,
                            to: ROUTES.AFFILIATE.USER_DETAILS(
                              user.affiliateUser?._id,
                            ),
                          },
                        ],
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        )}
      </AdminTableWrap>
    </div>
  );
};

export default AffiliateUsersPageOverview;
