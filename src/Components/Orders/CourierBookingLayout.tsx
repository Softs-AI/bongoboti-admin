import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { FormEvent, ReactNode } from "react";
import { Badge, Button, DescriptionList, formatAmount } from "../ui";

export const BookingSection = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="border-t border-line py-5 first:border-t-0">
    <h3 className="mb-4 text-sm font-semibold text-gray-900">{title}</h3>
    <div className="grid grid-cols-1 items-start gap-x-4 gap-y-5 sm:grid-cols-2">
      {children}
    </div>
  </section>
);

/** The order as it is saved, to check the parcel against while filling it in. */
const OrderReference = ({ order }: { order: AdminSingleOrderDetails }) => (
  <aside
    aria-label="Order being booked"
    className="border-line bg-gray-50 px-5 py-5 max-lg:border-b lg:border-l"
  >
    <div className="lg:sticky lg:top-5">
      <DescriptionList
        layout="inline"
        items={[
          { label: "Order", value: order.orderId },
          { label: "Status", value: order.orderStatus },
          { label: "Total", value: `৳${formatAmount(order.totalAmount, 2)}` },
          { label: "Paid", value: `৳${formatAmount(order.paidAmount, 2)}` },
          {
            label: "To collect",
            value: (
              <span className="text-base font-semibold tabular-nums">
                ৳{formatAmount(order.dueAmount, 2)}
              </span>
            ),
          },
        ]}
      />
      <ul className="m-0 mt-4 list-none space-y-2 border-t border-line pt-4 max-lg:hidden">
        {(order.products ?? []).map((product) => (
          <li
            key={product._id}
            className="m-0 flex items-baseline justify-between gap-3 text-xs text-gray-500"
          >
            <span className="line-clamp-2 text-gray-700" title={product.name}>
              {product.name}
              {product.isPreOrder ? (
                <Badge tone="info" className="ml-1.5">
                  Pre-order
                </Badge>
              ) : null}
            </span>
            <span className="shrink-0 tabular-nums">× {product.quantity}</span>
          </li>
        ))}
      </ul>
    </div>
  </aside>
);

/**
 * Shared body of the four booking forms: sections on the left, the order on the
 * right, and actions that stay in view while the dialog scrolls.
 */
const CourierBookingLayout = ({
  orderDetails,
  onSubmit,
  onClose,
  isBooking,
  disabled,
  submitLabel,
  children,
}: {
  orderDetails?: AdminSingleOrderDetails;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClose: () => void;
  isBooking: boolean;
  disabled?: boolean;
  submitLabel: string;
  children: ReactNode;
}) => (
  <form onSubmit={onSubmit} noValidate>
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_17rem]">
      {orderDetails ? (
        <div className="lg:order-last lg:grid">
          <OrderReference order={orderDetails} />
        </div>
      ) : null}
      <div className="min-w-0 px-5">{children}</div>
    </div>
    <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 border-t border-line bg-surface px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
      <Button onClick={onClose} disabled={isBooking}>
        Close
      </Button>
      <Button
        type="submit"
        variant="primary"
        loading={isBooking}
        disabled={disabled}
      >
        {submitLabel}
      </Button>
    </footer>
  </form>
);

export default CourierBookingLayout;
