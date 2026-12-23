import {
  AdminTable,
  adminTd,
  adminTdRight,
  adminTh,
  adminThRight,
} from "@/Components/ReusableComponents/AdminTable/AdminTable";
import { getFieldClass } from "@/Components/ReusableComponents/formFieldStyles";
import {
  Badge,
  Button,
  EmptyState,
  PageHeader,
  Panel,
  Skeleton,
  StatStrip,
  type Tone,
} from "@/Components/ui";
import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import { useEffect, useState } from "react";
import { FiSearch, FiUserCheck } from "react-icons/fi";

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
  const verdict: { label: string; tone: Tone; note: string } =
    fraudCount > 0 || overallRatio < 50
      ? {
          label: "High risk",
          tone: "danger",
          note: fraudCount
            ? `${fraudCount} fraud report${fraudCount === 1 ? "" : "s"} on record.`
            : "Less than half of this customer's parcels were delivered.",
        }
      : overallRatio < 80
        ? {
            label: "Medium risk",
            tone: "warning",
            note: "Delivery history is mixed. Consider a partial advance payment.",
          }
        : {
            label: "Low risk",
            tone: "success",
            note: "Strong delivery history across couriers.",
          };

  return (
    <div>
      <PageHeader
        title="Fraud check"
        description="Delivery history for a phone number across couriers."
      />

      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          getFraudResult();
        }}
        className="mb-4 flex max-w-md items-end gap-2"
      >
        <div className="min-w-0 flex-1">
          <label
            htmlFor="fraudPhone"
            className="mb-1.5 block text-xs font-medium text-gray-700"
          >
            Phone number
          </label>
          <input
            id="fraudPhone"
            type="tel"
            inputMode="numeric"
            value={phoneNumber}
            maxLength={PHONE_LENGTH}
            placeholder="01XXXXXXXXX"
            onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
            className={getFieldClass(false, "px-3 tabular-nums")}
          />
        </div>
        <Button
          type="submit"
          variant="primary"
          icon={<FiSearch aria-hidden />}
          loading={isDataLoading}
          disabled={!phoneNumber.trim() || isDataLoading}
        >
          Check
        </Button>
      </form>

      {isDataLoading ? (
        <div className="space-y-4" aria-busy="true">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : !searchedNumber ? (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiSearch />}
            title="Check a customer before you ship"
            message="Enter an 11 digit phone number to see delivery and return history across Pathao, Steadfast, RedX and Paperfly."
          />
        </div>
      ) : !details && !summary ? (
        <div className="rounded-lg border border-line bg-surface">
          <EmptyState
            icon={<FiUserCheck />}
            title={`No courier history for ${searchedNumber}`}
            message="This number has no recorded parcels. Treat it as a new customer."
          />
        </div>
      ) : (
        <div className="space-y-4">
          {/* verdict */}
          <div role="status">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 className="text-base font-semibold text-gray-900 tabular-nums">
                {searchedNumber}
              </h2>
              <Badge tone={verdict.tone} dot>
                {verdict.label}
              </Badge>
            </div>
            <p className="mt-0.5 text-sm text-gray-700">{verdict.note}</p>
          </div>

          <StatStrip
            items={[
              {
                key: "parcels",
                label: "Parcels",
                value:
                  summary?.total_parcel ??
                  details?.customer?.total_delivery ??
                  0,
              },
              {
                key: "delivered",
                label: "Delivered",
                value:
                  summary?.success_parcel ??
                  details?.customer?.successful_delivery ??
                  0,
              },
              {
                key: "returned",
                label: "Returned",
                value: summary?.cancelled_parcel ?? 0,
              },
              {
                key: "success",
                label: "Success ratio",
                value: (
                  <span className={ratioTone(overallRatio ?? 0, true)}>
                    {Number(overallRatio ?? 0).toFixed(1)}%
                  </span>
                ),
              },
            ]}
          />

          {/* courier history */}
          <Panel title="Delivery history by courier" flush>
            {courierEntries.length ? (
              <div className="overflow-x-auto">
                <AdminTable minWidth="min-w-[480px]">
                  <thead>
                    <tr>
                      <th className={adminTh}>Courier</th>
                      <th className={adminThRight}>Total</th>
                      <th className={adminThRight}>Delivered</th>
                      <th className={adminThRight}>Returned</th>
                      <th className={adminThRight}>Success ratio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courierEntries.map(([courier, data]) => (
                      <tr key={courier}>
                        <td
                          className={`${adminTd} font-medium text-gray-900! capitalize`}
                        >
                          {courier}
                        </td>
                        <td className={adminTdRight}>{data.total_parcel}</td>
                        <td className={adminTdRight}>{data.success_parcel}</td>
                        <td className={adminTdRight}>
                          {data.cancelled_parcel}
                        </td>
                        <td className={`${adminTdRight} font-medium`}>
                          <span
                            className={ratioTone(
                              data.success_ratio,
                              data.total_parcel > 0,
                            )}
                          >
                            {data.success_ratio.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </AdminTable>
              </div>
            ) : (
              <p className="p-4 text-sm text-gray-500">
                No parcels found for {searchedNumber}.
              </p>
            )}
          </Panel>

          {/* customer details */}
          {details ? (
            <Panel title="Customer details">
              <dl className="grid grid-cols-1 gap-x-12 sm:grid-cols-2">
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

          {/* address book */}
          {details?.address_book?.length ? (
            <Panel title={`Address book (${details.address_book.length})`} flush>
              <ul className="m-0 list-none divide-y divide-line">
                {details.address_book.map((single: AddressBook) => (
                  <li
                    key={single?.customer_id}
                    className="mb-0 grid grid-cols-1 gap-x-6 gap-y-1 px-4 py-3 text-sm sm:grid-cols-[14rem_minmax(0,1fr)]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-gray-900">
                        {single?.customer_name || "Unnamed"}
                      </p>
                      <p className="text-xs text-gray-500 tabular-nums">
                        {single?.customer_number}
                      </p>
                    </div>
                    <div className="min-w-0">
                      <p className="break-words text-gray-700">
                        {single?.customer_address}
                      </p>
                      <p className="text-xs text-gray-500">
                        {[
                          single?.customer_city_name,
                          single?.customer_zone_name,
                          single?.customer_area_name,
                          single?.customer_hub_name,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default FraudCheckPage;

const ratioTone = (ratio: number, hasParcels: boolean) => {
  if (!hasParcels) return "text-gray-500";
  if (ratio >= 80) return "text-emerald-700";
  if (ratio >= 50) return "text-amber-700";
  return "text-red-700";
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="flex items-baseline justify-between gap-4 py-1 text-sm">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className="text-right break-words text-gray-900">{value}</dd>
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
