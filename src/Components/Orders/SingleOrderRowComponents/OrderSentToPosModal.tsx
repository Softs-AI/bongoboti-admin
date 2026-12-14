import { AWS_IMAGE_URL } from "@/environment/environment";
import { sendOrderToPosApi } from "@/services/adminOrdersServices";
import { AdminSingleOrderDetails } from "@/Types/adminOrdersTypes";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { FiAlertTriangle, FiMapPin, FiMessageSquare, FiPhone, FiSend, FiUser, FiX } from "react-icons/fi";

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
    <div className="flex max-h-[90vh] w-[min(760px,94vw)] flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
      {/* header */}
      <header className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Send order to POS</h2>
          <p className="mt-0.5 text-sm text-gray-500">
            <span className="font-semibold text-gray-700">{order?.orderId}</span> · {products.length} item
            {products.length === 1 ? "" : "s"}, {pcs} pcs · {order?.paymentMethod || "—"}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
          aria-label="Close"
        >
          <FiX className="text-lg" />
        </button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
        {alreadySent ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <FiAlertTriangle className="mt-0.5 shrink-0" />
            <p>
              This order is already in the POS{order?.posOrderSerialNo ? ` (#${order.posOrderSerialNo})` : ""}. Sending it again
              may create a duplicate.
            </p>
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-[1fr_260px]">
          {/* left: customer + items */}
          <div className="space-y-4">
            <section className="rounded-xl border border-gray-200 p-4">
              <h3 className="mb-3 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">Customer</h3>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2.5">
                  <FiUser className="shrink-0 text-gray-400" />
                  <span className="font-medium text-gray-900">{order?.name || "—"}</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <FiPhone className="shrink-0 text-gray-400" />
                  <span className="text-gray-700 tabular-nums">{order?.phoneNumber || "—"}</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <FiMapPin className="mt-0.5 shrink-0 text-gray-400" />
                  <span className="whitespace-pre-line text-gray-700">{address || "—"}</span>
                </li>
                {note ? (
                  <li className="flex items-start gap-2.5 rounded-lg bg-amber-50 px-2.5 py-2 text-amber-900">
                    <FiMessageSquare className="mt-0.5 shrink-0 text-amber-500" />
                    <span>{note}</span>
                  </li>
                ) : null}
              </ul>
            </section>

            <section className="rounded-xl border border-gray-200">
              <h3 className="border-b border-gray-100 px-4 py-2.5 text-[11px] font-semibold tracking-wide text-gray-400 uppercase">
                Items
              </h3>
              <ul className="divide-y divide-gray-100">
                {products.map((p, i) => {
                  const unit = Number(p.discountPrice) || Number(p.price) || 0;
                  return (
                    <li key={`${p._id ?? p.productId}-${i}`} className="flex items-center gap-3 px-4 py-2.5">
                      <span className="block h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
                        {p.image || p.mainImageUrl ? (
                          <img src={imageUrl(p.image || p.mainImageUrl)} alt="" className="h-full w-full object-contain" />
                        ) : null}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-gray-800">{p.name}</p>
                        <p className="text-xs text-gray-500">
                          {[p.brand, p.size].filter(Boolean).join(" · ")}
                          {p.isPreOrder ? <span className="ml-1.5 font-semibold text-amber-600">Pre-order</span> : null}
                        </p>
                      </div>
                      <span className="text-xs text-gray-500 tabular-nums">
                        {p.quantity} × {taka(unit)}
                      </span>
                      <span className="w-16 text-right text-sm font-semibold text-gray-900 tabular-nums">
                        {taka(unit * p.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
          </div>

          {/* right: amounts */}
          <section className="h-fit rounded-xl bg-[#faf5f6] p-4 ring-1 ring-[#eddadf]">
            <h3 className="mb-3 text-[11px] font-semibold tracking-wide text-[#8a1538] uppercase">Payment</h3>
            <dl className="space-y-2 text-sm">
              <Line label="Products" value={taka(productTotal)} />
              <Line label="Delivery" value={`+ ${taka(delivery)}`} />
              {totalDiscount > 0 ? (
                <Line
                  label="Discounts"
                  value={`− ${taka(totalDiscount)}`}
                  tone="text-emerald-700"
                  hint={adminDiscount > 0 ? `incl. admin ${taka(adminDiscount)}` : undefined}
                />
              ) : null}
              <div className="border-t border-[#eddadf] pt-2">
                <Line label="Total" value={taka(order?.totalAmount)} strong />
              </div>
              <Line label="Paid" value={taka(order?.paidAmount)} />
            </dl>
            <div className="mt-4 rounded-lg bg-white px-3 py-2.5 ring-1 ring-[#eddadf]">
              <p className="text-[11px] font-medium text-gray-500">Cash to collect</p>
              <p className={`text-xl font-bold tabular-nums ${order?.dueAmount > 0 ? "text-gray-900" : "text-emerald-600"}`}>
                {taka(order?.dueAmount)}
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* footer */}
      <footer className="flex items-center justify-end gap-2 border-t border-gray-100 bg-gray-50/60 px-6 py-3">
        <button
          type="button"
          onClick={handleClose}
          className="h-10 rounded-lg px-4 text-sm font-medium text-gray-600 transition hover:bg-gray-100"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={send}
          disabled={isLoading}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#8a1538] px-5 text-sm font-semibold text-white transition hover:bg-[#6b1030] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <FiSend />
          {isLoading ? "Sending…" : alreadySent ? "Send again" : "Send to POS"}
        </button>
      </footer>
    </div>
  );
};

const Line = ({
  label,
  value,
  strong,
  tone,
  hint,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tone?: string;
  hint?: string;
}) => (
  <div>
    <div className="flex justify-between gap-3">
      <dt className={strong ? "font-semibold text-gray-900" : "text-gray-500"}>{label}</dt>
      <dd className={`tabular-nums ${strong ? "text-base font-bold text-gray-900" : tone ?? "text-gray-800"}`}>{value}</dd>
    </div>
    {hint ? <p className="text-right text-[11px] text-gray-400">{hint}</p> : null}
  </div>
);

export default OrderSentToPosModal;
