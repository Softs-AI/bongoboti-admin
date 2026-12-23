import { Badge, DataTable, DescriptionList } from "../ui";
import {
  CourierHistory,
  deliveryRatioTone,
  FraudResult,
} from "./fraudCheck";

export const DeliveryRatioBadge = ({
  ratio,
  parcels,
}: {
  ratio?: number;
  parcels?: number;
}) => (
  <Badge tone={deliveryRatioTone(ratio ?? 0, Boolean(parcels))}>
    {Number(ratio ?? 0).toFixed(1)}%
  </Badge>
);

export const CourierHistoryTable = ({
  couriers,
  phoneNumber,
}: {
  couriers: (CourierHistory & { key: string })[];
  phoneNumber: string;
}) =>
  couriers.length ? (
    <DataTable
      bare
      label="Delivery history by courier"
      rows={couriers}
      rowKey={(courier) => courier.key}
      minWidth={440}
      columns={[
        {
          key: "courier",
          header: "Courier",
          cell: (courier) => (
            <span className="flex min-w-0 items-center gap-2 font-medium text-gray-900">
              {courier.logo ? (
                <img
                  src={courier.logo}
                  alt=""
                  className="size-6 shrink-0 rounded-sm object-contain"
                />
              ) : null}
              <span className="truncate capitalize">
                {courier.name || courier.key}
              </span>
            </span>
          ),
        },
        {
          key: "total",
          header: "Parcels",
          align: "right",
          cell: (courier) => courier.total_parcel,
        },
        {
          key: "delivered",
          header: "Delivered",
          align: "right",
          cell: (courier) => courier.success_parcel,
        },
        {
          key: "returned",
          header: "Returned",
          align: "right",
          cell: (courier) => courier.cancelled_parcel,
        },
        {
          key: "ratio",
          header: "Success rate",
          align: "right",
          cell: (courier) => (
            <DeliveryRatioBadge
              ratio={courier.success_ratio}
              parcels={courier.total_parcel}
            />
          ),
        },
      ]}
    />
  ) : (
    <p className="px-5 py-4 text-ui text-gray-500">
      No courier parcels found for {phoneNumber}.
    </p>
  );

export const FraudCustomerDetails = ({ details }: { details: FraudResult }) => (
  <DescriptionList
    cols={3}
    items={[
      { label: "Phone number", value: details.customer?.customer_number },
      {
        label: "Customer name",
        value: details.address_book?.[0]?.customer_name || "Not found",
      },
      {
        label: "Customer type",
        value: details.is_new ? "New customer" : "Returning customer",
      },
      { label: "Fraud reports", value: details.fraud_count ?? 0 },
      { label: "Fraud level", value: details.fraud_level || "None" },
      { label: "Fraud reason", value: details.fraud_reason || "None" },
    ]}
  />
);
