import { ContextDataType, DataContext } from "@/Context/DataProvider";
import { DailyOrderMetrics, SelectedDate } from "@/Types/dashboardTypes";
import { useContext } from "react";
import { BiTrendingDown, BiTrendingUp } from "react-icons/bi";
import {
  BsArrowReturnLeft,
  BsBoxSeam,
  BsCart3,
  BsCheck2Circle,
  BsHourglassSplit,
  BsTruck,
  BsXCircle,
} from "react-icons/bs";
import { FaEquals } from "react-icons/fa6";
import type { IconType } from "react-icons";
import {
  formatAmount,
  formatNumber,
  percentOf,
} from "../ReportsUI/reportFormatters";

/* Soft pastel tile per status: tinted card, solid icon, coloured bar.
   Class strings are written out in full so Tailwind can see them. */
type Tone = {
  card: string;
  icon: string;
  value: string;
  bar: string;
  track: string;
  Icon: IconType;
};
const TONES: Record<string, Tone> = {
  Products: {
    card: "bg-[#faebef] border-[#8a1538]/20",
    icon: "bg-[#8a1538] text-white",
    value: "text-[#740d27]",
    bar: "bg-[#8a1538]",
    track: "bg-[#8a1538]/15",
    Icon: BsBoxSeam,
  },
  Total: {
    card: "bg-indigo-50 border-indigo-100",
    icon: "bg-indigo-500 text-white",
    value: "text-indigo-900",
    bar: "bg-indigo-500",
    track: "bg-indigo-100",
    Icon: BsCart3,
  },
  Pending: {
    card: "bg-amber-50 border-amber-100",
    icon: "bg-amber-400 text-white",
    value: "text-amber-900",
    bar: "bg-amber-400",
    track: "bg-amber-100",
    Icon: BsHourglassSplit,
  },
  Confirmed: {
    card: "bg-sky-50 border-sky-100",
    icon: "bg-sky-500 text-white",
    value: "text-sky-900",
    bar: "bg-sky-500",
    track: "bg-sky-100",
    Icon: BsCheck2Circle,
  },
  Delivered: {
    card: "bg-emerald-50 border-emerald-100",
    icon: "bg-emerald-500 text-white",
    value: "text-emerald-900",
    bar: "bg-emerald-500",
    track: "bg-emerald-100",
    Icon: BsTruck,
  },
  Cancelled: {
    card: "bg-rose-50 border-rose-100",
    icon: "bg-rose-500 text-white",
    value: "text-rose-900",
    bar: "bg-rose-500",
    track: "bg-rose-100",
    Icon: BsXCircle,
  },
  Returned: {
    card: "bg-violet-50 border-violet-100",
    icon: "bg-violet-500 text-white",
    value: "text-violet-900",
    bar: "bg-violet-500",
    track: "bg-violet-100",
    Icon: BsArrowReturnLeft,
  },
};

interface StatusCardProps {
  label: string;
  value?: number;
  amount?: number;
  comparativeAmount?: number;
  totalOrderCount?: number;
  showShare: boolean;
  amountLabel?: string;
}

