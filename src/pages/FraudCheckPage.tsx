import SpinnerLoader from "@/Components/ReusableComponents/SpinnerLoader/SpinnerLoader";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import { ReactNode, useEffect, useState } from "react";
import {
  FiAlertTriangle,
  FiMapPin,
  FiPhone,
  FiSearch,
  FiShield,
  FiTruck,
  FiUser,
} from "react-icons/fi";

const PHONE_LENGTH = 11;

const FraudCheckPage = () => {
  const [isDataLoading, setIsDataLoading] = useState<boolean>(false);
  const [details, setDetails] = useState<Result>();
  const [allCourierData, setAllCourierData] = useState<AllCourierResult>();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pathaoSuccessRate, setPathaoSuccessRate] = useState(0);
  /** Distinguishes "nothing searched yet" from "searched, found nothing". */
  const [searchedNumber, setSearchedNumber] = useState("");

  const getFraudResult = async () => {
    if (!phoneNumber.trim()) return;
    setIsDataLoading(true);
    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/pathao/fraud-check`, {
        phoneNumber,
        access_token: (await tryPathaoAccessToken()) || undefined,
      });
      setDetails(res?.data.result);
      setAllCourierData(res?.data.allCourierResponse);
      if (Number(res?.data?.result?.customer?.total_delivery) > 0) {
        const successRate =
          (Number(res?.data?.result?.customer?.successful_delivery) /
            Number(res?.data?.result?.customer?.total_delivery)) *
          100;
        setPathaoSuccessRate(successRate);
      } else {
        setPathaoSuccessRate(0);
      }
      setSearchedNumber(phoneNumber);
      setIsDataLoading(false);
    } catch (error) {
      console.log(error);
      setSearchedNumber(phoneNumber);
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (phoneNumber.length === PHONE_LENGTH) {
      getFraudResult();
    }
  }, [phoneNumber]);

  const summary = allCourierData?.courierData?.summary;
  const courierEntries = Object.entries(
    allCourierData?.courierData ?? {},
  ).filter(([courier]) => courier !== "summary") as [string, SingleCourier][];

  /** Combined verdict from the courier ratio and Pathao's fraud counter. */
  const overallRatio = summary?.success_ratio ?? pathaoSuccessRate;
  const fraudCount = details?.fraud_count ?? 0;
  const verdict =
    fraudCount > 0 || overallRatio < 50
      ? {
          label: "High risk",
          tone: "bg-rose-50 text-rose-700 ring-rose-200",
          dot: "bg-rose-500",
          note: fraudCount
            ? `${fraudCount} fraud report${fraudCount === 1 ? "" : "s"} on record.`
            : "Less than half of this customer's parcels were delivered.",
        }
      : overallRatio < 80
        ? {
            label: "Medium risk",
            tone: "bg-amber-50 text-amber-700 ring-amber-200",
            dot: "bg-amber-500",
            note: "Delivery history is mixed — consider partial advance payment.",
          }
        : {
            label: "Low risk",
            tone: "bg-emerald-50 text-emerald-700 ring-emerald-200",
            dot: "bg-emerald-500",
            note: "Strong delivery history across couriers.",
          };

  return (
    <div className="flex flex-col gap-3 pb-6">
      {/* -------------------------------- header -------------------------------- */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-[#8a1538]/10 text-lg text-[#8a1538]">
            <FiShield />
          </span>
          <div>
            <h1 className="text-base font-bold text-gray-900 md:text-lg">
              Fraud Check
            </h1>
            <p className="mt-0.5 text-[11px] text-gray-500">
              Delivery history for a phone number across couriers.
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <FiPhone className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-gray-400" />
            <input
              type="tel"
              inputMode="numeric"
              value={phoneNumber}
              maxLength={PHONE_LENGTH}
              placeholder="01XXXXXXXXX"
              onChange={(e) =>
                setPhoneNumber(e.target.value.replace(/\D/g, ""))
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") getFraudResult();
              }}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pr-3 pl-9 text-sm font-medium text-gray-800 shadow-sm outline-none transition placeholder:font-normal placeholder:text-gray-400 hover:border-gray-300 focus:border-[#8a1538] focus:ring-2 focus:ring-[#8a1538]/20"
            />
          </div>
          <button
            onClick={getFraudResult}
            disabled={!phoneNumber.trim() || isDataLoading}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#8a1538] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-gray-500"
          >
            <FiSearch /> Check
          </button>
        </div>
      </div>

      {isDataLoading ? (
        <SpinnerLoader />
      ) : !searchedNumber ? (
        <EmptyState
          icon={<FiSearch />}
          title="Check a customer before you ship"
          message="Enter an 11 digit phone number to see delivery and return history across Pathao, Steadfast, RedX and Paperfly."
        />
      ) : !details && !summary ? (
        <EmptyState
          icon={<FiAlertTriangle />}
          title={`No courier history for ${searchedNumber}`}
          message="This number has no recorded parcels. Treat it as a new customer."
        />
      ) : (
        <>
          {/* ------------------------------ verdict ------------------------------ */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${verdict.tone}`}
              >
                <span className={`size-2 rounded-full ${verdict.dot}`} />
                {verdict.label}
              </span>
              <div>
                <p className="font-mono text-sm font-bold text-gray-900">
                  {searchedNumber}
                </p>
                <p className="text-[11px] text-gray-500">{verdict.note}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <MiniFact
                label="Parcels"
                value={summary?.total_parcel ?? details?.customer?.total_delivery ?? 0}
              />
              <MiniFact
                label="Delivered"
                value={
                  summary?.success_parcel ??
                  details?.customer?.successful_delivery ??
                  0
                }
                tone="emerald"
              />
              <MiniFact
                label="Returned"
                value={summary?.cancelled_parcel ?? 0}
                tone="rose"
              />
              <MiniFact
                label="Success"
                value={`${Number(overallRatio ?? 0).toFixed(1)}%`}
                tone={
                  overallRatio >= 80
                    ? "emerald"
                    : overallRatio >= 50
                      ? "amber"
                      : "rose"
                }
              />
            </div>
          </div>

          {/* --------------------------- courier history --------------------------- */}
          <Panel title="Courier delivery history" icon={<FiTruck />}>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <StatTile label="Total" value={summary?.total_parcel ?? 0} />
              <StatTile
                label="Delivered"
                value={summary?.success_parcel ?? 0}
                tone="emerald"
              />
              <StatTile
                label="Return"
                value={summary?.cancelled_parcel ?? 0}
                tone="rose"
              />
              <StatTile
                label="Ratio"
                value={`${summary?.success_ratio ?? 0}%`}
                tone={
                  (summary?.success_ratio ?? 0) >= 80
                    ? "emerald"
                    : (summary?.success_ratio ?? 0) >= 50
                      ? "amber"
                      : "rose"
                }
                solid
              />
            </div>

            {courierEntries.length ? (
              <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
                <table className="w-full table-fixed border-collapse">
                  <thead>
                    <tr className="border-b border-[#8a1538]/20 bg-[#f2e5e8]/95">
                      <th className="px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                        Courier
                      </th>
                      <th className="w-16 px-2 py-2 text-right text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                        Total
                      </th>
                      <th className="w-20 px-2 py-2 text-right text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                        Delivered
                      </th>
                      <th className="w-20 px-2 py-2 text-right text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                        Returned
                      </th>
                      <th className="w-56 px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
                        Success ratio
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {courierEntries.map(([courier, data], index) => {
                      const hasParcels = data.total_parcel > 0;
                      return (
                        <tr
                          key={courier}
                          className={
                            index % 2 === 0 ? "bg-white" : "bg-[#f9f3f4]"
                          }
                        >
                          <td className="px-3 py-2">
                            <span className="truncate text-xs font-semibold text-gray-800 capitalize">
                              {courier}
                            </span>
                          </td>
                          <td className="px-2 py-2 text-right text-xs font-bold text-gray-800">
                            {data.total_parcel}
                          </td>
                          <td className="px-2 py-2 text-right text-xs font-bold text-emerald-700">
                            {data.success_parcel}
                          </td>
                          <td className="px-2 py-2 text-right text-xs font-bold text-rose-600">
                            {data.cancelled_parcel}
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                                <div
                                  className={`h-full rounded-full ${ratioBarTone(
                                    data.success_ratio,
                                    hasParcels,
                                  )}`}
                                  style={{
                                    width: `${Math.min(Math.max(data.success_ratio, 0), 100)}%`,
                                  }}
                                />
                              </div>
                              <span
                                className={`w-14 shrink-0 rounded-full py-0.5 text-center text-[11px] font-bold ${ratioTone(
                                  data.success_ratio,
                                  hasParcels,
                                )}`}
                              >
                                {data.success_ratio.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <EmptyState
                icon={<FiAlertTriangle />}
                title="No courier data"
                message={`No parcels found for ${searchedNumber}.`}
                compact
              />
            )}
          </Panel>

          {/* --------------------------- customer details --------------------------- */}
          {details ? (
            <Panel title="Customer details" icon={<FiUser />}>
              <dl className="grid grid-cols-1 gap-x-8 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-y-0">
                <DetailRow
                  label="Phone number"
                  value={details?.customer?.customer_number || "N/A"}
                />
                <DetailRow
                  label="Customer name"
                  value={
                    details?.address_book?.[0]?.customer_name || "Not found"
                  }
                />
                <DetailRow
                  label="User type"
                  value={details?.is_new ? "New user" : "Returning user"}
                />
                <DetailRow
                  label="Fraud reports"
                  value={details?.fraud_count ?? 0}
                />
                <DetailRow
                  label="Fraud level"
                  value={details?.fraud_level || "N/A"}
                />
                <DetailRow
                  label="Fraud reason"
                  value={details?.fraud_reason || "N/A"}
                />
              </dl>
            </Panel>
          ) : null}

          {/* ---------------------------- address book ---------------------------- */}
          {details?.address_book?.length ? (
            <Panel
              title={`Address book (${details.address_book.length})`}
              icon={<FiMapPin />}
            >
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
                {details.address_book.map((single: AddressBook) => (
                  <div
                    key={single?.customer_id}
                    className="rounded-xl border border-gray-200 bg-gray-50/70 p-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-gray-400 shadow-sm">
                        <FiUser className="size-3.5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-gray-800">
                          {single?.customer_name || "Unnamed"}
                        </p>
                        <p className="truncate font-mono text-[11px] text-gray-500">
                          {single?.customer_number}
                        </p>
                      </div>
                    </div>

                    <p className="mt-2 line-clamp-2 text-[11px] leading-relaxed text-gray-600">
                      {single?.customer_address}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {[
                        single?.customer_city_name,
                        single?.customer_zone_name,
                        single?.customer_area_name,
                        single?.customer_hub_name,
                      ]
                        .filter(Boolean)
                        .map((label, index) => (
                          <span
                            key={`${label}-${index}`}
                            className="rounded-full bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-600 ring-1 ring-gray-200 ring-inset"
                          >
                            {label}
                          </span>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          ) : null}
        </>
      )}
    </div>
  );
};

export default FraudCheckPage;

/* -------------------------------------------------------------------------- */
/*                                 page parts                                 */
/* -------------------------------------------------------------------------- */

const ratioTone = (ratio: number, hasParcels: boolean) => {
  if (!hasParcels) return "bg-gray-100 text-gray-500";
  if (ratio > 80) return "bg-emerald-100 text-emerald-700";
  if (ratio >= 50) return "bg-amber-100 text-amber-700";
  return "bg-rose-100 text-rose-700";
};

const ratioBarTone = (ratio: number, hasParcels: boolean) => {
  if (!hasParcels) return "bg-gray-300";
  if (ratio > 80) return "bg-emerald-500";
  if (ratio >= 50) return "bg-amber-500";
  return "bg-rose-500";
};

const Panel = ({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
    <header className="flex items-center gap-2.5 border-b border-gray-100 px-4 py-3">
      {icon ? (
        <span className="flex size-7 items-center justify-center rounded-lg bg-[#8a1538]/10 text-[#8a1538]">
          {icon}
        </span>
      ) : null}
      <h2 className="text-sm font-bold text-gray-900">{title}</h2>
    </header>
    <div className="p-4">{children}</div>
  </section>
);

const TONE_CLASSES = {
  default: { soft: "bg-white text-gray-800", solid: "bg-gray-500 text-white" },
  emerald: {
    soft: "bg-emerald-50 text-emerald-700",
    solid: "bg-emerald-500 text-white",
  },
  amber: {
    soft: "bg-amber-50 text-amber-700",
    solid: "bg-amber-500 text-white",
  },
  rose: { soft: "bg-rose-50 text-rose-700", solid: "bg-rose-500 text-white" },
};

const StatTile = ({
  label,
  value,
  tone = "default",
  solid,
}: {
  label: string;
  value: string | number;
  tone?: keyof typeof TONE_CLASSES;
  solid?: boolean;
}) => (
  <div
    className={`flex flex-col items-center justify-center rounded-xl border border-gray-100 px-2 py-2.5 shadow-sm ${
      solid ? TONE_CLASSES[tone].solid : TONE_CLASSES[tone].soft
    }`}
  >
    <span className="text-lg leading-tight font-bold">{value}</span>
    <span
      className={`text-[10px] font-semibold tracking-wide uppercase ${
        solid ? "opacity-90" : "opacity-70"
      }`}
    >
      {label}
    </span>
  </div>
);

const MiniFact = ({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string | number;
  tone?: keyof typeof TONE_CLASSES;
}) => (
  <div className="rounded-lg border border-gray-200 bg-gray-50/70 px-3 py-1.5 text-center">
    <p
      className={`text-sm font-bold ${
        tone === "emerald"
          ? "text-emerald-700"
          : tone === "rose"
            ? "text-rose-600"
            : tone === "amber"
              ? "text-amber-600"
              : "text-gray-800"
      }`}
    >
      {value}
    </p>
    <p className="text-[10px] font-medium text-gray-500">{label}</p>
  </div>
);

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="flex items-start justify-between gap-3 py-1.5 text-xs">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className="text-right font-medium break-words text-gray-800">
      {value}
    </dd>
  </div>
);

const EmptyState = ({
  icon,
  title,
  message,
  compact,
}: {
  icon?: ReactNode;
  title: string;
  message: string;
  compact?: boolean;
}) => (
  <div
    className={`flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-white text-center ${
      compact ? "p-6" : "p-12"
    }`}
  >
    <span className="flex size-12 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-400">
      {icon}
    </span>
    <p className="text-sm font-semibold text-gray-700">{title}</p>
    <p className="max-w-sm text-xs text-gray-500">{message}</p>
  </div>
);

export interface Root {
  message: string;
  result: Result;
  allCourierResponse: AllCourierResult;
  success: boolean;
}

export interface Result {
  success_rate: number;
  fraud_level: number;
  fraud_count: number;
  fraud_reason: string;
  is_new: boolean;
  address_book: AddressBook[];
  customer: Customer;
}

export interface AddressBook {
  customer_id: number;
  customer_name: string;
  customer_address: string;
  customer_city_id: number;
  customer_city_name: string;
  customer_zone_id: number;
  customer_zone_name: string;
  customer_area_id: number;
  customer_area_name: string;
  customer_hub_id: number;
  customer_hub_name: string;
  real_customer_id: number;
  customer_number: string;
  customer_email: any;
  customer_country_id: number;
  customer_country_name: string;
}

export interface Customer {
  customer_id: number;
  customer_number: string;
  successful_delivery: number;
  total_delivery: number;
  fraud_level: number;
  fraud_count: number;
  fraud_reason: any;
  customer_email: any;
  customer_country_id: number;
  customer_country_name: string;
}

export interface AllCourierCheckResponse {
  message: string;
  data: AllCourierResult;
  success: boolean;
}

export interface AllCourierResult {
  status: string;
  courierData: CourierData;
  reports: any[];
}

export interface CourierData {
  pathao: SingleCourier;
  steadfast: SingleCourier;
  redx: SingleCourier;
  paperfly: SingleCourier;
  summary: SingleCourier;
}

export interface SingleCourier {
  total_parcel: number;
  success_parcel: number;
  cancelled_parcel: number;
  success_ratio: number;
}
