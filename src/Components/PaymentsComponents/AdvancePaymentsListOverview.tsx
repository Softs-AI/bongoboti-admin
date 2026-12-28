import RowActionMenu from "@/Components/ReusableComponents/RowActionMenu/RowActionMenu";
import {
  Button,
  CellFigure,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  FilterBar,
  FilterSelect,
  formatDay,
  formatTaka,
  formatTimeOfDay,
  PageHeader,
  SearchField,
  StatusBadge,
  Tabs,
  confirmDialog,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  deleteAdvancePaymentApi,
  getAdminAdvancePaymentsListApi,
  reviewAdvancePaymentApi,
  type AdvancePaymentStatus,
  type SingleAdvancePayment,
} from "@/services/adminAdvancePaymentsServices";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiCreditCard, FiTrash2, FiX } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import AdvancePaymentReviewDialog, {
  PaymentReview,
} from "./AdvancePaymentReviewDialog";
import { METHOD_LABEL } from "./advancePaymentMethods";

/**
 * Review queue for advance bKash/Nagad payments customers report themselves.
 *
 * Every row is a claim, not a receipt. The job on this page is to open the
 * bKash/Nagad statement, find the TrxID, and either confirm it — which credits
 * the order's paid amount and reduces its due — or reject it.
 */

const PAGE_SIZE = 20;

const STATUS_FILTERS: { label: string; value: string }[] = [
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Rejected", value: "rejected" },
];

const METHOD_FILTERS: { label: string; value: string }[] = [
  { label: "bKash", value: "bkash" },
  { label: "Nagad", value: "nagad" },
  { label: "Bank (NPSB)", value: "bank" },
];

const formatDateTime = (value: string) => (
    <>
      {formatDay(value)}
      <span className="block text-xs text-gray-500">
        {formatTimeOfDay(value)}
      </span>
    </>
);

