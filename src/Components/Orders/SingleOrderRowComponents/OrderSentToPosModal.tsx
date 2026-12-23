import { AWS_IMAGE_URL } from "@/environment/environment";
import { sendOrderToPosApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import AdminFormModal, {
  FormSection,
} from "@/Components/ReusableComponents/AdminFormModal";
import { Badge, Button } from "@/Components/ui";
import { FiAlertTriangle, FiSend } from "react-icons/fi";

interface Props {
  orderDetails: AdminSingleOrderDetails;
  handleClose: () => void;
}

/* Review an order before pushing it to the POS. Nothing here is editable —
   fix details on the order first, then send. */

const imageUrl = (key?: string) =>
  !key ? "" : key.startsWith("http") ? key : `${AWS_IMAGE_URL}/${key.replace(/^\/+/, "")}`;

const taka = (value?: number) => `৳${Math.round(Number(value) || 0).toLocaleString("en-US")}`;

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
  const pcs = products.reduce((sum, p) => sum + (Number(p.quantity) || 0), 0);
  const productTotal = Number(order?.productPrice) || 0;
  const delivery = Number(order?.deliveryCharge) || 0;
  const adminDiscount = Number(order?.adminDiscount) || 0;
  // Everything taken off (coupon, offers, referral, admin, points) — derived so
  // the lines always add up to the order total.
  const totalDiscount = Math.max(0, productTotal + delivery - (Number(order?.totalAmount) || 0));
  const alreadySent = Boolean(order?.posOrderId);
  const note = order?.notes?.[0]?.message;
  const address = [order?.deliveryAddress, order?.district, order?.division].filter(Boolean).join(", ");

  const send = () =>
    toast.promise(
      mutateAsync({ orderId: order?.orderId }),
      {
        loading: "Sending to POS…",
        success: `${order?.orderId} sent to POS`,
        error: (error) => error?.response?.data?.message ?? "Could not send to POS",
      },
      { id: "add-new-order-on-pos" },
    );

  return (
    <AdminFormModal
      title="Send order to POS"
      subtitle={`${order?.orderId}, ${products.length} item${
        products.length === 1 ? "" : "s"
      }, ${pcs} pcs, ${order?.paymentMethod || "payment not set"}`}
      maxWidth="max-w-2xl"
      onClose={handleClose}
      footer={
        <>
          <Button onClick={handleClose}>Cancel</Button>
          <Button
            variant="primary"
            icon={<FiSend aria-hidden />}
            onClick={send}
            loading={isLoading}
          >
            {isLoading ? "Sending..." : alreadySent ? "Send again" : "Send to POS"}
          </Button>
        </>
      }
    >
      {alreadySent ? (
        <p className="flex items-start gap-2 rounded-md bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
          <FiAlertTriangle aria-hidden className="mt-0.5 shrink-0" />
          <span>
            This order is already in the POS
            {order?.posOrderSerialNo ? ` (#${order.posOrderSerialNo})` : ""}.
            Sending it again may create a duplicate.
          </span>
        </p>
      ) : null}

      <FormSection title="Customer">
        <dl className="space-y-1.5 text-sm">
          <Detail label="Name" value={order?.name} />
          <Detail label="Phone" value={order?.phoneNumber} />
          <Detail label="Address" value={address} />
          {note ? <Detail label="Note" value={note} /> : null}
        </dl>
      </FormSection>

      <FormSection title="Items">
        <ul className="m-0 list-none divide-y divide-line">
          {products.map((p, i) => {
            const unit = Number(p.discountPrice) || Number(p.price) || 0;
            return (
              <li
                key={`${p._id ?? p.productId}-${i}`}
                className="mb-0 flex items-center gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <span className="block size-10 shrink-0 overflow-hidden rounded-md border border-line bg-gray-50">
                  {p.image || p.mainImageUrl ? (
                    <img
                      src={imageUrl(p.image || p.mainImageUrl)}
                      alt=""
                      className="size-full object-contain"
                    />
                  ) : null}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-gray-900">
                    {p.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {[p.brand, p.size].filter(Boolean).join(", ")}
                    {p.isPreOrder ? (
                      <Badge tone="info" className="ml-1.5">
                        Pre-order
                      </Badge>
                    ) : null}
                  </p>
                </div>
                <p className="text-right text-sm font-medium text-gray-900 tabular-nums">
                  {taka(unit * p.quantity)}
                  <span className="block text-xs font-normal text-gray-500">
                    {p.quantity} × {taka(unit)}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      </FormSection>

      <FormSection title="Payment">
        <dl className="space-y-1.5 text-sm">
          <Line label="Products" value={taka(productTotal)} />
          <Line label="Delivery" value={`+${taka(delivery)}`} />
          {totalDiscount > 0 ? (
            <Line
              label={`Discounts${
                adminDiscount > 0
                  ? ` (including admin ${taka(adminDiscount)})`
                  : ""
              }`}
              value={`−${taka(totalDiscount)}`}
            />
          ) : null}
          <Line label="Total" value={taka(order?.totalAmount)} strong />
          <Line label="Paid" value={taka(order?.paidAmount)} />
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-2.5 font-semibold text-gray-900">
            <dt>Cash to collect</dt>
            <dd className="text-lg tabular-nums">{taka(order?.dueAmount)}</dd>
          </div>
        </dl>
      </FormSection>
    </AdminFormModal>
  );
};

const Detail = ({ label, value }: { label: string; value?: string }) => (
  <div className="flex gap-4">
    <dt className="w-16 shrink-0 text-gray-500">{label}</dt>
    <dd className="min-w-0 break-words whitespace-pre-line text-gray-900">
      {value || "Not given"}
    </dd>
  </div>
);

const Line = ({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) => (
  <div
    className={`flex justify-between gap-4 ${
      strong ? "font-semibold text-gray-900" : "text-gray-700"
    }`}
  >
    <dt>{label}</dt>
    <dd className="tabular-nums">{value}</dd>
  </div>
);

export default OrderSentToPosModal;
