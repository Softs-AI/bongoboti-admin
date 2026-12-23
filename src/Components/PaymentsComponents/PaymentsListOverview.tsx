import {
  CellFigure,
  CellMain,
  Column,
  DataTable,
  EmptyState,
  FilterBar,
  FilterSelect,
  formatTaka,
  PageHeader,
  SearchField,
  StatusBadge,
  formatDay,
  formatTimeOfDay,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  getAdminOrderPaymentsListApi,
  SinglePaymentDetails,
} from "@/services/adminPaymentsServices";
import { useQuery } from "@tanstack/react-query";
import { FiCreditCard } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";


const PAGE_SIZE = 20;

const STATUS_OPTIONS = [
  { label: "Pending", value: "Pending" },
  { label: "Success", value: "Success" },
  { label: "Failed", value: "failed" },
  { label: "Cancelled", value: "cancelled" },
];

const columns: Column<SinglePaymentDetails>[] = [
  {
    key: "order",
    header: "Order",
    sticky: "left",
    cell: (payment) => (
      <span className="font-medium whitespace-nowrap text-gray-900 tabular-nums">
        {payment.orderId?.orderId ?? "–"}
      </span>
    ),
  },
  {
    key: "orderStatus",
    header: "Order status",
    cell: (payment) => <StatusBadge status={payment.orderId?.orderStatus} />,
  },
  {
    key: "customer",
    header: "Customer",
    cell: (payment) => (
      <CellMain
        className="max-w-60"
        title={payment.orderId?.name}
        meta={payment.orderId?.phoneNumber}
      />
    ),
  },
  {
    key: "transaction",
    header: "Transaction ID",
    className: "break-all",
    cell: (payment) => payment.transactionId,
  },
  {
    key: "bkash",
    header: "bKash number",
    className: "tabular-nums",
    cell: (payment) => payment.mobileNumber,
  },
  {
    key: "amount",
    header: "Amount",
    align: "right",
    cell: (payment) => (
      <CellFigure
        strong
        value={
          payment.amount === undefined || payment.amount === null
            ? undefined
            : formatTaka(payment.amount, 2)
        }
      />
    ),
  },
  {
    key: "payment",
    header: "Payment",
    cell: (payment) => <StatusBadge status={payment.status} />,
  },
  {
    key: "updated",
    header: "Updated",
    className: "whitespace-nowrap",
    cell: (payment) => (
        <>
          {formatDay(payment.updatedAt)}
          <span className="block text-xs text-gray-500">
            {formatTimeOfDay(payment.updatedAt)}
          </span>
        </>
    ),
  },
];

const PaymentsListOverview = () => {
  const searchParams = new URLSearchParams(useLocation().search);
  const navigate = useNavigate();

  const phoneNumber = searchParams.get("phoneNumber") || "";
  const txnId = searchParams.get("txnId") || "";
  const status = searchParams.get("status") || "";
  const orderId = searchParams.get("orderId") || "";
  const page = searchParams.get("page") || 1;
  const { api, getKey } = getAdminOrderPaymentsListApi({
    phoneNumber,
    txnId,
    status,
    orderId,
    size: PAGE_SIZE,
    page: Number(page),
  });

  const { data, isLoading, isError, refetch } = useQuery(getKey(), api, {
    refetchOnWindowFocus: true,
  });

  const handleFilter = (value: string, type: string) => {
    navigate(
      ROUTES.ORDERS.PAYMENTS({
        page: type === "page" ? Number(value) : 1,
        phoneNumber: type === "phoneNumber" ? value : "",
        orderId: type === "orderId" ? value : "",
        txnId: type === "txnId" ? value : "",
        status: type === "status" ? value : "",
      })
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PageHeader title="Payments" count={data?.totalCount} />

      <FilterBar>
        <SearchField
          placeholder="Mobile number"
          inputMode="tel"
          value={phoneNumber}
          onSubmit={(value) => handleFilter(value, "phoneNumber")}
          className="w-full sm:w-44"
        />
        <SearchField
          placeholder="Transaction ID"
          value={txnId}
          onSubmit={(value) => handleFilter(value, "txnId")}
          className="w-full sm:w-48"
        />
        <FilterSelect
          allLabel="All statuses"
          value={status}
          options={STATUS_OPTIONS}
          onChange={(value) => handleFilter(value, "status")}
          className="w-full sm:w-40"
        />
      </FilterBar>

      <DataTable
        fill
        label="Payments"
        rows={data?.results ?? []}
        rowKey={(payment) => payment._id}
        columns={columns}
        loading={isLoading}
        error={isError ? "Payments could not be loaded." : undefined}
        onRetry={() => refetch()}
        minWidth={1000}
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
            title="No payments found"
            message="Online payments made at checkout appear here."
          />
        }
      />
    </div>
  );
};

export default PaymentsListOverview;
