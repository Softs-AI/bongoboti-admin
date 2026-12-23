import {
  Badge,
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
} from "@/Components/ui";
import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { ROUTES } from "@/Routes";
import {
  getAffiliatePaymentRequestsApi,
  updateAffiliatePaymentRequestApi,
} from "@/services/affiliateServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useContext } from "react";
import toast from "react-hot-toast";
import { FiCheck, FiEye } from "react-icons/fi";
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
import { confirmationModal } from "../utils/commonModal";
import { paymentTone, taka } from "./affiliateFigures";

const AffiliatePaymentsPageOverview = () => {
  const { userDetails }: ContextDataType = useContext(DataContext);

  const { api: couponOrdersApi, getKey: couponOrdersKey } =
    getAffiliatePaymentRequestsApi({
      couponType: userDetails?.role === "super-admin" ? "all" : "only-me",
    });
  const { data, isLoading, isError, refetch } = useQuery(
    couponOrdersKey(),
    couponOrdersApi,
    {
      refetchOnWindowFocus: true,
    },
  );

  const { api: AdminAddNewPaymentRequestApi } =
    updateAffiliatePaymentRequestApi();
  const { mutateAsync: adminAddNewPaymentRequestMutedAsync } = useMutation(
    AdminAddNewPaymentRequestApi,
    {
      onSuccess: () => {
        refetch();
      },
    }
  );

  const handleApprovePaymentRequest = async (id: string) => {
    confirmationModal(
      "Are you sure you want to mark this payment as paid?",
      "Payment",
      () =>
        toast.promise(
          adminAddNewPaymentRequestMutedAsync({
            id,
            status: "APPROVED",
          }),
          {
            success: "Request approved Successfully",
            error: "Error Approving Request",
            loading: "Updating Payment Request",
          },
          {
            id: "update-payment-status",
          }
        )
    );
  };

  return (
    <div className={adminListPageClass}>
      <PageHeader title="Affiliate payments" count={data?.results.length} />

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : !data?.results?.length ? (
          <EmptyState
            title="No payment requests"
            message="Requests appear here when an affiliate asks to be paid."
          />
        ) : (
          <AdminTable minWidth="min-w-[860px]">
            <thead>
              <tr>
                <th className={adminTh}>Affiliate</th>
                <th className={adminThRight}>Amount</th>
                <th className={adminThRight}>Orders</th>
                <th className={adminTh}>Status</th>
                <th className={adminTh}>Resolved by</th>
                <th className={adminTh}>Requested</th>
                <th className={`${adminTh} w-12`}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((payment) => (
                <tr key={payment._id} className={adminRowClass()}>
                  <td className={adminTd}>
                    <Link
                      to={ROUTES.AFFILIATE.PAYMENT_DETAILS(payment._id)}
                      className="font-medium text-gray-900 hover:text-brand-600 hover:underline"
                    >
                      {payment.affiliateUser.name}
                    </Link>
                    <p className="text-xs text-gray-500">
                      {payment.affiliateUser.email}
                    </p>
                  </td>
                  <td className={`${adminTdRight} font-medium text-gray-900`}>
                    {taka(payment.amount)}
                  </td>
                  <td className={adminTdRight}>{payment.couponOrders.length}</td>
                  <td className={adminTd}>
                    <Badge
                      tone={paymentTone(payment.status)}
                      className="capitalize"
                    >
                      {payment.status.toLowerCase()}
                    </Badge>
                  </td>
                  <td className={adminTd}>{payment?.resolvedBy?.name ?? "–"}</td>
                  <td className={`${adminTd} whitespace-nowrap`}>
                    {new Date(payment.createdAt).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </td>
                  <td className={adminTdRight}>
                    <RowActionMenu
                      label={`Actions for the request from ${payment.affiliateUser.name}`}
                      groups={[
                        [
                          {
                            key: "view",
                            label: "View details",
                            icon: <FiEye />,
                            to: ROUTES.AFFILIATE.PAYMENT_DETAILS(payment._id),
                          },
                          {
                            key: "confirm",
                            label: "Confirm payment",
                            icon: <FiCheck />,
                            hidden: !(
                              payment.status.toUpperCase() === "PENDING" &&
                              userDetails?.role !== "collaborator"
                            ),
                            onClick: () =>
                              handleApprovePaymentRequest(payment._id),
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

export default AffiliatePaymentsPageOverview;
