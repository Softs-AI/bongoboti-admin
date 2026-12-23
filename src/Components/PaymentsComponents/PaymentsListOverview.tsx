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
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
  Toolbar,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  getAdminOrderPaymentsListApi,
  SinglePaymentDetails,
} from "@/services/adminPaymentsServices";
import { useQuery } from "@tanstack/react-query";
import { FiCreditCard } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";

const dateFormat = new Intl.DateTimeFormat("en-US", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
});

const STATUS_OPTIONS = [
  { label: "Pending", value: "Pending" },
  { label: "Success", value: "Success" },
  { label: "Failed", value: "failed" },
  { label: "Cancelled", value: "cancelled" },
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
    size: 20,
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
    <div className={`${adminListPageClass} max-lg:h-auto`}>
      <PageHeader title="Payments" count={data?.totalCount} />

      <Toolbar>
        <SearchField
          placeholder="Mobile number"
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
        <SelectField
          allLabel="All statuses"
          value={status}
          options={STATUS_OPTIONS}
          onChange={(value) => handleFilter(value, "status")}
          className="w-full sm:w-40"
        />
      </Toolbar>

      <AdminTableWrap>
        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <ErrorState
            message="Payments could not be loaded."
            onRetry={() => refetch()}
          />
        ) : data?.results?.length ? (
          <AdminTable minWidth="min-w-[960px]">
            <thead>
              <tr>
                <th className={`${adminThRight} w-12`}>No.</th>
                <th className={adminTh}>Order</th>
                <th className={adminTh}>Customer</th>
                <th className={adminTh}>Transaction ID</th>
                <th className={adminTh}>bKash number</th>
                <th className={adminThRight}>Amount (৳)</th>
                <th className={adminTh}>Payment</th>
                <th className={adminTh}>Updated</th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((payment: SinglePaymentDetails, index) => (
                <tr className={adminRowClass(index)} key={payment._id}>
                  <td className={`${adminTdRight} text-xs! text-gray-500!`}>
                    {(Number(page) - 1) * 20 + index + 1}
                  </td>
                  <td className={adminTd}>
                    <p className="mb-1 font-medium whitespace-nowrap text-gray-900 tabular-nums">
                      {payment?.orderId?.orderId}
                    </p>
                    <StatusViewer status={payment?.orderId?.orderStatus} />
                  </td>
                  <td className={adminTd}>
                    <p className="text-gray-900">{payment?.orderId?.name}</p>
                    <p className="text-xs text-gray-500 tabular-nums">
                      {payment?.orderId?.phoneNumber}
                    </p>
                  </td>
                  <td className={`${adminTd} break-all`}>
                    {payment?.transactionId}
                  </td>
                  <td className={`${adminTd} tabular-nums`}>
                    {payment?.mobileNumber}
                  </td>
                  <td
                    className={`${adminTdRight} font-semibold text-gray-900!`}
                  >
                    {payment?.amount?.toLocaleString()}
                  </td>
                  <td className={adminTd}>
                    <StatusViewer status={payment.status} />
                  </td>
                  <td className={`${adminTd} whitespace-nowrap`}>
                    {dateFormat.format(new Date(payment.updatedAt))}
                    <span className="block text-xs text-gray-500">
                      {timeFormat.format(new Date(payment.updatedAt))}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        ) : (
          <EmptyState
            icon={<FiCreditCard />}
            title="No payments found"
            message="Online payments made at checkout appear here."
          />
        )}
      </AdminTableWrap>

      <AdminListFooter
        totalCount={data?.totalCount ?? 0}
        page={Number(page)}
        pageSize={20}
        totalPages={data?.totalPage ? data?.totalPage : 1}
        onPageChange={(value: number) => handleFilter(value.toString(), "page")}
        emptyLabel="No payments"
      />
    </div>
  );
};

export default PaymentsListOverview;