const AdvancePaymentsListOverview = () => {
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const status = searchParams.get("status") || "";
  const orderId = searchParams.get("orderId") || "";
  const phoneNumber = searchParams.get("phoneNumber") || "";
  const transactionId = searchParams.get("transactionId") || "";
  const paymentMethod = searchParams.get("paymentMethod") || "";
  const page = searchParams.get("page") || 1;

  const { api, getKey } = getAdminAdvancePaymentsListApi({
    page: Number(page),
    size: PAGE_SIZE,
    status,
    orderId,
    phoneNumber,
    transactionId,
    paymentMethod,
  });

  const [review, setReview] = useState<PaymentReview>();

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const { api: ReviewApi } = reviewAdvancePaymentApi();
  const { mutateAsync: reviewMutateAsync } = useMutation(ReviewApi, {
    onSuccess: () => refetch(),
  });

  const { api: DeleteApi } = deleteAdvancePaymentApi();
  const { mutateAsync: deleteMutateAsync } = useMutation(DeleteApi, {
    onSuccess: () => refetch(),
  });

  // One filter at a time, matching the sibling payments page: picking a new
  // filter resets the others and returns to page one.
  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.ADVANCE_PAYMENTS({
        page: type === "page" ? Number(value) : 1,
        status: type === "status" ? value : type === "page" ? status : "",
        orderId: type === "orderId" ? value : type === "page" ? orderId : "",
        phoneNumber:
          type === "phoneNumber" ? value : type === "page" ? phoneNumber : "",
        transactionId:
          type === "transactionId"
            ? value
            : type === "page"
              ? transactionId
              : "",
        paymentMethod:
          type === "paymentMethod"
            ? value
            : type === "page"
              ? paymentMethod
              : "",
      }),
    );
  };

  const submitReview = (
    { payment, decision }: PaymentReview,
    reviewNote: string,
  ) => {
    setReview(undefined);
    toast.promise(
      reviewMutateAsync({ id: payment._id, status: decision, reviewNote }),
      decision === "confirmed"
        ? {
            loading: "Confirming payment",
            success: "Payment confirmed",
            error: "Could not confirm payment",
          }
        : {
            loading: "Rejecting payment",
            success: "Payment rejected",
            error: "Could not reject payment",
          },
      { id: "review-advance-payment" },
    );
  };

  const handleDelete = async (payment: SingleAdvancePayment) => {
    const confirmed = await confirmDialog({
      title: "Delete this submission?",
      description: "This can't be undone.",
      confirmLabel: "Delete submission",
      danger: true,
    });
    if (!confirmed) return;
    toast.promise(
      deleteMutateAsync(payment._id),
      {
        loading: "Deleting submission",
        success: "Submission deleted",
        error: "Could not delete submission",
      },
      { id: "delete-advance-payment" },
    );
  };

  const counts = data?.counts;

  const columns: Column<SingleAdvancePayment>[] = [
    {
      key: "transaction",
      header: "Transaction",
      sticky: "left",
      cell: (payment) => (
        <CellMain
          className="max-w-44"
          title={payment.transactionId}
          meta={
            <>
              {/* The amount column is out of sight on a phone. */}
              <span className="font-medium text-gray-900 sm:hidden">
                {formatTaka(payment.amount, 2)}{" "}
              </span>
              {METHOD_LABEL[payment.paymentMethod] ?? payment.paymentMethod} from{" "}
              {payment.accountNumber}
            </>
          }
        />
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right",
      cell: (payment) => (
        <CellFigure strong value={formatTaka(payment.amount, 2)} />
      ),
    },
    {
      key: "order",
      header: "Order",
      className: "whitespace-nowrap tabular-nums",
      cell: (payment) => (
        <CellMain
          to={
            payment.order?._id
              ? ROUTES.ORDERS.VIEW(payment.order._id)
              : undefined
          }
          title={payment.orderId}
        />
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (payment) => (
        <CellMain
          className="max-w-36"
          title={payment.customerName}
          meta={payment.customerPhone}
        />
      ),
    },
    {
      key: "total",
      header: "Order total",
      align: "right",
      cell: ({ order }) =>
        order ? (
          <CellFigure
            value={formatTaka(order.totalAmount, 2)}
            meta={
              <>
                Paid {formatTaka(order.paidAmount, 2)}, due{" "}
                <span
                  className={(order.dueAmount ?? 0) > 0 ? "text-red-700" : ""}
                >
                  {formatTaka(order.dueAmount, 2)}
                </span>
              </>
            }
          />
        ) : (
          <span className="text-xs text-gray-500">No order</span>
        ),
    },
    {
      key: "submitted",
      header: "Submitted",
      className: "whitespace-nowrap",
      cell: (payment) => formatDateTime(payment.createdAt),
    },
    {
      key: "status",
      header: "Status",
      className: "max-w-40",
      cell: (payment) => (
        <>
          <StatusBadge status={payment.status} />
          {payment.reviewedByName ? (
            <p
              className="mt-1 line-clamp-2 text-xs text-gray-500"
              title={payment.reviewNote || undefined}
            >
              By {payment.reviewedByName}
              {payment.reviewNote ? `: ${payment.reviewNote}` : ""}
            </p>
          ) : null}
        </>
      ),
    },
    {
      key: "actions",
      header: "",
      align: "right",
      sticky: "right",
      cell: (payment) => (
        <div className="flex items-center justify-end gap-1">
          {payment.status !== "confirmed" ? (
            <Button
              size="sm"
              onClick={() => setReview({ payment, decision: "confirmed" })}
            >
              Confirm
            </Button>
          ) : null}
          <RowActionMenu
            label={`More actions for ${payment.transactionId}`}
            title={payment.transactionId}
            groups={[
              [
                {
                  key: "reject",
                  label: "Reject payment",
                  icon: <FiX />,
                  hidden: payment.status === "rejected",
                  onClick: () => setReview({ payment, decision: "rejected" }),
                },
              ],
              [
                {
                  key: "delete",
                  label: "Delete submission",
                  icon: <FiTrash2 />,
                  danger: true,
                  hidden: payment.status === "confirmed",
                  onClick: () => handleDelete(payment),
                },
              ],
            ]}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader
        title="Advance payments"
        count={data?.totalCount}
        description="Customers report these themselves. Match the transaction ID in your statement before confirming."
      />

      {/* Queue depth on each tab, so what is waiting shows at a glance. */}
      <Tabs
        label="Status"
        className="mb-3"
        value={status}
        options={[{ label: "All", value: "" }, ...STATUS_FILTERS].map(
          (tab) => ({
            ...tab,
            count:
              tab.value && counts
                ? counts[tab.value as AdvancePaymentStatus]
                : undefined,
          }),
        )}
        onChange={(value) => handleFilter(value, "status")}
      />

      <FilterBar
        search={{
          placeholder: "Transaction ID",
          value: transactionId,
          onSubmit: (value) => handleFilter(value, "transactionId"),
          className: "min-w-0 max-sm:flex-1 sm:w-48",
        }}
        foldedCount={[phoneNumber, orderId, paymentMethod].filter(Boolean).length}
      >
        <SearchField
          placeholder="Mobile number"
          inputMode="tel"
          value={phoneNumber}
          onSubmit={(value) => handleFilter(value, "phoneNumber")}
          className="w-full sm:w-44"
        />
        <SearchField
          placeholder="Order ID"
          value={orderId}
          onSubmit={(value) => handleFilter(value, "orderId")}
          className="w-full sm:w-40"
        />
        <FilterSelect
          allLabel="All methods"
          value={paymentMethod}
          options={METHOD_FILTERS}
          onChange={(value) => handleFilter(value, "paymentMethod")}
          className="w-full sm:w-40"
        />
      </FilterBar>

      <DataTable
        fill
        label="Advance payments"
        rows={data?.results ?? []}
        rowKey={(payment) => payment._id}
        columns={columns}
        loading={isLoading}
        error={isError ? "Advance payments could not be loaded." : undefined}
        onRetry={() => refetch()}
        minWidth={1120}
        pagination={{
          page: Number(page),
          pageSize: PAGE_SIZE,
          total: data?.totalCount ?? 0,
          totalPages: data?.totalPage || 1,
          onPageChange: (value) => handleFilter(value.toString(), "page"),
        }}
        empty={
          <EmptyState
            icon={<FiCreditCard />}
            title="No advance payments found"
            message="Payments that customers report for their orders appear here for review."
          />
        }
      />

      {review ? (
        <AdvancePaymentReviewDialog
          key={review.payment._id}
          review={review}
          onClose={() => setReview(undefined)}
          onSubmit={(note) => submitReview(review, note)}
        />
      ) : null}
    </div>
  );
};

export default AdvancePaymentsListOverview;