const StatusCard = ({
  label,
  value,
  amount,
  comparativeAmount,
  totalOrderCount,
  showShare,
  amountLabel,
}: StatusCardProps) => {
  const tone = TONES[label] ?? TONES.Total;
  const share = showShare ? percentOf(value, totalOrderCount) : null;

  const amountDiff = (amount ?? 0) - (comparativeAmount ?? 0);
  const hasComparison = comparativeAmount !== undefined && amount !== undefined;
  const changePercent = comparativeAmount
    ? Number(((amountDiff / comparativeAmount) * 100).toFixed(1))
    : null;

  const DeltaIcon =
    amountDiff > 0 ? BiTrendingUp : amountDiff < 0 ? BiTrendingDown : FaEquals;
  const deltaTone =
    amountDiff > 0
      ? "bg-white text-emerald-700"
      : amountDiff < 0
        ? "bg-white text-rose-600"
        : "bg-white text-gray-500";
  const Icon = tone.Icon;

  return (
    <div className={`rounded-xl border p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${tone.card}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex min-w-0 items-center gap-2">
          <span
            className={`flex size-7 shrink-0 items-center justify-center rounded-lg shadow-sm ${tone.icon}`}
          >
            <Icon size={14} />
          </span>
          <p className="truncate text-xs font-semibold text-gray-600">{label}</p>
        </span>
        {share !== null && (
          <span className="rounded-full bg-white/80 px-1.5 text-[10px] font-bold text-gray-600 tabular-nums">
            {share}%
          </span>
        )}
      </div>

      <p className={`mt-3 text-2xl leading-none font-bold tabular-nums ${tone.value}`}>
        {formatNumber(value)}
      </p>

      {amount !== undefined && (
        <p className="mt-1.5 text-sm font-semibold text-gray-700 tabular-nums">
          ৳ {formatAmount(amount)}
          {amountLabel && (
            <span className="ml-1 text-[10px] font-medium text-gray-400">
              {amountLabel}
            </span>
          )}
        </p>
      )}

      {share !== null && (
        <div className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${tone.track}`}>
          <div
            className={`h-full rounded-full ${tone.bar}`}
            style={{ width: `${Math.min(share, 100)}%` }}
          />
        </div>
      )}

      {hasComparison && (
        <div className="mt-2.5 flex items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${deltaTone}`}
          >
            <DeltaIcon size={11} />
            {changePercent !== null
              ? `${changePercent > 0 ? "+" : ""}${changePercent}%`
              : "new"}
          </span>
          <span className="truncate text-[10px] text-gray-500">
            ৳ {formatAmount(Math.abs(amountDiff))} vs prev
          </span>
        </div>
      )}
    </div>
  );
};

interface Props {
  summery?: DailyOrderMetrics;
  totalOrderedProducts?: number;
  estimatedProfit?: number;
  previousData?: SelectedDate;
}

const TodaysSaleSummery = ({
  summery,
  totalOrderedProducts,
  estimatedProfit,
  previousData,
}: Props) => {
  const { userDetails }: ContextDataType = useContext(DataContext);
  const isSuperAdmin = userDetails?.role === "super-admin";
  const previous = previousData?.metrics;

  const statusCards: StatusCardProps[] = [
    {
      label: "Products",
      value: totalOrderedProducts,
      amount: isSuperAdmin ? estimatedProfit : undefined,
      comparativeAmount: isSuperAdmin
        ? previousData?.estimatedProfit
        : undefined,
      amountLabel: isSuperAdmin ? "profit" : undefined,
      showShare: false,
    },
    {
      label: "Total",
      value: summery?.totalOrderCount,
      amount: summery?.totalOrderAmount,
      comparativeAmount: previous?.totalOrderAmount,
      showShare: false,
    },
    {
      label: "Pending",
      value: summery?.pendingOrderCount,
      amount: summery?.pendingOrderAmount,
      comparativeAmount: previous?.pendingOrderAmount,
      showShare: true,
    },
    {
      label: "Confirmed",
      value: summery?.inProgressOrderCount,
      amount: summery?.inProgressOrderAmount,
      comparativeAmount: previous?.inProgressOrderAmount,
      showShare: true,
    },
    {
      label: "Delivered",
      value: summery?.deliveredOrderCount,
      amount: summery?.deliveredOrderAmount,
      comparativeAmount: previous?.deliveredOrderAmount,
      showShare: true,
    },
    {
      label: "Cancelled",
      value: summery?.cancelledOrderCount,
      amount: summery?.cancelledOrderAmount,
      comparativeAmount: previous?.cancelledOrderAmount,
      showShare: true,
    },
    {
      label: "Returned",
      value: summery?.refundedOrderCount,
      amount: summery?.refundedOrderAmount,
      comparativeAmount: previous?.refundedOrderAmount,
      showShare: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
      {statusCards.map((card) => (
        <StatusCard
          key={card.label}
          {...card}
          totalOrderCount={summery?.totalOrderCount}
        />
      ))}
    </div>
  );
};

export default TodaysSaleSummery;
