import {
  AdminListFooter,
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import {
  SearchField,
  SelectField,
} from "@/Components/ReusableComponents/FilterControls/FilterControls";
import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
import {
  Button,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  TableSkeleton,
  Tabs,
  Toolbar,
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
import { toast } from "react-hot-toast";
import { FiCreditCard, FiTrash2 } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { dialogOptions, escapeHtml } from "../utils/commonModal";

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

const METHOD_LABEL: Record<string, string> = {
  bkash: "bKash",
  nagad: "Nagad",
  bank: "Bank (NPSB)",
};

/** Where to go looking for the transaction when reviewing a row. */
const STATEMENT_LABEL: Record<string, string> = {
  bkash: "bKash merchant",
  nagad: "Nagad merchant",
  bank: "Bank transfer",
};

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return (
    <>
      {new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date)}
      <span className="block text-xs text-gray-500">
        {new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(date)}
      </span>
    </>
  );
};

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

  const handleConfirm = (payment: SingleAdvancePayment) => {
    Swal.fire({
      ...dialogOptions(),
      title: "Confirm this payment?",
      html: `<div style="text-align:left;font-size:13px">
        <div><b>TrxID:</b> ${escapeHtml(payment.transactionId)}</div>
        <div><b>Amount:</b> ৳${escapeHtml(payment.amount)}</div>
        <div><b>From:</b> ${escapeHtml(payment.accountNumber)} (${escapeHtml(
          METHOD_LABEL[payment.paymentMethod] ?? payment.paymentMethod,
        )})</div>
        <div><b>Order:</b> ${escapeHtml(payment.orderId)}</div>
        <hr style="margin:8px 0" />
        <div>Check this transaction in your ${
          STATEMENT_LABEL[payment.paymentMethod] ?? "account"
        } statement first. Confirming adds ৳${escapeHtml(
          payment.amount,
        )} to the order's paid amount.</div>
      </div>`,
      input: "text",
      inputLabel: "Note (optional)",
      confirmButtonText: "Confirm payment",
    }).then((result) => {
      if (!result.isConfirmed) return;
      toast.promise(
        reviewMutateAsync({
          id: payment._id,
          status: "confirmed",
          reviewNote: result.value ?? "",
        }),
        {
          loading: "Confirming payment",
          success: "Payment confirmed",
          error: "Could not confirm payment",
        },
        { id: "review-advance-payment" },
      );
    });
  };

  const handleReject = (payment: SingleAdvancePayment) => {
    Swal.fire({
      ...dialogOptions(true),
      title: "Reject this payment?",
      text:
        payment.status === "confirmed"
          ? `This payment is currently confirmed. Rejecting it removes ৳${payment.amount} from the order's paid amount.`
          : "Tell the customer why, so support can explain it if they call.",
      input: "text",
      inputLabel: "Reason",
      inputPlaceholder: "e.g. TrxID not found in statement",
      confirmButtonText: "Reject payment",
      inputValidator: (value) =>
        value?.trim() ? undefined : "Please give a reason",
    }).then((result) => {
      if (!result.isConfirmed) return;
      toast.promise(
        reviewMutateAsync({
          id: payment._id,
          status: "rejected",
          reviewNote: result.value ?? "",
        }),
        {
          loading: "Rejecting payment",
          success: "Payment rejected",
          error: "Could not reject payment",
        },
        { id: "review-advance-payment" },
      );
    });
  };

  const handleDelete = (payment: SingleAdvancePayment) => {
    Swal.fire({
      ...dialogOptions(true),
      title: "Delete this submission?",
      text: "This can't be undone.",
      confirmButtonText: "Delete",
    }).then((result) => {
      if (!result.isConfirmed) return;
      toast.promise(
        deleteMutateAsync(payment._id),
        {
          loading: "Deleting submission",
          success: "Submission deleted",
          error: "Could not delete submission",
        },
        { id: "delete-advance-payment" },
      );
    });
  };

  const counts = data?.counts;

  return (
    <div className={`${adminListPageClass} max-lg:h-auto`}>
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

      <Toolbar>
        <SearchField
          placeholder="Transaction ID"
          value={transactionId}
          onSubmit={(value) => handleFilter(value, "transactionId")}
          className="w-full sm:w-48"
        />
        <SearchField
          placeholder="Mobile number"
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
        <SelectField
          allLabel="All methods"
          value={paymentMethod}
          options={METHOD_FILTERS}
          onChange={(value) => handleFilter(value, "paymentMethod")}
          className="w-full sm:w-40"
        />
      </Toolbar>

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Advance payments could not be loaded."
            onRetry={() => refetch()}
          />
        ) : data?.results?.length ? (
          <AdminTable minWidth="min-w-[1120px]">
            <thead>
              <tr>
                <th className={`${adminThRight} w-12`}>No.</th>
                <th className={adminTh}>Transaction</th>
                <th className={adminThRight}>Amount (৳)</th>
                <th className={adminTh}>Order</th>
                <th className={adminTh}>Customer</th>
                <th className={adminThRight}>Order total (৳)</th>
                <th className={adminTh}>Submitted</th>
                <th className={adminTh}>Status</th>
                <th className={adminThRight}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.results.map(
                (payment: SingleAdvancePayment, index: number) => (
                  <tr className={adminRowClass(index)} key={payment._id}>
                    <td className={`${adminTdRight} text-xs! text-gray-500!`}>
                      {(Number(page) - 1) * PAGE_SIZE + index + 1}
                    </td>
                    <td className={adminTd}>
                      <p className="font-medium break-all text-gray-900">
                        {payment.transactionId}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {METHOD_LABEL[payment.paymentMethod] ??
                          payment.paymentMethod}{" "}
                        from {payment.accountNumber}
                      </p>
                    </td>
                    <td
                      className={`${adminTdRight} font-semibold text-gray-900!`}
                    >
                      {payment.amount?.toLocaleString()}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap tabular-nums`}>
                      {payment.order?._id ? (
                        <Link
                          to={ROUTES.ORDERS.VIEW(payment.order._id)}
                          className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-brand-600"
                        >
                          {payment.orderId}
                        </Link>
                      ) : (
                        payment.orderId
                      )}
                    </td>
                    <td className={adminTd}>
                      <p className="text-gray-900">{payment.customerName}</p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {payment.customerPhone}
                      </p>
                    </td>
                    <td className={`${adminTdRight} whitespace-nowrap`}>
                      {payment.order ? (
                        <>
                          <p className="text-gray-900">
                            {payment.order.totalAmount}
                          </p>
                          <p className="text-xs text-gray-500">
                            Paid {payment.order.paidAmount ?? 0}, due{" "}
                            <span
                              className={
                                (payment.order.dueAmount ?? 0) > 0
                                  ? "text-red-700"
                                  : ""
                              }
                            >
                              {payment.order.dueAmount ?? 0}
                            </span>
                          </p>
                        </>
                      ) : (
                        <span className="text-xs text-gray-500">No order</span>
                      )}
                    </td>
                    <td className={`${adminTd} whitespace-nowrap`}>
                      {formatDateTime(payment.createdAt)}
                    </td>
                    <td className={`${adminTd} max-w-52`}>
                      <StatusViewer status={payment.status} />
                      {payment.reviewedByName ? (
                        <p
                          className="mt-1 line-clamp-2 text-xs text-gray-500"
                          title={payment.reviewNote || undefined}
                        >
                          By {payment.reviewedByName}
                          {payment.reviewNote ? `: ${payment.reviewNote}` : ""}
                        </p>
                      ) : null}
                    </td>
                    <td className={`${adminTd} text-right!`}>
                      <div className="flex items-center justify-end gap-1">
                        {payment.status !== "confirmed" ? (
                          <Button
                            size="sm"
                            title="Confirm payment"
                            onClick={() => handleConfirm(payment)}
                          >
                            Confirm
                          </Button>
                        ) : null}
                        {payment.status !== "rejected" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            title="Reject payment"
                            onClick={() => handleReject(payment)}
                          >
                            Reject
                          </Button>
                        ) : null}
                        {payment.status !== "confirmed" ? (
                          <IconButton
                            label="Delete submission"
                            tone="danger"
                            onClick={() => handleDelete(payment)}
                          >
                            <FiTrash2 className="size-3.5" />
                          </IconButton>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </AdminTable>
        ) : (
          <EmptyState
            icon={<FiCreditCard />}
            title="No advance payments found"
            message="Payments that customers report for their orders appear here for review."
          />
        )}
      </AdminTableWrap>

      <AdminListFooter
        totalCount={data?.totalCount ?? 0}
        page={Number(page)}
        pageSize={PAGE_SIZE}
        totalPages={data?.totalPage ? data.totalPage : 1}
        onPageChange={(value: number) => handleFilter(value.toString(), "page")}
        emptyLabel="No submissions"
      />
    </div>
  );
};

export default AdvancePaymentsListOverview;
