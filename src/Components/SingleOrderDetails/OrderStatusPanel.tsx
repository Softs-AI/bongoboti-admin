import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { FiExternalLink } from "react-icons/fi";
import type { OrderDialogKind } from "../Orders/SingleOrderRowComponents/OrderDialogs";
import { getOrderTrackingUrl } from "../Orders/SingleOrderRowComponents/orderRowHelpers";
import { Button, Panel, SelectField, StatusBadge } from "../ui";
import { orderStatusList } from "../utils/filterOptionData";
import OrderProgress from "./OrderProgress";

interface Props {
  order: AdminSingleOrderDetails;
  status: string;
  onStatusChange: (status: string) => void;
  onUpdateStatus: () => void;
  isUpdating: boolean;
  /** What Pathao says about the parcel, when it was booked there. */
  courierStatus?: string;
  onOpen: (dialog: OrderDialogKind) => void;
}

/** Where the order stands: its status and its parcel, side by side. */
const OrderStatusPanel = ({
  order,
  status,
  onStatusChange,
  onUpdateStatus,
  isUpdating,
  courierStatus,
  onOpen,
}: Props) => {
  const isBooked = Boolean(order.courierTracking);
  const currentIndex = orderStatusList.findIndex(
    (option) => option.value === order.orderStatus,
  );

  return (
    <Panel>
      <div className="mb-5 border-b border-line pb-5">
        <OrderProgress status={order.orderStatus} />
      </div>
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6">
        <div className="flex min-w-0 items-end gap-2 self-start">
          <SelectField
            label="Order status"
            name="orderStatus"
            className="min-w-0 flex-1"
            value={status}
            onChange={(event) => onStatusChange(event.target.value)}
            options={orderStatusList.map((option, index) => ({
              value: String(option.value),
              label: option.label,
              // An order only moves forward.
              disabled: index < currentIndex,
            }))}
          />
          <Button
            onClick={onUpdateStatus}
            loading={isUpdating}
            disabled={order.orderStatus === status}
          >
            Update
          </Button>
        </div>

        <div className="min-w-0 border-line max-md:border-t max-md:pt-5 md:border-l md:pl-6">
          <h2 className="text-xs font-medium text-gray-700">Courier</h2>
          <div className="mt-1.5 flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-medium text-gray-900">
              {order.bookedCourier || (isBooked ? "Booked" : "Not booked")}
            </span>
            {isBooked ? (
              <a
                href={getOrderTrackingUrl(order)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-0 items-center gap-1 break-all text-brand-600 tabular-nums hover:underline"
              >
                {order.courierTracking}
                <FiExternalLink aria-hidden className="shrink-0" />
              </a>
            ) : null}
            {courierStatus ? <StatusBadge status={courierStatus} /> : null}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {isBooked ? null : (
              <>
                <Button size="sm" onClick={() => onOpen("booking")}>
                  Book courier
                </Button>
                <Button size="sm" onClick={() => onOpen("fraud")}>
                  Fraud check
                </Button>
              </>
            )}
            <Button size="sm" variant="ghost" onClick={() => onOpen("tracking")}>
              {isBooked ? "Edit tracking ID" : "Add tracking ID"}
            </Button>
          </div>
        </div>
      </div>
    </Panel>
  );
};

export default OrderStatusPanel;
