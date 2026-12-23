import {
  Badge,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  PageHeader,
  formatDay,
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
import { FiCheck } from "react-icons/fi";
import RowActionMenu from "../ReusableComponents/RowActionMenu/RowActionMenu";
import { confirmationModal } from "../utils/commonModal";
import { paymentTone, taka } from "./affiliateFigures";

type PaymentRow = Awaited<
  ReturnType<ReturnType<typeof getAffiliatePaymentRequestsApi>["api"]>
>["results"][number];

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

  const canApprove = (payment: PaymentRow) =>
    payment.status.toUpperCase() === "PENDING" &&
    userDetails?.role !== "collaborator";

  const columns: Column<PaymentRow>[] = [
    {
      key: "affiliate",
      header: "Affiliate",
      sticky: "left",
      cell: (payment) => (
        <CellMain
          to={ROUTES.AFFILIATE.PAYMENT_DETAILS(payment._id)}
          className="max-w-52 sm:max-w-80"
          title={payment.affiliateUser.name}
          meta={payment.affiliateUser.email}
        />
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      className: "font-medium text-gray-900!",
      cell: (payment) => taka(payment.amount),
    },
    {
      key: "orders",
      header: "Orders",
      align: "right",
      cell: (payment) => payment.couponOrders.length,
    },
    {
      key: "status",
      header: "Status",
      cell: (payment) => (
        <Badge dot tone={paymentTone(payment.status)} className="capitalize">
          {payment.status.toLowerCase()}
        </Badge>
      ),
    },
    {
      key: "resolved",
      header: "Resolved by",
      cell: (payment) =>
        payment.resolvedBy?.name ? (
          <p className="max-w-40 truncate" title={payment.resolvedBy.name}>
            {payment.resolvedBy.name}
          </p>
        ) : null,
    },
    {
      key: "requested",
      header: "Requested",
      className: "whitespace-nowrap",
      cell: (payment) => formatDay(payment.createdAt),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      width: 56,
      cell: (payment) =>
        canApprove(payment) ? (
          <RowActionMenu
            label={`Actions for the request from ${payment.affiliateUser.name}`}
            groups={[
              [
                {
                  key: "confirm",
                  label: "Confirm payment",
                  icon: <FiCheck />,
                  onClick: () => handleApprovePaymentRequest(payment._id),
                },
              ],
            ]}
          />
        ) : (
          <></>
        ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader title="Affiliate payments" count={data?.results?.length} />
      <DataTable
        fill
        label="Affiliate payments"
        rows={data?.results ?? []}
        rowKey={(payment) => payment._id}
        columns={columns}
        loading={isLoading}
        error={
          isError ? "Affiliate payments could not be loaded." : undefined
        }
        onRetry={() => refetch()}
        minWidth={860}
        empty={
          <EmptyState
            title="No payment requests"
            message="Requests appear here when an affiliate asks to be paid."
          />
        }
      />
    </div>
  );
};

export default AffiliatePaymentsPageOverview;
