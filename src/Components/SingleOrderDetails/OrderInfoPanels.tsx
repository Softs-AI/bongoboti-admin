import {
  deduction,
  isOrderClosedUnpaid,
} from "@/Components/Orders/SingleOrderRowComponents/orderRowHelpers";
import { ROUTES } from "@/Routes";
import {
  AdminNote,
  AdminSingleOrderDetails,
  AdminTrackingHistory,
} from "@/Types/adminOrdersTypes";
import { AdminSingleUserDetails } from "@/Types/adminUserTypes";
import { FiEdit2 } from "react-icons/fi";
import { Link } from "react-router-dom";
import OrderTotals from "../Orders/OrderTotals";
import {
  Avatar,
  Button,
  buttonClass,
  DescriptionList,
  IconButton,
  Panel,
  formatNumber,
  formatTaka,
} from "../ui";
import { formatShortDate } from "./orderDetailsHelpers";

const EditableLabel = ({
  label,
  onEdit,
}: {
  label: string;
  onEdit: () => void;
}) => (
  <span className="inline-flex items-center gap-1">
    {label}
    <IconButton
      size="sm"
      label={`Edit ${label.toLowerCase()}`}
      onClick={onEdit}
      className="-my-1.5"
    >
      <FiEdit2 aria-hidden className="size-3.5" />
    </IconButton>
  </span>
);

export const PaymentPanel = ({
  order,
  onEditCharge,
  onEditCost,
}: {
  order: AdminSingleOrderDetails;
  onEditCharge: () => void;
  onEditCost: () => void;
}) => (
  <Panel title="Payment">
    <OrderTotals
      lines={[
        { label: "Product price", value: formatTaka(order.productPrice, 2) },
        { label: "Discount", value: deduction(order.discount) },
        { label: "Coupon discount", value: deduction(order.couponDiscount) },
        {
          label: `Offer discount${order.offerLabel ? ` (${order.offerLabel})` : ""}`,
          value: deduction(order.offerDiscount),
          hidden: !order.offerDiscount,
        },
        {
          label: `Referral discount (${order.referralCode})`,
          value: deduction(order.referralDiscount),
          hidden: !order.referralDiscount,
        },
        {
          label: `Points redeemed (${order.pointsRedeemed} pts)`,
          value: deduction(order.pointsRedeemed),
          hidden: !order.pointsRedeemed,
        },
        { label: "Admin discount", value: deduction(order.adminDiscount) },
        {
          label: <EditableLabel label="Delivery charge" onEdit={onEditCharge} />,
          value: formatTaka(order.deliveryCharge, 2),
        },
        { label: "Total", value: formatTaka(order.totalAmount, 2), strong: true },
        { label: "Paid", value: deduction(order.paidAmount) },
      ]}
      result={{
        label: isOrderClosedUnpaid(order) ? "Unpaid, not collected" : "Due",
        value: (
          <span
            className={
              Number(order.dueAmount) > 0 && !isOrderClosedUnpaid(order)
                ? "text-red-700"
                : ""
            }
          >
            {formatTaka(order.dueAmount, 2)}
          </span>
        ),
      }}
    />
    <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-3 text-sm text-gray-700">
      <EditableLabel label="Our delivery cost" onEdit={onEditCost} />
      <span className="tabular-nums">{formatTaka(order.deliveryCost, 2)}</span>
    </div>
  </Panel>
);

export const NotesPanel = ({
  notes,
  onAdd,
}: {
  notes?: AdminNote[];
  onAdd: () => void;
}) => {
  const visibleNotes = notes?.filter((note) => note.message) ?? [];
  return (
    <Panel
      title="Notes"
      actions={
        <Button size="sm" onClick={onAdd}>
          Add note
        </Button>
      }
    >
      {visibleNotes.length ? (
        <ul className="m-0 list-none divide-y divide-line">
          {visibleNotes.map((note) => (
            <li key={note._id} className="m-0 py-2.5 first:pt-0 last:pb-0">
              <p className="text-sm break-words whitespace-pre-wrap text-gray-900">
                {note.message}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {[note.name, formatShortDate(note.time)]
                  .filter(Boolean)
                  .join(", ")}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-gray-500">No notes on this order.</p>
      )}
    </Panel>
  );
};

export const TimelinePanel = ({
  history,
}: {
  history?: AdminTrackingHistory[];
}) =>
  history?.length ? (
    <Panel title="Timeline">
      <ol className="relative m-0 flex list-none flex-col gap-4 border-l border-line pl-4">
        {[...history].reverse().map((entry, index) => (
          <li key={entry._id} className="relative m-0">
            <span
              aria-hidden
              className={`absolute top-1.5 -left-[1.28rem] size-2 rounded-full ring-4 ring-surface ${
                index === 0 ? "bg-brand-600" : "bg-gray-300"
              }`}
            />
            <p
              className={`text-sm break-words ${
                index === 0 ? "font-medium text-gray-900" : "text-gray-700"
              }`}
            >
              {entry.message}
            </p>
            <p className="text-xs text-gray-500">
              {formatShortDate(entry.time)}
            </p>
          </li>
        ))}
      </ol>
    </Panel>
  ) : null;

export const CustomerAccountPanel = ({
  customer,
}: {
  customer?: AdminSingleUserDetails;
}) => {
  if (!customer)
    return (
      <Panel title="Customer account">
        <p className="text-sm text-gray-500">
          Guest checkout. This order has no account.
        </p>
      </Panel>
    );

  return (
    <Panel
      title="Customer account"
      actions={
        customer._id ? (
          <Link
            to={ROUTES.USERS.VIEW(customer._id)}
            className={buttonClass("secondary", "sm")}
          >
            Open profile
          </Link>
        ) : undefined
      }
    >
      <div className="flex items-center gap-3">
        <Avatar name={customer.name} picture={customer.profilePicture} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-gray-900">
            {customer.name}
          </p>
          <p className="truncate text-xs text-gray-500 tabular-nums">
            {customer.mobileNumber}
          </p>
        </div>
      </div>
      <DescriptionList
        layout="inline"
        className="mt-4 border-t border-line pt-4"
        items={[
          { label: "Orders", value: formatNumber(customer.totalOrderCount) },
          { label: "Pending", value: formatNumber(customer.totalPendingOrderCount) },
          { label: "Completed", value: formatNumber(customer.totalCompletedOrderCount) },
          { label: "Cancelled", value: formatNumber(customer.totalCanceledOrderCount) },
          { label: "Email", value: customer.email },
          { label: "Division", value: customer.division },
          { label: "Address", value: customer.deliveryAddress },
        ]}
      />
    </Panel>
  );
};
