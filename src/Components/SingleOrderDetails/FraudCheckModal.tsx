import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import { useEffect, useState } from "react";
import { FiAlertTriangle, FiShield, FiTruck, FiUser, FiX } from "react-icons/fi";
import SpinnerLoader from "../ReusableComponents/SpinnerLoader/SpinnerLoader";
interface Props {
  phoneNumber: string;
  handleClose: () => void;
}
const FraudCheckModal = ({ phoneNumber, handleClose }: Props) => {
  const [isDataLoading, setIsDataLoading] = useState<boolean>(false);
  const [details, setDetails] = useState<Result>();
  const [allCourierData, setAllCourierData] = useState<AllCourierResult>();
  const getFraudResult = async () => {
    setIsDataLoading(true);
    try {
      const res = await axios.post(`${BASE_URL_ADMIN}/pathao/fraud-check`, {
        phoneNumber,
        access_token: (await tryPathaoAccessToken()) || undefined,
      });
      setDetails(res?.data.result);
      setAllCourierData(res?.data.allCourierResponse);
      setIsDataLoading(false);
    } catch (error) {
      console.log(error);
      setIsDataLoading(false);
    }
  };

  useEffect(() => {
    if (phoneNumber) {
      getFraudResult();
    }
  }, [phoneNumber]);

  const courierEntries = Object.entries(
    allCourierData?.courierData ?? {},
  ).filter(([courier]) => courier !== "summary") as [string, SingleCourier][];

  const summary = allCourierData?.courierData?.summary;

  const ratioTone = (ratio: number, hasParcels: boolean) => {
    if (!hasParcels) return "bg-gray-100 text-gray-500";
    if (ratio > 80) return "bg-emerald-100 text-emerald-700";
    if (ratio >= 50) return "bg-amber-100 text-amber-700";
    return "bg-rose-100 text-rose-700";
  };

  const ratioBar = (ratio: number, hasParcels: boolean) => {
    if (!hasParcels) return "bg-gray-300";
    if (ratio > 80) return "bg-emerald-500";
    if (ratio >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <div className="flex max-h-[88vh] w-[95vw] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
      {/* header */}
      <header className="flex items-center justify-between gap-3 border-b border-gray-100 bg-gray-50/80 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#8a1538]/10 text-[#8a1538]">
            <FiShield className="size-4.5" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-gray-900">
              Courier Fraud Check
            </h2>
            <p className="font-mono text-[11px] text-gray-500">
              {phoneNumber || "No phone number"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => handleClose()}
          className="flex size-8 cursor-pointer items-center justify-center rounded-full text-gray-400 transition hover:bg-gray-200 hover:text-gray-700"
          aria-label="Close"
        >
          <FiX className="size-4" />
        </button>
      </header>

      {/* body */}
      <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
        {isDataLoading ? (
          <div className="flex justify-center py-10">
            <SpinnerLoader />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {/* ------------------------- courier summary ------------------------- */}
            <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                <span className="flex size-6 items-center justify-center rounded-md bg-[#8a1538]/10 text-[#8a1538]">
                  <FiTruck className="size-3.5" />
                </span>
                Courier delivery history
              </h3>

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
                        <th className="w-40 px-3 py-2 text-left text-[11px] font-semibold tracking-wide text-[#6b1030] uppercase">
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
                              <div className="flex min-w-0 items-center gap-2">
                                {data?.logo ? (
                                  <img
                                    src={data.logo}
                                    alt={data.name}
                                    className="size-6 shrink-0 rounded object-contain"
                                  />
                                ) : (
                                  <span className="flex size-6 shrink-0 items-center justify-center rounded bg-gray-200 text-[10px] font-bold text-gray-500">
                                    {(data.name || courier)
                                      .charAt(0)
                                      .toUpperCase()}
                                  </span>
                                )}
                                <span className="truncate text-xs font-semibold text-gray-800">
                                  {data.name || courier.toUpperCase()}
                                </span>
                              </div>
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
                                    className={`h-full rounded-full ${ratioBar(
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
                                  {`${data.success_ratio.toFixed(1)}%`}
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
                  message={`No courier data found for ${phoneNumber}`}
                />
              )}
            </section>

            {/* -------------------------- customer details -------------------------- */}
            {details ? (
              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-gray-800">
                  <span className="flex size-6 items-center justify-center rounded-md bg-[#8a1538]/10 text-[#8a1538]">
                    <FiUser className="size-3.5" />
                  </span>
                  Customer details
                </h3>
                <dl className="grid grid-cols-1 gap-x-6 divide-y divide-gray-100 sm:grid-cols-2 sm:divide-y-0">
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
              </section>
            ) : null}
          </div>
        )}
      </div>

      {/* footer */}
      <footer className="flex items-center justify-end border-t border-gray-100 bg-white px-4 py-3">
        <button
          className="cursor-pointer rounded-lg bg-[#8a1538] px-6 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-90"
          onClick={() => handleClose()}
        >
          Close
        </button>
      </footer>
    </div>
  );
};

const TONE_CLASSES = {
  default: { soft: "bg-white text-gray-800", solid: "bg-gray-500 text-white" },
  emerald: {
    soft: "bg-emerald-50 text-emerald-700",
    solid: "bg-emerald-500 text-white",
  },
  amber: { soft: "bg-amber-50 text-amber-700", solid: "bg-amber-500 text-white" },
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

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 p-6 text-center">
    <FiAlertTriangle className="size-6 text-gray-300" />
    <p className="text-xs font-medium text-gray-500">{message}</p>
  </div>
);

export default FraudCheckModal;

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
  name?: string;
  logo?: string;
}
