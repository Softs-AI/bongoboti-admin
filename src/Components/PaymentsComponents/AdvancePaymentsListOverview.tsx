import CustomDropdown from "@/Components/ReusableComponents/CustomDropdown/CustomDropdown";
import CustomPagination from "@/Components/ReusableComponents/PaginationComponent/CustomPagination";
import ReusableFilterInput from "@/Components/ReusableComponents/ReusableFilterInput/ReusableFilterInput";
import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import StatusViewer from "@/Components/ReusableComponents/StatusViewer";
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
import { BiTrash } from "react-icons/bi";
import { FaCheck, FaTimes } from "react-icons/fa";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Swal from "sweetalert2";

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

const th =
  "sticky top-0 z-10 border border-gray-300 bg-white p-1 text-center text-xs font-semibold";
const td = "border border-gray-300 p-1 text-center text-xs font-normal";

const formatDateTime = (value: string) => {
  const date = new Date(value);
  return (
    <>
      {new Intl.DateTimeFormat("en-US", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }).format(date)}
      <br />
      {new Intl.DateTimeFormat("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(date)}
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

  const { data, isLoading, refetch } = useQuery(getKey(), api, {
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
      title: "Confirm this payment?",
      html: `<div style="text-align:left;font-size:13px">
        <div><b>TrxID:</b> ${payment.transactionId}</div>
        <div><b>Amount:</b> ৳${payment.amount}</div>
        <div><b>From:</b> ${payment.accountNumber} (${
          METHOD_LABEL[payment.paymentMethod] ?? payment.paymentMethod
        })</div>
        <div><b>Order:</b> ${payment.orderId}</div>
        <hr style="margin:8px 0" />
        <div>Check this transaction in your ${
          STATEMENT_LABEL[payment.paymentMethod] ?? "account"
        } statement first. Confirming adds ৳${
          payment.amount
        } to the order's paid amount.</div>
      </div>`,
      icon: "question",
      input: "text",
      inputLabel: "Note (optional)",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, confirm payment",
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
      title: "Reject this payment?",
      text:
        payment.status === "confirmed"
          ? `This payment is currently confirmed. Rejecting it removes ৳${payment.amount} from the order's paid amount.`
          : "Tell the customer why, so support can explain it if they call.",
      icon: "warning",
      input: "text",
      inputLabel: "Reason",
      inputPlaceholder: "e.g. TrxID not found in statement",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, reject",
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
      title: "Delete this submission?",
      text: "You won't be able to revert this!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, delete it!",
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
    <div>
      <div className="mb-2 flex flex-wrap items-center gap-3">
        {/* Status tabs, with the queue depth on each so "what is waiting on me"
            is answered without opening the dropdown. */}
        <div className="flex flex-wrap gap-1">
          {[{ label: "All", value: "" }, ...STATUS_FILTERS].map((tab) => {
            const isActive = status === tab.value;
            const count =
              tab.value && counts
                ? counts[tab.value as AdvancePaymentStatus]
                : undefined;
            return (
              <button
                key={tab.value || "all"}
                type="button"
                onClick={() => handleFilter(tab.value, "status")}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-primary bg-primary text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-500"
                }`}
              >
                {tab.label}
                {count !== undefined ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>

        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={orderId}
            handleClick={(value: string) => handleFilter(value, "orderId")}
            placeholder="Order Id"
          />
        </div>
        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={phoneNumber}
            handleClick={(value: string) => handleFilter(value, "phoneNumber")}
            placeholder="Mobile Number"
          />
        </div>
        <div className="w-[150px]">
          <ReusableFilterInput
            previousValue={transactionId}
            handleClick={(value: string) =>
              handleFilter(value, "transactionId")
            }
            placeholder="Transaction Id"
          />
        </div>
        <CustomDropdown
          options={METHOD_FILTERS}
          selectedValue={paymentMethod}
          onSelect={(value: string) => handleFilter(value, "paymentMethod")}
          width="160px"
          placeholder="select method"
        />
      </div>

      {!isLoading ? (
        <>
          <div className="h-[67vh] overflow-auto xl:h-[69vh] 2xl:h-[81vh]">
            <table className="relative w-full border border-black">
              <thead className="mt-[-1px] bg-gray-100">
                <tr>
                  <th className={th}>No</th>
                  <th className={th}>Submitted</th>
                  <th className={th}>Order Id</th>
                  <th className={th}>Customer</th>
                  <th className={th}>Method</th>
                  <th className={th}>Paid From</th>
                  <th className={th}>Transaction ID</th>
                  <th className={th}>Amount</th>
                  <th className={th}>Order Total / Paid / Due</th>
                  <th className={th}>Status</th>
                  <th className={th}>Reviewed</th>
                  <th className={th}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y bg-slate-200">
                {data?.results?.map(
                  (payment: SingleAdvancePayment, index: number) => (
                    <tr className="bg-gray-50" key={payment._id}>
                      <td className={td}>
                        {(Number(page) - 1) * PAGE_SIZE + index + 1}
                      </td>
                      <td className={`${td} w-[90px]`}>
                        {formatDateTime(payment.createdAt)}
                      </td>
                      <td className={td}>
                        {payment.order?._id ? (
                          <Link
                            to={ROUTES.ORDERS.VIEW(payment.order._id)}
                            className="font-semibold text-blue-600 hover:underline"
                          >
                            {payment.orderId}
                          </Link>
                        ) : (
                          payment.orderId
                        )}
                      </td>
                      <td className={td}>
                        {payment.customerName}
                        <br />
                        <span className="text-gray-500">
                          {payment.customerPhone}
                        </span>
                      </td>
                      <td className={td}>
                        {METHOD_LABEL[payment.paymentMethod] ??
                          payment.paymentMethod}
                      </td>
                      <td className={`${td} font-mono`}>
                        {payment.accountNumber}
                      </td>
                      <td className={`${td} font-mono font-semibold`}>
                        {payment.transactionId}
                      </td>
                      <td className={`${td} font-semibold`}>
                        ৳{payment.amount}
                      </td>
                      <td className={td}>
                        {payment.order ? (
                          <>
                            ৳{payment.order.totalAmount} / ৳
                            {payment.order.paidAmount ?? 0} /{" "}
                            <span className="font-semibold text-red-600">
                              ৳{payment.order.dueAmount ?? 0}
                            </span>
                          </>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className={td}>
                        <StatusViewer status={payment.status} />
                      </td>
                      <td className={td}>
                        {payment.reviewedByName ? (
                          <>
                            {payment.reviewedByName}
                            {payment.reviewNote ? (
                              <>
                                <br />
                                <span
                                  className="text-gray-500"
                                  title={payment.reviewNote}
                                >
                                  {payment.reviewNote.length > 24
                                    ? `${payment.reviewNote.slice(0, 24)}…`
                                    : payment.reviewNote}
                                </span>
                              </>
                            ) : null}
                          </>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className={td}>
                        <div className="flex items-center justify-center gap-1">
                          {payment.status !== "confirmed" ? (
                            <button
                              type="button"
                              title="Confirm payment"
                              onClick={() => handleConfirm(payment)}
                              className="rounded bg-green-600 p-1.5 text-white transition hover:bg-green-700"
                            >
                              <FaCheck size={11} />
                            </button>
                          ) : null}
                          {payment.status !== "rejected" ? (
                            <button
                              type="button"
                              title="Reject payment"
                              onClick={() => handleReject(payment)}
                              className="rounded bg-red-600 p-1.5 text-white transition hover:bg-red-700"
                            >
                              <FaTimes size={11} />
                            </button>
                          ) : null}
                          {payment.status !== "confirmed" ? (
                            <button
                              type="button"
                              title="Delete submission"
                              onClick={() => handleDelete(payment)}
                              className="rounded bg-gray-600 p-1.5 text-white transition hover:bg-gray-700"
                            >
                              <BiTrash size={11} />
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>

            {!data?.results?.length ? (
              <p className="py-10 text-center text-sm text-gray-500">
                No advance payment submissions found.
              </p>
            ) : null}
          </div>

          <div className="grid w-full grid-cols-12 items-center">
            <div className="col-span-2">
              {data?.totalCount ? (
                <span className="text-xs">
                  Showing {(Number(page) - 1) * PAGE_SIZE + 1}-
                  {Number(page) * PAGE_SIZE < data.totalCount
                    ? Number(page) * PAGE_SIZE
                    : data.totalCount}{" "}
                  out of {data.totalCount}
                </span>
              ) : (
                ""
              )}
            </div>
            <div className="col-span-10">
              <CustomPagination
                currentPage={Number(page)}
                totalPages={data?.totalPage ? data.totalPage : 1}
                handlePageChange={(value: number) =>
                  handleFilter(value.toString(), "page")
                }
              />
            </div>
          </div>
        </>
      ) : (
        <SpinnerLoader />
      )}
    </div>
  );
};

export default AdvancePaymentsListOverview;
