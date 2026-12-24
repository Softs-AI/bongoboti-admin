import { deduction } from "./orderRowHelpers";
import {
  Alert,
  Badge,
  Button,
  DescriptionList,
  Dialog,
  FormSection,
  Thumb,
  formatTaka,
} from "@/Components/ui";
import { sendOrderToPosApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { getApiErrorMessage } from "@/utils/apiError";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import OrderTotals from "../OrderTotals";

interface Props {
  orderDetails: AdminSingleOrderDetails;
  handleClose: () => void;
}

/**
 * Review an order before pushing it to the POS. Nothing here is editable: fix
 * details on the order first, then send.
 */
const OrderSentToPosModal = ({ orderDetails: order, handleClose }: Props) => {
  const queryClient = useQueryClient();
  const { api } = sendOrderToPosApi();
  const { mutateAsync, isLoading } = useMutation(api, {
    onSuccess: () => {
      queryClient.invalidateQueries(["getAdminOrdersListApi"]);
      queryClient.invalidateQueries(["getTodaysOrderSummeryApi"]);
      queryClient.invalidateQueries(["adminGetOrdersDetailsApi"]);
      handleClose();
    },
  });

  const products = order?.products ?? [];
  const pieces = products.reduce(
    (sum, product) => sum + (Number(product.quantity) || 0),
    0,
  );
  const productTotal = Number(order?.productPrice) || 0;
  const delivery = Number(order?.deliveryCharge) || 0;
  const adminDiscount = Number(order?.adminDiscount) || 0;
  // Everything taken off (coupon, offers, referral, admin, points), derived so
  // the lines always add up to the order total.
  const totalDiscount = Math.max(
    0,
    productTotal + delivery - (Number(order?.totalAmount) || 0),
  );
  const alreadySent = Boolean(order?.posOrderId);
  const note = order?.notes?.[0]?.message;

  const send = () =>
    toast.promise(
      mutateAsync({ orderId: order?.orderId }),
      {
        loading: "Sending to POS",
        success: `${order?.orderId} sent to POS`,
        error: (error) =>
          getApiErrorMessage(error, "The order could not be sent to POS"),
      },
      { id: "add-new-order-on-pos" },
    );

  return (
    <Dialog
      open
      onClose={handleClose}
      canvas
      size="lg"
      title="Send order to POS"
      description={`${order?.orderId}, ${products.length} item${
        products.length === 1 ? "" : "s"
      }, ${pieces} pcs, ${order?.paymentMethod || "payment not set"}`}
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button variant="primary" onClick={send} loading={isLoading}>
            {alreadySent ? "Send again" : "Send to POS"}
          </Button>
        </>
      }
    >
      {alreadySent ? (
        <Alert tone="warning" title="Already in the POS">
          This order was sent before
          {order?.posOrderSerialNo ? ` (#${order.posOrderSerialNo})` : ""}.
          Sending it again may create a duplicate.
        </Alert>
      ) : null}

      <FormSection title="Customer">
        <DescriptionList
          cols={2}
          items={[
            { label: "Name", value: order?.name },
            { label: "Phone", value: order?.phoneNumber },
            {
              label: "Address",
              wide: true,
              value: [order?.deliveryAddress, order?.district, order?.division]
                .filter(Boolean)
                .join(", "),
            },
            {
              label: "Note",
              wide: true,
              hidden: !note,
              value: <span className="whitespace-pre-line">{note}</span>,
            },
          ]}
        />
      </FormSection>

      <FormSection title="Items">
        <ul className="m-0 list-none divide-y divide-line">
          {products.map((product, index) => {
            const unit =
              Number(product.discountPrice) || Number(product.price) || 0;
            return (
              <li
                key={`${product._id ?? product.productId}-${index}`}
                className="m-0 flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <Thumb
                  src={product.image || product.mainImageUrl}
                  className="size-10"
                />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium text-gray-900">
                    {product.name}
                  </p>
                  <p className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
                    {[product.brand, product.variantLabel].filter(Boolean).join(", ")}
                    {product.isPreOrder ? (
                      <Badge tone="info">Pre-order</Badge>
                    ) : null}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-medium text-gray-900 tabular-nums">
                  {formatTaka(unit * product.quantity)}
                  <span className="block text-xs font-normal text-gray-500">
                    {product.quantity} × {formatTaka(unit)}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      </FormSection>

      <FormSection title="Payment">
        <OrderTotals
          lines={[
            { label: "Products", value: formatTaka(productTotal) },
            { label: "Delivery", value: formatTaka(delivery) },
            {
              label: `Discounts${
                adminDiscount > 0
                  ? ` (including admin ${formatTaka(adminDiscount)})`
                  : ""
              }`,
              value: deduction(totalDiscount),
              hidden: totalDiscount <= 0,
            },
            { label: "Total", value: formatTaka(order?.totalAmount), strong: true },
            { label: "Paid", value: deduction(order?.paidAmount) },
          ]}
          result={{ label: "Cash to collect", value: formatTaka(order?.dueAmount) }}
        />
      </FormSection>
    </Dialog>
  );
};

export default OrderSentToPosModal;
