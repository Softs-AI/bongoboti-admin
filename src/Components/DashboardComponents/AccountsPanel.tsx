import { Panel, Skeleton } from "@/Components/ui";
import { Change } from "@/Components/ui/charts";
import bkash_logo from "@/images/bkash-logo.png";
import { ROUTES } from "@/Routes";
import { getAdminSmsDashboardApi } from "@/services/smsService";
import { SelectedDate } from "@/Types/dashboardTypes";
import { useQuery } from "@tanstack/react-query";
import { ReactNode } from "react";
import { FiMessageSquare } from "react-icons/fi";
import { Link } from "react-router-dom";
import {
  formatDayLabel,
  formatNumber,
  formatTaka,
} from "../ReusableComponents/ReportsUI/reportFormatters";

/** Money received that day and the SMS balance, each opening its own page. */
const AccountsPanel = ({
  selectedDay,
  previousDay,
  isLoading: isDayLoading,
}: {
  selectedDay?: SelectedDate;
  previousDay?: SelectedDate;
  /** The day is still loading; the SMS balance has its own request. */
  isLoading: boolean;
}) => {
  const { api, getKey } = getAdminSmsDashboardApi();
  const { data, isLoading } = useQuery(getKey(), api, {
    refetchOnWindowFocus: false,
  });
  const smsBalance = Number(data?.result?.balance ?? 0);

  return (
    <Panel title="Payments and SMS" flush>
      <div className="divide-y divide-line">
        <AccountRow
          to={ROUTES.ORDERS.PAYMENTS({ status: "Success" })}
          mark={<img src={bkash_logo} alt="" className="size-5 object-contain" />}
          label="Received by bKash this day"
          value={
            selectedDay ? (
              formatTaka(selectedDay.totalPaymentReceived)
            ) : isDayLoading ? (
              <Skeleton className="my-1 h-4 w-20" />
            ) : (
              "–"
            )
          }
        >
          <Change
            current={selectedDay?.totalPaymentReceived}
            previous={previousDay?.totalPaymentReceived}
            format={formatTaka}
            versus={`vs ${formatDayLabel(previousDay?.date)}`}
          />
        </AccountRow>
        <AccountRow
          to={ROUTES.ELIT_BUZZ()}
          mark={<FiMessageSquare className="size-4.5" />}
          label="SMS balance, Reve Systems"
          value={
            data ? (
              `${formatNumber(smsBalance)} SMS`
            ) : isLoading ? (
              <Skeleton className="my-1 h-4 w-20" />
            ) : (
              "–"
            )
          }
        >
          {!data && !isLoading ? (
            <p className="text-xs text-gray-500">Could not be loaded</p>
          ) : null}
          {data && smsBalance < 100 ? (
            <p className="text-xs font-medium text-red-700">
              Running low, please recharge
            </p>
          ) : null}
        </AccountRow>
      </div>
    </Panel>
  );
};

const AccountRow = ({
  to,
  mark,
  label,
  value,
  children,
}: {
  to: string;
  mark: ReactNode;
  label: string;
  value: ReactNode;
  children: ReactNode;
}) => (
  <Link
    to={to}
    className="flex items-start gap-3 px-5 py-3 transition-colors hover:bg-gray-50 focus-visible:-outline-offset-2"
  >
    <span
      aria-hidden
      className="mt-1 flex size-5 shrink-0 items-center justify-center text-gray-500"
    >
      {mark}
    </span>
    <div className="min-w-0">
      <p className="text-xs text-gray-500">{label}</p>
      <div className="text-base font-semibold text-gray-900 tabular-nums">
        {value}
      </div>
      {children}
    </div>
  </Link>
);

export default AccountsPanel;
