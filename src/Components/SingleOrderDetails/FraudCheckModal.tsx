import { BASE_URL_ADMIN } from "@/environment/environment";
import axios from "axios";
import { tryPathaoAccessToken } from "@/services/pathaoToken";
import { useEffect, useState } from "react";
import AdminFormModal, {
  FormSection,
} from "../ReusableComponents/AdminFormModal";
import { Badge, Button, StatStrip, TableSkeleton, Tone } from "../ui";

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

  const ratioTone = (ratio: number, hasParcels: boolean): Tone => {
    if (!hasParcels) return "neutral";
    if (ratio > 80) return "success";
    if (ratio >= 50) return "warning";
    return "danger";
  };

  return (
    <AdminFormModal
      title="Courier fraud check"
      subtitle={phoneNumber || "No phone number"}
      maxWidth="max-w-3xl"
      onClose={() => handleClose()}
      footer={<Button onClick={() => handleClose()}>Close</Button>}
    >
      {isDataLoading ? (
        <TableSkeleton rows={5} />
      ) : (
        <>
          <FormSection title="Courier delivery history">
            <StatStrip
              items={[
                {
                  key: "total",
                  label: "Parcels",
                  value: summary?.total_parcel ?? 0,
                },
                {
                  key: "delivered",
                  label: "Delivered",
                  value: summary?.success_parcel ?? 0,
                },
                {
                  key: "returned",
                  label: "Returned",
                  value: summary?.cancelled_parcel ?? 0,
                },
                {
                  key: "ratio",
                  label: "Success rate",
                  value: (
                    <Badge
                      className="text-sm"
                      tone={ratioTone(
                        summary?.success_ratio ?? 0,
                        Boolean(summary?.total_parcel),
                      )}
                    >
                      {summary?.success_ratio ?? 0}%
                    </Badge>
                  ),
                },
              ]}
            />

            {courierEntries.length ? (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[460px]">
                  <thead>
                    <tr className="border-b border-line text-xs text-gray-500 [&>th]:py-2 [&>th]:font-medium">
                      <th className="text-left">Courier</th>
                      <th className="px-3 text-right">Parcels</th>
                      <th className="px-3 text-right">Delivered</th>
                      <th className="px-3 text-right">Returned</th>
                      <th className="text-right">Success rate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-sm tabular-nums">
                    {courierEntries.map(([courier, data]) => (
                      <tr key={courier}>
                        <td className="py-2">
                          <span className="flex min-w-0 items-center gap-2 text-gray-900">
                            {data?.logo ? (
                              <img
                                src={data.logo}
                                alt=""
                                className="size-6 shrink-0 rounded object-contain"
                              />
                            ) : null}
                            <span className="truncate">
                              {data.name || courier.toUpperCase()}
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          {data.total_parcel}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {data.success_parcel}
                        </td>
                        <td className="px-3 py-2 text-right">
                          {data.cancelled_parcel}
                        </td>
                        <td className="py-2 text-right">
                          <Badge
                            tone={ratioTone(
                              data.success_ratio,
                              data.total_parcel > 0,
                            )}
                          >
                            {`${data.success_ratio.toFixed(1)}%`}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">
                No courier data found for {phoneNumber}.
              </p>
            )}
          </FormSection>

          {details ? (
            <FormSection title="Customer details">
              <dl className="grid grid-cols-1 gap-x-8 sm:grid-cols-2">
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
            </FormSection>
          ) : null}
        </>
      )}
    </AdminFormModal>
  );
};

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
    <dt className="shrink-0 text-gray-500">{label}</dt>
    <dd className="min-w-0 text-right break-words text-gray-900">{value}</dd>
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
