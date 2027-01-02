import {
  Badge,
  DataTable,
  EmptyState,
  PageHeader,
  Skeleton,
  formatDay,
  formatTimeOfDay,
} from "@/Components/ui";
import { ROUTES } from "@/Routes";
import {
  getAdminSmsDashboardApi,
  getAdminSmsListApi,
} from "@/services/smsService";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
const PAGE_SIZE = 20;
/** Same threshold the dashboard warns at. */
const LOW_BALANCE = 100;


/** The gateway's reply is stored as JSON; show its message, keep the rest on hover. */
const SmsStatus = ({ status }: { status: string }) => {
  try {
    const reply = JSON.parse(status);
    if (reply?.Text) {
      return (
        <span title={status} className="block break-words">
          {reply.Text}
          {reply.Status ? (
            <span className="block text-xs text-gray-500">
              Code {reply.Status}
              {reply.Message_ID ? `, ID ${reply.Message_ID}` : ""}
              {reply.Gateway ? `, ${reply.Gateway}` : ""}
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
  const page = Number(searchParams.get("page")) || 1;
  const { api, getKey } = getAdminSmsDashboardApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });

  const { api: smsApi, getKey: getSmsKey } = getAdminSmsListApi(
    page.toString(),
  );
  const {
    data: smsData,
    isLoading: isListLoading,
    isError,
    refetch,
  } = useQuery(getSmsKey(), smsApi, {
    refetchOnWindowFocus: false,
  });

  const balance = data?.result?.balance;
  const isLow = balance != null && Number(balance) < LOW_BALANCE;

  return (
    <div className="flex flex-col sm:h-full">
      <PageHeader
        title="SMS panel"
        count={smsData?.total}
        description="Every message sent to customers, newest first."
        actions={
          <div className="flex items-center gap-2">
            <p className="text-xs text-gray-500">Balance</p>
            <div className="flex items-center gap-2 text-lg font-semibold text-gray-900 tabular-nums">
              {isLoading ? (
                <Skeleton className="my-1.5 h-4 w-16" />
              ) : (
                (balance ?? "–")
              )}
              {isLow ? <Badge tone="danger">Low, please recharge</Badge> : null}
            </div>
          </div>
        }
      />

      <DataTable
        fill
        label="Messages"
        rows={smsData?.results ?? []}
        rowKey={(sms) => sms._id}
        minWidth={860}
        loading={isListLoading}
        error={isError ? "Messages could not be loaded." : undefined}
        onRetry={() => refetch()}
        columns={[
          {
            key: "mobileNumber",
            header: "Mobile number",
            className: "align-top whitespace-nowrap tabular-nums",
            cell: (sms) => sms.mobileNumber,
          },
          {
            key: "message",
            header: "Message",
            wideOnPhone: true,
            width: "50%",
            className: "align-top text-gray-900",
            cell: (sms) => (
              <p className="max-w-[70ch] min-w-64 break-words whitespace-pre-line">
                {sms.message}
              </p>
            ),
          },
          {
            key: "sender",
            header: "Sender",
            className: "align-top whitespace-nowrap",
            cell: (sms) =>
              sms.userDetails?.name ? (
                <p className="max-w-40 truncate" title={sms.userDetails.name}>
                  {sms.userDetails.name}
                </p>
              ) : null,
          },
          {
            key: "time",
            header: "Time",
            className: "align-top whitespace-nowrap",
            cell: (sms) => (
              <>
                {formatDay(sms.createdAt)}
                <span className="block text-xs text-gray-500">
                  {formatTimeOfDay(sms.createdAt)}
                </span>
              </>
            ),
          },
          {
            key: "status",
            header: "Status",
            width: 208,
            className: "max-w-56 align-top",
            cell: (sms) => <SmsStatus status={sms.status} />,
          },
        ]}
        empty={
          <EmptyState
            title="No messages yet"
            message="Messages sent to customers will be listed here."
          />
        }
        pagination={{
          page,
          pageSize: PAGE_SIZE,
          total: smsData?.total ?? 0,
          onPageChange: (value) => navigate(ROUTES.ELIT_BUZZ(value.toString())),
        }}
      />
    </div>
  );
};

export default SmsDashboard;
