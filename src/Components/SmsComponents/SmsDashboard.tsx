import {
  Badge,
  EmptyState,
  ErrorState,
  PageHeader,
  TableSkeleton,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  getAdminSmsDashboardApi,
  getAdminSmsListApi,
} from "@/services/smsService";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AdminListFooter,
  AdminTable,
  AdminTableWrap,
  adminListPageClass,
  adminRowClass,
  adminTd,
  adminTh,
} from "../ReusableComponents/AdminTable/AdminTable";

const PAGE_SIZE = 20;
/** Same threshold the dashboard warns at. */
const LOW_BALANCE = 100;

/** The gateway's reply is stored as JSON; show its message, keep the rest on hover. */
const SmsStatus = ({ status }: { status: string }) => {
  try {
    const reply = JSON.parse(status);
    if (reply?.Text) {
      return (
        <span title={status}>
          {reply.Text}
          {reply.Status ? (
            <span className="block text-xs text-gray-500">
              Code {reply.Status}
              {reply.Message_ID ? `, ID ${reply.Message_ID}` : ""}
            </span>
          ) : null}
        </span>
      );
    }
  } catch {
    // Plain text status.
  }
  return <>{status}</>;
};

const SmsDashboard = () => {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(useLocation().search);
  const page = searchParams.get("page") ?? 1;
  const { api, getKey } = getAdminSmsDashboardApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: smsApi, getKey: getSmsKey } = getAdminSmsListApi(page);
  const {
    data: smsData,
    isLoading: isListLoading,
    isError,
    refetch,
  } = useQuery(getSmsKey(), smsApi, {
    refetchOnWindowFocus: false,
  });

  const handleFilter = (value: string) => {
    navigate(ROUTES.ELIT_BUZZ(value));
  };

  const balance = data?.result?.balance;
  const isLow = balance !== undefined && Number(balance) < LOW_BALANCE;

  return (
    <div className={adminListPageClass}>
      <PageHeader
        title="SMS panel"
        count={smsData?.total}
        description="Every message sent to customers, newest first."
        actions={
          <div className="sm:text-right">
            <p className="text-xs text-gray-500">Balance</p>
            <p className="text-lg font-semibold text-gray-900 tabular-nums">
              {isLoading ? "…" : (balance ?? "–")}
              {isLow ? (
                <Badge tone="danger" className="ml-2 align-middle">
                  Low, please recharge
                </Badge>
              ) : null}
            </p>
          </div>
        }
      />

      <AdminTableWrap>
        {isListLoading ? (
          <TableSkeleton rows={10} />
        ) : isError ? (
          <ErrorState
            message="Messages could not be loaded."
            onRetry={() => refetch()}
          />
        ) : !smsData?.results?.length ? (
          <EmptyState
            title="No messages yet"
            message="Messages sent to customers will be listed here."
          />
        ) : (
          <AdminTable minWidth="min-w-[860px]">
            <thead>
              <tr>
                <th className={adminTh}>Mobile number</th>
                <th className={`${adminTh} w-1/2`}>Message</th>
                <th className={adminTh}>Sender</th>
                <th className={adminTh}>Time</th>
                <th className={adminTh}>Status</th>
              </tr>
            </thead>
            <tbody>
              {smsData.results.map((sms) => (
                <tr key={sms._id} className={`${adminRowClass()} align-top`}>
                  <td className={`${adminTd} whitespace-nowrap tabular-nums`}>
                    {sms.mobileNumber}
                  </td>
                  <td className={`${adminTd} text-gray-900`}>
                    <p className="max-w-[70ch] break-words whitespace-pre-line">
                      {sms.message}
                    </p>
                  </td>
                  <td className={adminTd}>{sms.userDetails?.name ?? "–"}</td>
                  <td className={`${adminTd} whitespace-nowrap`}>
                    {new Intl.DateTimeFormat("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(sms.createdAt))}
                    <p className="text-xs text-gray-500">
                      {new Intl.DateTimeFormat("en-US", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(sms.createdAt))}
                    </p>
                  </td>
                  <td className={adminTd}>
                    <SmsStatus status={sms.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        )}
      </AdminTableWrap>

      <AdminListFooter
        totalCount={smsData?.total ?? 0}
        page={Number(page)}
        pageSize={PAGE_SIZE}
        totalPages={smsData?.total ? Math.ceil(smsData.total / PAGE_SIZE) : 1}
        onPageChange={(value) => handleFilter(value.toString())}
        emptyLabel="No messages"
      />
    </div>
  );
};

export default SmsDashboard;
